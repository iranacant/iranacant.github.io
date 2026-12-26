<?php

namespace App\Http\Controllers;

use App\Services\ChatSupport;
use App\Services\JsonDatabase;
use Illuminate\Http\Request;

class ChatController extends Controller
{
    public function conversations(Request $request)
    {
        $email = JsonDatabase::cleanEmail($request->query('email'));
        $db = ChatSupport::withDb($this->db);
        $user = ChatSupport::findUser($db, $email);
        if (!$user) {
            return $this->fail('کاربر معتبر نیست.', 401);
        }

        $grouped = [];
        foreach ($db['chatMessages'] as $message) {
            $conversationId = (string) ($message['conversationId'] ?? '');
            if ($conversationId === '' || !ChatSupport::canAccessConversation($db, $email, $conversationId)) {
                continue;
            }
            if (!isset($grouped[$conversationId]) || strcmp((string) $message['createdAtIso'], (string) $grouped[$conversationId]['last']['createdAtIso']) > 0) {
                $grouped[$conversationId] = ['last' => $message];
            }
        }

        $isAdmin = ChatSupport::isAdminRole($user['role'] ?? '');
        if (!$isAdmin && !isset($grouped['support:' . $email])) {
            $grouped['support:' . $email] = ['last' => null];
        }
        if ($isAdmin) {
            foreach ($db['users'] as $person) {
                if (ChatSupport::isAdminRole($person['role'] ?? '') || !empty($person['isBanned'])) {
                    continue;
                }
                $id = 'support:' . JsonDatabase::cleanEmail($person['email'] ?? '');
                if (!isset($grouped[$id])) {
                    $grouped[$id] = ['last' => null];
                }
            }
        }

        $conversations = [];
        foreach ($grouped as $id => $value) {
            $last = $value['last'];
            $other = ChatSupport::otherParty($id, $email);
            $unread = 0;
            foreach ($db['chatMessages'] as $m) {
                if (
                    ($m['conversationId'] ?? '') === $id
                    && empty($m['deleted'])
                    && JsonDatabase::cleanEmail($m['sender'] ?? '') !== $email
                    && !in_array($email, ($m['readBy'] ?? []), true)
                ) {
                    $unread++;
                }
            }
            $otherUser = ChatSupport::findUser($db, $other);
            $conversations[] = [
                'id' => $id,
                'email' => $other,
                'username' => ChatSupport::displayName($db, $other),
                'lastMessage' => ($last && empty($last['deleted'])) ? ($last['text'] ?? '') : '',
                'lastAt' => $last['createdAtIso'] ?? '',
                'unread' => $unread,
                'online' => (bool) ($otherUser['isOnline'] ?? false),
            ];
        }

        usort($conversations, fn ($a, $b) => strcmp((string) $b['lastAt'], (string) $a['lastAt']));

        return $this->ok($conversations);
    }

    public function messages(Request $request)
    {
        $email = JsonDatabase::cleanEmail($request->query('email'));
        $conversationId = (string) $request->query('conversationId', '');
        $after = (string) $request->query('after', '');
        $db = ChatSupport::withDb($this->db);

        if (!ChatSupport::canAccessConversation($db, $email, $conversationId)) {
            return $this->fail('دسترسی به این گفتگو مجاز نیست.', 403);
        }

        $messages = [];
        foreach ($db['chatMessages'] as $m) {
            if (($m['conversationId'] ?? '') !== $conversationId) {
                continue;
            }
            $visible = ChatSupport::visibleMessage($m);
            if ($after !== '' && strcmp((string) ($visible['createdAtIso'] ?? ''), $after) <= 0) {
                continue;
            }
            $messages[] = $visible;
        }
        usort($messages, fn ($a, $b) => strcmp((string) ($a['createdAtIso'] ?? ''), (string) ($b['createdAtIso'] ?? '')));

        return $this->ok(array_values($messages));
    }

