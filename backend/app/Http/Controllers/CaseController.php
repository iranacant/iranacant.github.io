<?php

namespace App\Http\Controllers;

use App\Services\ChatSupport;
use App\Services\JsonDatabase;
use Illuminate\Http\Request;

class CaseController extends Controller
{
    private function findCaseIndex(array $db, string $id): int
    {
        return $this->findIndexBy($db['cases'] ?? [], 'id', $id);
    }

    private function locateMessage(array $db, string $caseId, string $messageId): array
    {
        $idx = $this->findCaseIndex($db, $caseId);
        $mIdx = $idx === -1 ? -1 : $this->findIndexBy($db['cases'][$idx]['chat'] ?? [], 'id', $messageId);

        return [$idx, $mIdx];
    }

    public function index(Request $request)
    {
        $email = JsonDatabase::cleanEmail($request->query('email'));
        $db = ChatSupport::withDb($this->db);
        $user = $email !== '' ? ChatSupport::findUser($db, $email) : null;
        if ($email !== '' && !$user) {
            return $this->fail('کاربر معتبر نیست.', 401);
        }

        $isAdmin = ChatSupport::isAdminRole($user['role'] ?? '');
        $list = [];
        foreach ($db['cases'] as $item) {
            if ($email !== '' && !$isAdmin && !ChatSupport::canAccessCase($db, $item, $email)) {
                continue;
            }
            if (!$isAdmin) {
                unset($item['internalNotes']);
            }
            $list[] = $item;
        }

        return $this->ok(array_values($list));
    }