    public function send(Request $request)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['email'] ?? '');
        $ip = $request->ip() ?? ($email !== '' ? $email : 'local');
        if (!$this->allowRate('msg:' . $ip, 30, 60)) {
            return $this->fail('پیام‌ها خیلی سریع ارسال می‌شوند. کمی بعد دوباره تلاش کنید.', 429);
        }

        $db = ChatSupport::withDb($this->db);
        $user = ChatSupport::findUser($db, $email);
        if (!$user || !empty($user['isBanned'])) {
            return $this->fail('کاربر معتبر نیست.', 401);
        }

        $isAdmin = ChatSupport::isAdminRole($user['role'] ?? '');
        $conversationId = (string) ($body['conversationId'] ?? '');
        $receiver = JsonDatabase::cleanEmail($body['receiver'] ?? '');

        if ($conversationId === '' && $receiver === '') {
            $conversationId = 'support:' . $email;
            $receiver = JsonDatabase::adminEmail();
        }

        if (str_starts_with($conversationId, 'support:')) {
            $owner = substr($conversationId, strlen('support:'));
            $receiver = $email === $owner ? JsonDatabase::adminEmail() : $owner;
            if (!$isAdmin && $owner !== $email) {
                return $this->fail('دسترسی به این گفتگو مجاز نیست.', 403);
            }
        } elseif (str_starts_with($conversationId, 'dm:')) {
            $parts = explode('|', substr($conversationId, 3));
            if (!in_array($email, $parts, true) && !$isAdmin) {
                return $this->fail('دسترسی به این گفتگو مجاز نیست.', 403);
            }
            foreach ($parts as $p) {
                if ($p !== $email) {
                    $receiver = $p;
                    break;
                }
            }
        } elseif ($receiver !== '') {
            $conversationId = ($receiver === JsonDatabase::adminEmail() || $email === JsonDatabase::adminEmail())
                ? 'support:' . ($email === JsonDatabase::adminEmail() ? $receiver : $email)
                : ChatSupport::pairId($email, $receiver);
        }

        if ($receiver === '' || $receiver === $email) {
            return $this->fail('گیرنده پیام نامعتبر است.', 400);
        }
        if ($receiver !== JsonDatabase::adminEmail() && !ChatSupport::findUser($db, $receiver)) {
            return $this->fail('گیرنده پیدا نشد.', 404);
        }

        $clientMessageId = (string) ($body['clientMessageId'] ?? '');
        if ($clientMessageId !== '') {
            foreach ($db['chatMessages'] as $m) {
                if (($m['clientMessageId'] ?? null) === $clientMessageId && ($m['conversationId'] ?? '') === $conversationId) {
                    return $this->ok(['success' => true, 'message' => ChatSupport::visibleMessage($m), 'duplicate' => true]);
                }
            }
        }

        $text = JsonDatabase::escapeText($body['text'] ?? '');
        $replyToId = !empty($body['replyToId']) ? (string) $body['replyToId'] : null;
        $fileUrl = $body['fileUrl'] ?? null;
        if (!$this->isSafeFileUrl($fileUrl)) {
            return $this->fail('آدرس فایل نامعتبر است.', 400);
        }
        if ($text === '' && empty($fileUrl)) {
            return $this->fail('متن پیام خالی است.', 400);
        }
        if ($replyToId !== null) {
            $found = false;
            foreach ($db['chatMessages'] as $m) {
                if (($m['id'] ?? null) === $replyToId && ($m['conversationId'] ?? '') === $conversationId) {
                    $found = true;
                    break;
                }
            }
            if (!$found) {
                return $this->fail('پیام پاسخ پیدا نشد.', 400);
            }
        }

        $nowMs = $this->nowMs();
        $message = [
            'id' => 'msg-' . $nowMs . '-' . bin2hex(random_bytes(3)),
            'conversationId' => $conversationId,
            'sender' => $email,
            'receiver' => $receiver,
            'senderName' => !empty($user['username']) ? $user['username'] : explode('@', $email)[0],
            'text' => $text,
            'replyToId' => $replyToId,
            'fileUrl' => $fileUrl,
            'userEmail' => str_starts_with($conversationId, 'support:') ? substr($conversationId, strlen('support:')) : $email,
            'timestamp' => JsonDatabase::nowStamp(),
            'createdAt' => JsonDatabase::timeShort(),
            'createdAtIso' => JsonDatabase::nowIso(),
            'read' => false,
            'readBy' => [$email],
            'status' => 'delivered',
            'deleted' => false,
            'editedAt' => null,
        ];
        if ($clientMessageId !== '') {
            $message['clientMessageId'] = $clientMessageId;
        }
        ChatSupport::ensureMessageShape($message);
        $db['chatMessages'][] = $message;
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => ChatSupport::visibleMessage($message)]);
    }

    public function edit(Request $request, string $id)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['email'] ?? '');
        $db = ChatSupport::withDb($this->db);
        $idx = $this->findIndexBy($db['chatMessages'], 'id', $id);
        if ($idx === -1) {
            return $this->fail('پیام پیدا نشد.', 404);
        }
        $message = $db['chatMessages'][$idx];
        if (JsonDatabase::cleanEmail($message['sender'] ?? '') !== $email) {
            return $this->fail('فقط فرستنده می‌تواند پیام را ویرایش کند.', 403);
        }
        if (!empty($message['deleted'])) {
            return $this->fail('پیام حذف شده است.', 400);
        }
        $createdMs = !empty($message['createdAtIso']) ? (int) (strtotime((string) $message['createdAtIso']) * 1000) : 0;
        if ($this->nowMs() - $createdMs > ChatSupport::EDIT_WINDOW_MS) {
            return $this->fail('مهلت ویرایش این پیام تمام شده است.', 403);
        }

        $newText = trim(JsonDatabase::escapeText($body['text'] ?? ''));
        if ($newText === '') {
            return $this->fail('متن پیام خالی است.', 400);
        }
        $db['chatMessages'][$idx]['text'] = $newText;
        $db['chatMessages'][$idx]['editedAt'] = JsonDatabase::nowIso();
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => ChatSupport::visibleMessage($db['chatMessages'][$idx])]);
    }

    public function delete(Request $request, string $id)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['email'] ?? '');
        $db = ChatSupport::withDb($this->db);
        $idx = $this->findIndexBy($db['chatMessages'], 'id', $id);
        if ($idx === -1) {
            return $this->fail('پیام پیدا نشد.', 404);
        }
        if (JsonDatabase::cleanEmail($db['chatMessages'][$idx]['sender'] ?? '') !== $email) {
            return $this->fail('فقط فرستنده می‌تواند پیام را حذف کند.', 403);
        }

        $db['chatMessages'][$idx]['deleted'] = true;
        $db['chatMessages'][$idx]['text'] = '';
        $db['chatMessages'][$idx]['deletedAt'] = JsonDatabase::nowIso();
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => ChatSupport::visibleMessage($db['chatMessages'][$idx])]);
    }

    public function read(Request $request)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['email'] ?? '');
        $conversationId = (string) ($body['conversationId'] ?? '');
        $db = ChatSupport::withDb($this->db);

        if (!ChatSupport::canAccessConversation($db, $email, $conversationId)) {
            return $this->fail('دسترسی به این گفتگو مجاز نیست.', 403);
        }

        $changed = [];
        foreach ($db['chatMessages'] as $i => $message) {
            if (($message['conversationId'] ?? '') !== $conversationId || !empty($message['deleted'])) {
                continue;
            }
            if (JsonDatabase::cleanEmail($message['sender'] ?? '') === $email) {
                continue;
            }
            if (!isset($message['readBy']) || !is_array($message['readBy'])) {
                $message['readBy'] = [];
            }
            if (!in_array($email, $message['readBy'], true)) {
                $message['readBy'][] = $email;
                $message['read'] = true;
                $message['status'] = 'read';
                $db['chatMessages'][$i] = $message;
                $changed[] = ChatSupport::visibleMessage($message);
            }
        }

        if (count($changed) > 0) {
            $this->db->save($db);
        }

        return $this->ok(['success' => true, 'messages' => $changed]);
    }

    /**
     * Server-Sent Events endpoint. The UI already polls every 2 seconds, so the
     * stream sends the initial ready event and closes; the browser reconnects
     * automatically without blocking the single PHP worker.
     */
    public function stream(Request $request)
    {
        $email = JsonDatabase::cleanEmail($request->query('email'));
        $db = ChatSupport::withDb($this->db);
        if (!ChatSupport::findUser($db, $email)) {
            return response('', 401);
        }

        $body = "retry: 3000\n"
            . 'data: ' . json_encode(['type' => 'ready'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n\n";

        return response($body, 200, [
            'Content-Type' => 'text/event-stream',
            'Cache-Control' => 'no-cache',
            'Connection' => 'keep-alive',
            'X-Accel-Buffering' => 'no',
        ]);
    }
}