    public function store(Request $request)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['userEmail'] ?? '');
        $db = ChatSupport::withDb($this->db);
        if (!ChatSupport::findUser($db, $email)) {
            return $this->fail('برای ثبت پرونده ابتدا وارد شوید.', 401);
        }

        $id = 'IRA-2026-' . random_int(100000, 999999);
        $now = JsonDatabase::nowStamp();
        $item = [
            'id' => $id,
            'buyerEmail' => $email,
            'sellerEmail' => JsonDatabase::cleanEmail($body['sellerEmail'] ?? ''),
            'manager' => JsonDatabase::adminEmail(),
            'status' => 'Pending_Review',
            'priority' => 'Normal',
            'paymentStatus' => 'Awaiting',
            'authStatus' => 'Pending',
            'createdAt' => $now,
            'details' => !empty($body['details']) ? $body['details'] : new \stdClass(),
            'timeline' => ChatSupport::defaultTimeline(),
            'internalNotes' => [],
            'chat' => [[
                'id' => 'case-msg-' . $this->nowMs(),
                'sender' => 'system',
                'senderName' => 'سامانه',
                'text' => 'گفتگوی امن پرونده باز شد. هر دو طرف در همین صفحه می‌مانند.',
                'createdAt' => $now,
                'createdAtIso' => JsonDatabase::nowIso(),
                'readBy' => [],
            ]],
        ];

        array_unshift($db['cases'], $item);
        $this->db->save($db);

        return $this->ok(['success' => true, 'case' => $item]);
    }

    public function show(Request $request, string $id)
    {
        $email = JsonDatabase::cleanEmail($request->query('email'));
        $db = ChatSupport::withDb($this->db);
        $idx = $this->findCaseIndex($db, $id);
        if ($idx === -1) {
            return $this->fail('پرونده پیدا نشد.', 404);
        }
        $item = $db['cases'][$idx];
        if (!ChatSupport::canAccessCase($db, $item, $email)) {
            return $this->fail('دسترسی به این پرونده مجاز نیست.', 403);
        }
        $user = ChatSupport::findUser($db, $email);
        if (!ChatSupport::isAdminRole($user['role'] ?? '')) {
            unset($item['internalNotes']);
        }

        return $this->ok($item);
    }

    public function message(Request $request, string $id)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['sender'] ?? ($body['email'] ?? ''));
        $db = ChatSupport::withDb($this->db);
        $idx = $this->findCaseIndex($db, $id);
        if ($idx === -1) {
            return $this->fail('پرونده پیدا نشد.', 404);
        }
        $item = $db['cases'][$idx];
        if (!ChatSupport::canAccessCase($db, $item, $email)) {
            return $this->fail('دسترسی به این پرونده مجاز نیست.', 403);
        }
        $user = ChatSupport::findUser($db, $email);
        if (!$user) {
            return $this->fail('کاربر معتبر نیست.', 401);
        }

        $clientMessageId = (string) ($body['clientMessageId'] ?? '');
        if ($clientMessageId !== '') {
            foreach (($item['chat'] ?? []) as $m) {
                if (($m['clientMessageId'] ?? null) === $clientMessageId) {
                    return $this->ok(['success' => true, 'case' => $item, 'message' => $m, 'duplicate' => true]);
                }
            }
        }

        $text = JsonDatabase::escapeText($body['text'] ?? '');
        $fileUrl = $body['fileUrl'] ?? null;
        if (!$this->isSafeFileUrl($fileUrl)) {
            return $this->fail('آدرس فایل نامعتبر است.', 400);
        }
        if ($text === '' && empty($fileUrl)) {
            return $this->fail('متن پیام خالی است.', 400);
        }

        $nowMs = $this->nowMs();
        $message = [
            'id' => 'case-msg-' . $nowMs . '-' . bin2hex(random_bytes(2)),
            'sender' => $email,
            'senderName' => !empty($user['username']) ? $user['username'] : explode('@', $email)[0],
            'text' => $text,
            'replyToId' => $body['replyToId'] ?? null,
            'fileUrl' => $fileUrl,
            'fileName' => $body['fileName'] ?? null,
            'fileType' => $body['fileType'] ?? null,
            'createdAt' => JsonDatabase::timeShort(),
            'createdAtIso' => JsonDatabase::nowIso(),
            'readBy' => [$email],
            'status' => 'delivered',
            'deleted' => false,
        ];
        if ($clientMessageId !== '') {
            $message['clientMessageId'] = $clientMessageId;
        }

        if (!isset($item['chat']) || !is_array($item['chat'])) {
            $item['chat'] = [];
        }
        $item['chat'][] = $message;
        $db['cases'][$idx] = $item;
        $this->db->save($db);

        return $this->ok(['success' => true, 'case' => $item, 'message' => $message]);
    }

    public function editMessage(Request $request, string $id, string $messageId)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['email'] ?? '');
        $db = ChatSupport::withDb($this->db);
        [$idx, $mIdx] = $this->locateMessage($db, $id, $messageId);
        if ($idx === -1 || $mIdx === -1) {
            return $this->fail('پیام پیدا نشد.', 404);
        }

        $message = $db['cases'][$idx]['chat'][$mIdx];
        if (JsonDatabase::cleanEmail($message['sender'] ?? '') !== $email) {
            return $this->fail('فقط فرستنده می‌تواند ویرایش کند.', 403);
        }
        if (!empty($message['deleted'])) {
            return $this->fail('پیام حذف شده است.', 400);
        }
        $newText = trim(JsonDatabase::escapeText($body['text'] ?? ''));
        if ($newText === '') {
            return $this->fail('متن پیام خالی است.', 400);
        }
        $createdMs = !empty($message['createdAtIso']) ? (int) (strtotime((string) $message['createdAtIso']) * 1000) : 0;
        if ($this->nowMs() - $createdMs > ChatSupport::EDIT_WINDOW_MS) {
            return $this->fail('مهلت ویرایش تمام شده است.', 403);
        }

        $db['cases'][$idx]['chat'][$mIdx]['text'] = $newText;
        $db['cases'][$idx]['chat'][$mIdx]['editedAt'] = JsonDatabase::nowIso();
        $this->db->save($db);

        return $this->ok([
            'success' => true,
            'case' => $db['cases'][$idx],
            'message' => $db['cases'][$idx]['chat'][$mIdx],
        ]);
    }

    public function deleteMessage(Request $request, string $id, string $messageId)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['email'] ?? '');
        $db = ChatSupport::withDb($this->db);
        [$idx, $mIdx] = $this->locateMessage($db, $id, $messageId);
        if ($idx === -1 || $mIdx === -1) {
            return $this->fail('پیام پیدا نشد.', 404);
        }
        if (JsonDatabase::cleanEmail($db['cases'][$idx]['chat'][$mIdx]['sender'] ?? '') !== $email) {
            return $this->fail('فقط فرستنده می‌تواند حذف کند.', 403);
        }

        $db['cases'][$idx]['chat'][$mIdx]['deleted'] = true;
        $db['cases'][$idx]['chat'][$mIdx]['text'] = '';
        $this->db->save($db);

        return $this->ok([
            'success' => true,
            'case' => $db['cases'][$idx],
            'message' => $db['cases'][$idx]['chat'][$mIdx],
        ]);
    }

    public function read(Request $request, string $id)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['email'] ?? '');
        $db = ChatSupport::withDb($this->db);
        $idx = $this->findCaseIndex($db, $id);
        if ($idx === -1) {
            return $this->fail('پرونده پیدا نشد.', 404);
        }
        if (!ChatSupport::canAccessCase($db, $db['cases'][$idx], $email)) {
            return $this->fail('دسترسی مجاز نیست.', 403);
        }

        foreach (($db['cases'][$idx]['chat'] ?? []) as $i => $message) {
            if (JsonDatabase::cleanEmail($message['sender'] ?? '') === $email || ($message['sender'] ?? '') === 'system') {
                continue;
            }
            $readBy = is_array($message['readBy'] ?? null) ? $message['readBy'] : [];
            if (!in_array($email, $readBy, true)) {
                $readBy[] = $email;
            }
            $db['cases'][$idx]['chat'][$i]['readBy'] = $readBy;
            $db['cases'][$idx]['chat'][$i]['status'] = 'read';
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'case' => $db['cases'][$idx]]);
    }

    public function status(Request $request, string $id)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['userEmail'] ?? ($body['email'] ?? ''));
        $db = ChatSupport::withDb($this->db);
        $idx = $this->findCaseIndex($db, $id);
        if ($idx === -1) {
            return $this->fail('پرونده پیدا نشد.', 404);
        }
        $user = ChatSupport::findUser($db, $email);
        if (!$user || !ChatSupport::isAdminRole($user['role'] ?? '')) {
            return $this->fail('فقط مدیر می‌تواند وضعیت را تغییر دهد.', 403);
        }

        foreach (['status', 'priority', 'paymentStatus', 'authStatus'] as $field) {
            if (!empty($body[$field])) {
                $db['cases'][$idx][$field] = (string) $body[$field];
            }
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'case' => $db['cases'][$idx]]);
    }

    public function manager(Request $request, string $id)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['userEmail'] ?? ($body['email'] ?? ''));
        $db = ChatSupport::withDb($this->db);
        $idx = $this->findCaseIndex($db, $id);
        if ($idx === -1) {
            return $this->fail('پرونده پیدا نشد.', 404);
        }
        $user = ChatSupport::findUser($db, $email);
        if (!$user || !ChatSupport::isAdminRole($user['role'] ?? '')) {
            return $this->fail('فقط مدیر می‌تواند کارشناس را تعیین کند.', 403);
        }

        $manager = JsonDatabase::cleanEmail($body['manager'] ?? '');
        $db['cases'][$idx]['manager'] = $manager !== '' ? $manager : JsonDatabase::adminEmail();
        $this->db->save($db);

        return $this->ok(['success' => true, 'case' => $db['cases'][$idx]]);
    }

    public function internalNote(Request $request, string $id)
    {
        $body = $this->body($request);
        $email = JsonDatabase::cleanEmail($body['adminEmail'] ?? ($body['email'] ?? ''));
        $db = ChatSupport::withDb($this->db);
        $idx = $this->findCaseIndex($db, $id);
        if ($idx === -1) {
            return $this->fail('پرونده پیدا نشد.', 404);
        }
        $user = ChatSupport::findUser($db, $email);
        if (!$user || !ChatSupport::isAdminRole($user['role'] ?? '')) {
            return $this->fail('یادداشت داخلی فقط برای مدیر است.', 403);
        }

        if (!isset($db['cases'][$idx]['internalNotes']) || !is_array($db['cases'][$idx]['internalNotes'])) {
            $db['cases'][$idx]['internalNotes'] = [];
        }
        $db['cases'][$idx]['internalNotes'][] = [
            'id' => 'note-' . $this->nowMs(),
            'adminEmail' => $email,
            'text' => JsonDatabase::escapeText($body['text'] ?? ''),
            'createdAt' => JsonDatabase::nowStamp(),
        ];
        $this->db->save($db);

        return $this->ok(['success' => true, 'case' => $db['cases'][$idx]]);
    }
}
