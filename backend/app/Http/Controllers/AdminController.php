<?php

namespace App\Http\Controllers;

use App\Services\JsonDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AdminController extends Controller
{
    private function rootPath(string $relative = ''): string
    {
        return dirname(base_path()) . ($relative !== '' ? DIRECTORY_SEPARATOR . $relative : '');
    }

    private function logSystemAction(string $email, ?string $action, ?string $details, ?string $ip = null, ?string $device = null): void
    {
        try {
            $db = $this->normalizedDb();
            if (!isset($db['logs']) || !is_array($db['logs'])) {
                $db['logs'] = [];
            }
            array_unshift($db['logs'], [
                'id' => 'log-' . $this->nowMs() . '-' . JsonDatabase::jsRandom(),
                'email' => $email,
                'action' => (string) $action,
                'details' => (string) $details,
                'ip' => $ip ?: '127.0.0.1',
                'device' => $device ?: 'System Context',
                'timestamp' => JsonDatabase::nowStamp(),
            ]);
            if (count($db['logs']) > 100) {
                $db['logs'] = array_slice($db['logs'], 0, 100);
            }
            $this->db->save($db);
        } catch (\Throwable $e) {
            Log::error('Logging system error: ' . $e->getMessage());
        }
    }

    // ─── Settings ───────────────────────────────────────────────────────────

    public function settings()
    {
        $db = $this->normalizedDb();

        return $this->ok($db['siteSettings'] ?? []);
    }

    public function updateSettings(Request $request)
    {
        $settings = $this->body($request);
        if (!$settings) {
            return $this->fail('تنظیمات نامعتبر است.', 400);
        }

        $db = $this->db->load();
        $db['siteSettings'] = array_merge((array) ($db['siteSettings'] ?? []), $settings);
        $this->db->save($db);

        return $this->ok(['success' => true, 'settings' => $db['siteSettings']]);
    }

    // ─── Games ──────────────────────────────────────────────────────────────

    public function games()
    {
        $db = $this->normalizedDb();

        return $this->ok(array_values($db['games'] ?? []));
    }

    public function createGame(Request $request)
    {
        $body = $this->body($request);
        $name = $body['name'] ?? '';
        $nameFa = $body['nameFa'] ?? '';
        if (empty($name) || empty($nameFa)) {
            return $this->fail('نام بازی الزامی است.', 400);
        }

        $db = $this->normalizedDb();
        $newGame = [
            'id' => 'g-' . $this->nowMs(),
            'name' => $name,
            'nameFa' => $nameFa,
            'logo' => $body['logo'] ?? '',
            'category' => !empty($body['category']) ? $body['category'] : 'Action',
            'platforms' => !empty($body['platforms']) ? $body['platforms'] : ['Android', 'iOS'],
            'features' => !empty($body['features']) ? $body['features'] : [],
        ];
        $db['games'][] = $newGame;
        $this->db->save($db);

        return $this->ok(['success' => true, 'game' => $newGame, 'games' => array_values($db['games'])]);
    }

    public function updateGame(Request $request, string $id)
    {
        $body = $this->body($request);
        $db = $this->normalizedDb();
        $idx = $this->findIndexBy($db['games'], 'id', $id);
        if ($idx === -1) {
            return $this->fail('بازی یافت نشد.', 404);
        }

        foreach (['name', 'nameFa', 'logo', 'category', 'platforms', 'features'] as $field) {
            if (array_key_exists($field, $body)) {
                $db['games'][$idx][$field] = $body[$field];
            }
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'game' => $db['games'][$idx]]);
    }

    public function deleteGame(string $id)
    {
        $db = $this->normalizedDb();
        $idx = $this->findIndexBy($db['games'], 'id', $id);
        if ($idx === -1) {
            return $this->fail('بازی یافت نشد.', 404);
        }

        array_splice($db['games'], $idx, 1);
        $this->db->save($db);

        return $this->ok(['success' => true, 'games' => array_values($db['games'])]);
    }

    // ─── Managers ───────────────────────────────────────────────────────────

    public function managers()
    {
        $db = $this->normalizedDb();
        $managers = [];
        foreach ($db['users'] as $u) {
            if (!empty($u['role']) && $u['role'] !== 'USER') {
                $managers[] = [
                    'email' => $u['email'] ?? '',
                    'username' => $u['username'] ?? '',
                    'mobile' => $u['mobile'] ?? '',
                    'role' => $u['role'],
                    'status' => $u['status'] ?? 'Active',
                ];
            }
        }

        return $this->ok($managers);
    }

    public function createManager(Request $request)
    {
        $body = $this->body($request);
        $email = $body['email'] ?? '';
        $password = $body['password'] ?? '';
        $role = $body['role'] ?? '';
        if (empty($email) || empty($password) || empty($role)) {
            return $this->fail('اطلاعات کامل الزامی است.', 400);
        }

        $db = $this->normalizedDb();
        $emailLower = strtolower(trim((string) $email));
        foreach ($db['users'] as $u) {
            if (strtolower((string) ($u['email'] ?? '')) === $emailLower) {
                return $this->fail('این ایمیل قبلاً ثبت شده است.', 400);
            }
        }

        $newManager = [
            'email' => $emailLower,
            'password' => JsonDatabase::sha256((string) $password),
            'role' => $role,
            'username' => !empty($body['username']) ? $body['username'] : explode('@', $emailLower)[0],
            'mobile' => $body['mobile'] ?? '',
            'walletBalance' => 0,
            'status' => 'Active',
            'isBanned' => false,
            'kycStatus' => 'Verified',
            'notifications' => [],
        ];
        $db['users'][] = $newManager;
        $this->db->save($db);

        return $this->ok(['success' => true, 'manager' => JsonDatabase::withoutPassword($newManager)]);
    }

    public function updateManager(Request $request, string $email)
    {
        $body = $this->body($request);
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('مدیر یافت نشد.', 404);
        }

        foreach (['username', 'mobile', 'role'] as $field) {
            if (array_key_exists($field, $body)) {
                $db['users'][$idx][$field] = $body[$field];
            }
        }
        if (array_key_exists('status', $body)) {
            $db['users'][$idx]['status'] = $body['status'];
            $db['users'][$idx]['isBanned'] = $body['status'] === 'Banned';
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'manager' => JsonDatabase::withoutPassword($db['users'][$idx])]);
    }

    public function deleteManager(string $email)
    {
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('مدیر یافت نشد.', 404);
        }

        array_splice($db['users'], $idx, 1);
        $this->db->save($db);

        return $this->ok(['success' => true]);
    }

    // ─── Admin chat (legacy real chat) ──────────────────────────────────────

    public function chatConversations()
    {
        $db = $this->normalizedDb();
        $conversations = array_map(fn ($u) => [
            'email' => $u['email'] ?? '',
            'username' => $u['username'] ?? '',
            'isOnline' => $u['isOnline'] ?? false,
            'avatar' => $u['avatar'] ?? '',
            'mobile' => $u['mobile'] ?? '',
            'kycStatus' => $u['kycStatus'] ?? 'Not_Started',
        ], $db['users']);

        return $this->ok(array_values($conversations));
    }

    public function chatMessages(Request $request)
    {
        $sender = $request->query('sender');
        $receiver = $request->query('receiver');
        $email = $request->query('email');
        $db = $this->normalizedDb();
        $messages = $db['chatMessages'] ?? [];
        $adminEmail = $this->adminEmail();

        if ($email) {
            $emailStr = strtolower(trim((string) $email));
            $filtered = array_values(array_filter($messages, function ($m) use ($emailStr, $adminEmail) {
                $senderL = strtolower((string) ($m['sender'] ?? ''));
                $receiverL = strtolower((string) ($m['receiver'] ?? ''));
                $userEmail = strtolower((string) ($m['userEmail'] ?? ''));
                $mEmail = strtolower((string) ($m['email'] ?? ''));

                return ($senderL === $emailStr && $receiverL === $adminEmail)
                    || ($senderL === $adminEmail && $receiverL === $emailStr)
                    || ($userEmail !== '' && $userEmail === $emailStr)
                    || ($mEmail !== '' && $mEmail === $emailStr);
            }));

            return $this->ok($filtered);
        }

        if (!$sender || !$receiver) {
            return $this->fail('فرستنده و گیرنده یا ایمیل کاربر الزامی است.', 400);
        }

        $s = strtolower((string) $sender);
        $r = strtolower((string) $receiver);
        $filtered = array_values(array_filter($messages, function ($m) use ($s, $r) {
            $senderL = strtolower((string) ($m['sender'] ?? ''));
            $receiverL = strtolower((string) ($m['receiver'] ?? ''));

            return ($senderL === $s && $receiverL === $r) || ($senderL === $r && $receiverL === $s);
        }));

        return $this->ok($filtered);
    }

    public function chatSend(Request $request)
    {
        $body = $this->body($request);
        $sender = $body['sender'] ?? null;
        $receiver = $body['receiver'] ?? null;
        $text = $body['text'] ?? '';
        $fileUrl = $body['fileUrl'] ?? null;
        $userEmail = $body['userEmail'] ?? null;
        $adminEmail = $this->adminEmail();

        $resolvedSender = $sender;
        $resolvedReceiver = $receiver;
        if ($sender === 'admin') {
            $resolvedSender = $adminEmail;
            $resolvedReceiver = $receiver ?: $userEmail;
        } elseif ($sender === 'user') {
            $resolvedSender = $userEmail;
            $resolvedReceiver = $adminEmail;
        } else {
            if (!$resolvedReceiver && $userEmail) {
                $resolvedReceiver = $userEmail;
            }
        }

        if (!$resolvedSender || !$resolvedReceiver) {
            return $this->fail('اطلاعات فرستنده و گیرنده نامعتبر است.', 400);
        }
        if (!$this->isSafeFileUrl($fileUrl)) {
            return $this->fail('آدرس فایل نامعتبر است.', 400);
        }

        $db = $this->normalizedDb();

        $newMsg = [
            'id' => 'msg-' . $this->nowMs() . '-' . JsonDatabase::jsRandom(),
            'sender' => strtolower(trim((string) $resolvedSender)),
            'receiver' => strtolower(trim((string) $resolvedReceiver)),
            'text' => $text ?: '',
            'fileUrl' => $fileUrl ?: null,
            'userEmail' => strtolower(strtolower((string) $resolvedSender) === $adminEmail ? (string) $resolvedReceiver : (string) $resolvedSender),
            'timestamp' => JsonDatabase::nowStamp(),
            'createdAt' => JsonDatabase::timeShort(),
            'read' => false,
        ];

        $db['chatMessages'][] = $newMsg;
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => $newMsg]);
    }

    public function chatDelete(string $id)
    {
        $db = $this->normalizedDb();
        $idx = $this->findIndexBy($db['chatMessages'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('پیام یافت نشد.', 404);
        }
        array_splice($db['chatMessages'], $idx, 1);
        $this->db->save($db);

        return $this->ok(['success' => true]);
    }

    public function chatEdit(Request $request, string $id)
    {
        $body = $this->body($request);
        $db = $this->normalizedDb();
        $idx = $this->findIndexBy($db['chatMessages'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('پیام یافت نشد.', 404);
        }
        $db['chatMessages'][$idx]['text'] = $body['text'] ?? '';
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => $db['chatMessages'][$idx]]);
    }

    public function chatMarkRead(Request $request)
    {
        $body = $this->body($request);
        $sender = strtolower((string) ($body['sender'] ?? ''));
        $receiver = strtolower((string) ($body['receiver'] ?? ''));
        $db = $this->normalizedDb();
        foreach (($db['chatMessages'] ?? []) as $i => $m) {
            if (strtolower((string) ($m['sender'] ?? '')) === $sender && strtolower((string) ($m['receiver'] ?? '')) === $receiver) {
                $db['chatMessages'][$i]['read'] = true;
            }
        }
        $this->db->save($db);

        return $this->ok(['success' => true]);
    }

    // ─── Users ──────────────────────────────────────────────────────────────

    public function userAction(Request $request, string $email)
    {
        $body = $this->body($request);
        $action = strtolower(trim((string) ($body['action'] ?? '')));
        // The legacy admin panel sends short uppercase aliases for some actions.
        $action = ['unban' => 'activate', 'verify' => 'kyc_approve', 'reject' => 'kyc_reject'][$action] ?? $action;
        $allowed = ['ban', 'suspend', 'activate', 'edit', 'change_password', 'change_wallet', 'kyc_approve', 'kyc_reject', 'send_notification', 'send_site_message'];
        if (!in_array($action, $allowed, true)) {
            return $this->fail('عملیات نامعتبر است.', 400);
        }
        $payload = is_array($body['payload'] ?? null) ? $body['payload'] : [];

        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        $dateStr = JsonDatabase::nowStamp();
        $ip = $request->ip() ?? '127.0.0.1';
        $securityLog = fn (string $text) => [
            'id' => 'log-' . JsonDatabase::jsRandom(),
            'ip' => $ip,
            'device' => 'سیستم مدیریت',
            'date' => $dateStr,
            'timestamp' => $dateStr,
            'action' => $text,
            'status' => 'موفق',
        ];

        if ($action === 'ban') {
            $db['users'][$idx]['isBanned'] = true;
            $db['users'][$idx]['status'] = 'Banned';
            array_unshift($db['users'][$idx]['securityLogs'], $securityLog('مسدودسازی حساب کاربری توسط ادمین'));
        } elseif ($action === 'suspend') {
            $db['users'][$idx]['status'] = 'Suspended';
            array_unshift($db['users'][$idx]['securityLogs'], $securityLog('تعلیق موقت حساب کاربری توسط ادمین'));
        } elseif ($action === 'activate') {
            $db['users'][$idx]['isBanned'] = false;
            $db['users'][$idx]['status'] = 'Active';
            array_unshift($db['users'][$idx]['securityLogs'], $securityLog('فعال‌سازی مجدد حساب کاربری'));
        } elseif ($action === 'edit') {
            foreach (['username', 'mobile', 'role'] as $field) {
                if (array_key_exists($field, $payload)) {
                    $db['users'][$idx][$field] = $payload[$field];
                }
            }
        } elseif ($action === 'change_password') {
            $newPassword = trim((string) ($payload['password'] ?? ''));
            if ($newPassword === '') {
                return $this->fail('رمز عبور جدید الزامی است.', 400);
            }
            $db['users'][$idx]['password'] = JsonDatabase::sha256($newPassword);
        } elseif ($action === 'change_wallet') {
            $db['users'][$idx]['walletBalance'] = (float) ($payload['walletBalance'] ?? 0);
        } elseif ($action === 'kyc_approve') {
            $db['users'][$idx]['kycStatus'] = 'Verified';
            array_unshift($db['users'][$idx]['notifications'], [
                'id' => 'nt-' . $this->nowMs(),
                'text' => ' تبریک! هویت شما توسط ادمین تایید صلاحیت شد.',
                'type' => 'success',
                'read' => false,
                'date' => $dateStr,
            ]);
        } elseif ($action === 'kyc_reject') {
            $db['users'][$idx]['kycStatus'] = 'Rejected';
            array_unshift($db['users'][$idx]['notifications'], [
                'id' => 'nt-' . $this->nowMs(),
                'text' => ' مدارک احراز هویت شما رد شد. لطفا مدارک معتبر ارسال نمایید.',
                'type' => 'warn',
                'read' => false,
                'date' => $dateStr,
            ]);
        } elseif ($action === 'send_notification') {
            array_unshift($db['users'][$idx]['notifications'], [
                'id' => 'nt-' . $this->nowMs(),
                'text' => $payload['text'] ?? '',
                'type' => $payload['type'] ?? 'info',
                'read' => false,
                'date' => $dateStr,
            ]);
        } elseif ($action === 'send_site_message') {
            $fileUrl = $payload['fileUrl'] ?? null;
            if (!$this->isSafeFileUrl($fileUrl)) {
                return $this->fail('آدرس فایل نامعتبر است.', 400);
            }
            $db['chatMessages'][] = [
                'id' => 'msg-' . $this->nowMs() . '-' . JsonDatabase::jsRandom(),
                'sender' => $this->adminEmail(),
                'receiver' => urldecode($email),
                'text' => $payload['text'] ?? '',
                'fileUrl' => $fileUrl,
                'timestamp' => $dateStr,
                'read' => false,
            ];
        }

        $this->db->save($db);

        return $this->ok(['success' => true, 'user' => JsonDatabase::withoutPassword($db['users'][$idx])]);
    }

    public function createUser(Request $request)
    {
        $body = $this->body($request);
        $email = $body['email'] ?? '';
        $password = $body['password'] ?? '';
        if (empty($email) || empty($password)) {
            return $this->fail('ایمیل و رمز عبور الزامی است.', 400);
        }

        $db = $this->normalizedDb();
        $emailLower = strtolower(trim((string) $email));
        foreach ($db['users'] as $u) {
            if (strtolower((string) ($u['email'] ?? '')) === $emailLower) {
                return $this->fail('این ایمیل قبلاً ثبت‌نام شده است.', 400);
            }
        }

        $status = $body['status'] ?? 'Active';
        $newUser = [
            'email' => $emailLower,
            'password' => JsonDatabase::sha256((string) $password),
            'role' => !empty($body['role']) ? $body['role'] : 'USER',
            'username' => !empty($body['username']) ? $body['username'] : explode('@', $emailLower)[0],
            'mobile' => $body['mobile'] ?? '',
            'walletBalance' => array_key_exists('walletBalance', $body) ? (float) $body['walletBalance'] : 0,
            'status' => $status,
            'isBanned' => $status === 'Banned',
            'kycStatus' => !empty($body['kycStatus']) ? $body['kycStatus'] : 'Not_Started',
            'kycDetails' => ['nationalId' => '', 'fullName' => '', 'phone' => '', 'documentUrl' => ''],
            'notes' => '',
            'orders' => [],
            'notifications' => [],
            'avatar' => '',
            'wishlist' => [],
            'is2FAEnabled' => false,
            'securityLogs' => [],
            'connectedDevices' => [],
        ];
        $db['users'][] = $newUser;
        $this->db->save($db);

        return $this->ok(['success' => true, 'user' => JsonDatabase::withoutPassword($newUser)]);
    }

    public function updateUser(Request $request, string $email)
    {
        $body = $this->body($request);
        $db = $this->db->load();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        if (array_key_exists('username', $body)) {
            $db['users'][$idx]['username'] = trim((string) $body['username']);
        }
        if (array_key_exists('mobile', $body)) {
            $db['users'][$idx]['mobile'] = trim((string) $body['mobile']);
        }
        if (array_key_exists('walletBalance', $body)) {
            $db['users'][$idx]['walletBalance'] = (float) $body['walletBalance'];
        }
        if (array_key_exists('role', $body)) {
            $db['users'][$idx]['role'] = $body['role'];
        }
        if (array_key_exists('isBanned', $body)) {
            $db['users'][$idx]['isBanned'] = (bool) $body['isBanned'];
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'user' => JsonDatabase::withoutPassword($db['users'][$idx])]);
    }

    public function deleteUser(string $email)
    {
        $db = $this->db->load();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        array_splice($db['users'], $idx, 1);
        $this->db->save($db);

        return $this->ok(['success' => true]);
    }

    // ─── Broadcast ──────────────────────────────────────────────────────────

    public function broadcast(Request $request)
    {
        $body = $this->body($request);
        $text = $body['text'] ?? '';
        $type = $body['type'] ?? 'info';
        if (!$text) {
            return $this->fail('متن پیام الزامی است.', 400);
        }

        $db = $this->normalizedDb();
        $broadcastNotification = [
            'id' => 'nt-' . $this->nowMs(),
            'text' => ' اعلان سراسری: ' . $text,
            'type' => $type ?: 'info',
            'read' => false,
            'date' => JsonDatabase::nowStamp(),
        ];
        foreach ($db['users'] as $i => $u) {
            array_unshift($db['users'][$i]['notifications'], $broadcastNotification);
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => 'اعلان سراسری با موفقیت به تمامی کاربران ارسال شد.']);
    }

    public function broadcastNotification(Request $request)
    {
        $body = $this->body($request);
        $text = $body['text'] ?? '';
        $type = $body['type'] ?? 'info';
        if (!$text) {
            return $this->fail('متن اعلان الزامی است.', 400);
        }

        $db = $this->normalizedDb();
        foreach ($db['users'] as $i => $u) {
            array_unshift($db['users'][$i]['notifications'], [
                'id' => 'broadcast-' . $this->nowMs() . '-' . JsonDatabase::jsRandom(),
                'text' => $text,
                'type' => $type ?: 'info',
                'read' => false,
                'date' => JsonDatabase::nowStamp(),
            ]);
        }
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => 'اعلان همگانی با موفقیت برای تمامی کاربران ارسال گردید.']);
    }

    // ─── Deals status (admin) ───────────────────────────────────────────────

    public function dealStatus(Request $request, string $id)
    {
        $body = $this->body($request);
        $status = $body['status'] ?? '';
        $db = $this->db->load();
        $idx = $this->findIndexBy($db['deals'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('معامله یافت نشد.', 404);
        }

        $db['deals'][$idx]['status'] = $status;
        $db['deals'][$idx]['timeline'][] = [
            'status' => $status,
            'date' => JsonDatabase::nowStamp(),
            'title' => !empty($body['titleFa']) ? $body['titleFa'] : 'وضعیت معامله به "' . $status . '" تغییر یافت.',
            'titleEn' => !empty($body['titleEn']) ? $body['titleEn'] : 'Deal status advanced to ' . $status . '.',
        ];

        $this->notifyUser($db, (string) ($db['deals'][$idx]['buyerEmail'] ?? ''), 'وضعیت معامله ' . $id . ' توسط ادمین واسط به "' . $status . '" تغییر یافت.');
        $this->notifyUser($db, (string) ($db['deals'][$idx]['sellerEmail'] ?? ''), 'وضعیت معامله ' . $id . ' به "' . $status . '" ارتقا یافت.');
        $this->db->save($db);

        return $this->ok(['success' => true, 'deal' => $db['deals'][$idx]]);
    }

    // ─── SQL visualizer ─────────────────────────────────────────────────────

    public function query(Request $request)
    {
        $body = $this->body($request);
        $query = $body['query'] ?? '';
        if (!$query) {
            return $this->fail('کوئری خالی است.', 400);
        }

        $db = $this->normalizedDb();
        $cleanQuery = strtolower(trim((string) $query));

        try {
            if (str_starts_with($cleanQuery, 'select')) {
                $table = '';
                if (str_contains($cleanQuery, 'users')) {
                    $table = 'users';
                } elseif (str_contains($cleanQuery, 'priceestimations') || str_contains($cleanQuery, 'tickets')) {
                    $table = 'tickets';
                } elseif (str_contains($cleanQuery, 'formulas')) {
                    $table = 'formulas';
                }
                if ($table === '') {
                    return $this->fail('جدول مورد نظر در طرح پایگاه داده وجود ندارد.', 400);
                }
                if ($table === 'users') {
                    $rows = [];
                    foreach ($db['users'] as $i => $u) {
                        $rows[] = [
                            'id' => $i + 1,
                            'email' => $u['email'] ?? '',
                            'username' => $u['username'] ?? '',
                            'mobile' => $u['mobile'] ?? '',
                            'walletBalance' => $u['walletBalance'] ?? 0,
                            'role' => $u['role'] ?? 'USER',
                            'status' => !empty($u['isBanned']) ? 'Banned' : 'Active',
                        ];
                    }

                    return $this->ok(['success' => true, 'rows' => $rows]);
                }
                if ($table === 'tickets') {
                    $rows = [];
                    foreach (($db['tickets'] ?? []) as $t) {
                        $rows[] = [
                            'id' => $t['id'] ?? '',
                            'email' => $t['userEmail'] ?? '',
                            'game' => $t['game'] ?? '',
                            'status' => $t['status'] ?? '',
                            'estimatedUsd' => $t['assessedValueUsd'] ?? 0,
                        ];
                    }

                    return $this->ok(['success' => true, 'rows' => $rows]);
                }

                return $this->ok(['success' => true, 'rows' => [$db['formulas'] ?? []]]);
            }
            if (str_starts_with($cleanQuery, 'update')) {
                return $this->ok(['success' => true, 'rows' => [], 'message' => 'تغییرات با موفقیت در جدول شبیه‌سازی اعمال گردید.']);
            }
        } catch (\Throwable $e) {
            return $this->fail($e->getMessage(), 500);
        }

        return $this->fail('خطای نحو: سیستم هم‌اکنون فقط از کوئری‌های SELECT بر روی Users، Tickets و Formulas پشتیبانی می‌کند.', 400);
    }

    // ─── Backups ────────────────────────────────────────────────────────────

    public function backups()
    {
        $db = $this->normalizedDb();

        return $this->ok(array_values($db['backups'] ?? []));
    }

    public function createBackup()
    {
        $db = $this->normalizedDb();
        $dateStr = JsonDatabase::nowStamp();
        $timestamp = $this->nowMs();
        $filename = 'db_backup_' . JsonDatabase::today() . '_' . $timestamp . '_manual.json';

        $newBackup = [
            'id' => 'db-back-' . $timestamp,
            'name' => $filename,
            'size' => number_format(strlen(json_encode($db, JsonDatabase::JSON_FLAGS)) / 1024, 1) . ' KB',
            'date' => $dateStr,
        ];
        if (!isset($db['backups']) || !is_array($db['backups'])) {
            $db['backups'] = [];
        }
        // Keep the new entry inside the snapshot too, so the backup stays manageable after a restore.
        array_unshift($db['backups'], $newBackup);

        $written = false;
        try {
            $backupDir = $this->rootPath('backups');
            if (!is_dir($backupDir)) {
                @mkdir($backupDir, 0777, true);
            }
            $json = json_encode($db, JsonDatabase::JSON_FLAGS | JSON_PRETTY_PRINT);
            $written = $json !== false && @file_put_contents($backupDir . DIRECTORY_SEPARATOR . $filename, $json, LOCK_EX) !== false;
        } catch (\Throwable $e) {
            Log::warning('Backup write failed: ' . $e->getMessage());
        }
        if (!$written) {
            return $this->fail('تهیه نسخه پشتیبان ناموفق بود.', 500);
        }

        $this->db->save($db);

        return $this->ok(['success' => true, 'backup' => $newBackup, 'backups' => array_values($db['backups'])]);
    }

    public function deleteBackup(string $id)
    {
        $db = $this->normalizedDb();
        $idx = $this->findIndexBy($db['backups'] ?? [], 'id', $id);
        if ($idx !== -1) {
            $filePath = $this->rootPath('backups') . DIRECTORY_SEPARATOR . basename((string) ($db['backups'][$idx]['name'] ?? ''));
            if (is_file($filePath)) {
                @unlink($filePath);
            }
            array_splice($db['backups'], $idx, 1);
        }
        $db['backups'] = array_values($db['backups'] ?? []);
        $this->db->save($db);

        return $this->ok(['success' => true, 'backups' => $db['backups']]);
    }

    public function restoreBackup(string $id)
    {
        $db = $this->normalizedDb();
        $idx = $this->findIndexBy($db['backups'] ?? [], 'id', $id);
        if ($idx === -1) {
            return $this->fail('نسخه پشتیبان یافت نشد.', 404);
        }
        $backup = $db['backups'][$idx];
        $filePath = $this->rootPath('backups') . DIRECTORY_SEPARATOR . basename((string) ($backup['name'] ?? ''));
        if (!is_file($filePath)) {
            return $this->fail('فایل نسخه پشتیبان پیدا نشد.', 404);
        }
        $restored = json_decode((string) file_get_contents($filePath), true);
        if (!is_array($restored) || !isset($restored['users']) || !is_array($restored['users'])) {
            return $this->fail('فایل نسخه پشتیبان معتبر نیست.', 500);
        }
        $this->db->save($restored);
        $this->logSystemAction($this->adminEmail(), 'Database Backup Restored', 'بازیابی فایل پشتیبان ' . ($backup['name'] ?? ''));

        return $this->ok(['success' => true, 'message' => 'نسخه پشتیبان با موفقیت بازیابی شد.']);
    }

    // ─── API gateway endpoints list ─────────────────────────────────────────

    public function endpoints()
    {
        $db = $this->normalizedDb();

        return $this->ok(array_values($db['apiEndpoints'] ?? []));
    }

    public function toggleEndpoint(Request $request)
    {
        $body = $this->body($request);
        $routePath = $body['path'] ?? '';
        $db = $this->db->load();
        if (!isset($db['apiEndpoints']) || !is_array($db['apiEndpoints'])) {
            $db['apiEndpoints'] = [];
        }
        foreach ($db['apiEndpoints'] as $i => $e) {
            if (($e['path'] ?? null) === $routePath) {
                $db['apiEndpoints'][$i]['status'] = ($e['status'] ?? '') === 'Active' ? 'Suspended' : 'Active';
                $this->db->save($db);

                return $this->ok([
                    'success' => true,
                    'endpoint' => $db['apiEndpoints'][$i],
                    'endpoints' => array_values($db['apiEndpoints']),
                ]);
            }
        }

        return $this->fail('Endpoint not found', 404);
    }

    // ─── Payments ledger ────────────────────────────────────────────────────

    public function payments()
    {
        $db = $this->normalizedDb();

        return $this->ok(array_values($db['payments'] ?? []));
    }

    public function approvePayment(string $id)
    {
        $db = $this->db->load();
        if (!isset($db['payments']) || !is_array($db['payments'])) {
            $db['payments'] = [];
        }
        $idx = $this->findIndexBy($db['payments'], 'id', $id);
        if ($idx === -1) {
            return $this->fail('Invoice not found', 404);
        }

        // Approving twice must not credit the wallet twice.
        if (($db['payments'][$idx]['status'] ?? '') === 'موفق') {
            return $this->ok(['success' => true, 'payments' => array_values($db['payments'])]);
        }

        $db['payments'][$idx]['status'] = 'موفق';
        $targetEmail = (string) ($db['payments'][$idx]['user'] ?? '');
        $amount = $db['payments'][$idx]['amount'] ?? 0;
        $uIdx = $this->findUserIndex($db, $targetEmail);
        if ($uIdx !== -1) {
            $db['users'][$uIdx]['walletBalance'] = (float) ($db['users'][$uIdx]['walletBalance'] ?? 0) + (float) $amount;
            if (!isset($db['users'][$uIdx]['notifications']) || !is_array($db['users'][$uIdx]['notifications'])) {
                $db['users'][$uIdx]['notifications'] = [];
            }
            array_unshift($db['users'][$uIdx]['notifications'], $this->notification(
                'شارژ حساب: فیش واریزی دستی شما تایید و مبلغ $' . $amount . ' به کیف پول شما واریز شد.',
                'success',
                'nt-pay-' . $this->nowMs(),
            ));
        }
        $this->db->save($db);
        $this->logSystemAction($this->adminEmail(), 'Approved Payment', 'تایید فیش دستی ' . $id . ' به ارزش ' . $amount . '$ برای ' . $targetEmail);

        return $this->ok(['success' => true, 'payments' => array_values($db['payments'])]);
    }

    public function rejectPayment(string $id)
    {
        $db = $this->db->load();
        if (!isset($db['payments']) || !is_array($db['payments'])) {
            $db['payments'] = [];
        }
        $idx = $this->findIndexBy($db['payments'], 'id', $id);
        if ($idx === -1) {
            return $this->fail('Invoice not found', 404);
        }

        if (($db['payments'][$idx]['status'] ?? '') === 'موفق') {
            return $this->fail('این تراکنش قبلاً تایید شده است.', 400);
        }

        $db['payments'][$idx]['status'] = 'رد شده';
        $this->db->save($db);
        $this->logSystemAction($this->adminEmail(), 'Rejected Payment', 'رد تراکنش دستی ' . $id . ' برای ' . ($db['payments'][$idx]['user'] ?? ''));

        return $this->ok(['success' => true, 'payments' => array_values($db['payments'])]);
    }

    // ─── RBAC ───────────────────────────────────────────────────────────────

    public function rbacPermissions()
    {
        $db = $this->normalizedDb();

        return $this->ok($db['permissionMatrix'] ?? []);
    }

    public function updateRbacPermissions(Request $request)
    {
        $body = $this->body($request);
        if (!is_array($body['permissionMatrix'] ?? null)) {
            return $this->fail('ماتریس دسترسی نامعتبر است.', 400);
        }
        $db = $this->db->load();
        $db['permissionMatrix'] = $body['permissionMatrix'];
        $this->db->save($db);

        return $this->ok(['success' => true, 'permissionMatrix' => $db['permissionMatrix']]);
    }

    // ─── Files scanner ──────────────────────────────────────────────────────

    public function filesList()
    {
        $files = [
            ['name' => 'database.json', 'type' => 'دیتابیس سیستم', 'size' => '0 KB', 'status' => 'امن', 'content' => 'پرونده فعال شامل حساب‌های کاربری، بازی‌ها و لاگ‌ها.'],
            ['name' => 'server.ts', 'type' => 'کنترلر هسته', 'size' => '0 KB', 'status' => 'امن', 'content' => 'کدهای وب‌سرویس Express پلتفرم.'],
            ['name' => 'src/App.tsx', 'type' => 'فرانت‌اند React', 'size' => '0 KB', 'status' => 'امن', 'content' => 'کامپوننت مادر و مسیریاب اصلی فرانت‌اند.'],
            ['name' => 'package.json', 'type' => 'پیکربندی npm', 'size' => '0 KB', 'status' => 'امن', 'content' => 'نیازمندی‌ها و اسکریپت‌های سیستمی.'],
        ];
        foreach ($files as $i => $f) {
            $filePath = $this->rootPath($f['name']);
            if (is_file($filePath)) {
                $files[$i]['size'] = number_format(filesize($filePath) / 1024, 1) . ' KB';
            }
        }

        return $this->ok($files);
    }

    // ─── SMS simulator ──────────────────────────────────────────────────────

    public function smsLogs()
    {
        $db = $this->normalizedDb();

        return $this->ok(array_values($db['receivedSmsLogs'] ?? []));
    }

    public function smsSend(Request $request)
    {
        $body = $this->body($request);
        $message = $body['message'] ?? '';
        $db = $this->db->load();
        if (!isset($db['receivedSmsLogs']) || !is_array($db['receivedSmsLogs'])) {
            $db['receivedSmsLogs'] = [];
        }
        $newLog = [
            'sender' => '3000772211',
            'text' => $message,
            'date' => JsonDatabase::faTime(),
        ];
        array_unshift($db['receivedSmsLogs'], $newLog);
        $this->db->save($db);

        return $this->ok(['success' => true, 'log' => $newLog, 'logs' => array_values($db['receivedSmsLogs'])]);
    }

    // ─── Maintenance toggle ─────────────────────────────────────────────────

    public function toggleMaintenance(Request $request)
    {
        $body = $this->body($request);
        $db = $this->normalizedDb();
        $current = (bool) ($db['siteSettings']['isUnderMaintenance'] ?? false);
        $db['siteSettings']['isUnderMaintenance'] = !$current;
        $this->db->save($db);

        $this->logSystemAction(
            $body['email'] ?? $this->adminEmail(),
            'Maintenance Mode Toggled',
            'تغییر وضعیت تعمیرات سایت به: ' . (!$current ? 'فعال (تعمیرات)' : 'غیرفعال (عادی)'),
            $request->ip(),
            $request->userAgent() ?: 'Chrome / Admin'
        );

        return $this->ok(['success' => true, 'isUnderMaintenance' => !$current]);
    }

    // ─── Logs & errors ──────────────────────────────────────────────────────

    public function logs()
    {
        $db = $this->normalizedDb();

        return $this->ok(array_values($db['logs'] ?? []));
    }

    public function clearLogs(Request $request)
    {
        $body = $this->body($request);
        $db = $this->db->load();
        $db['logs'] = [];
        $this->db->save($db);
        $this->logSystemAction($body['email'] ?? $this->adminEmail(), 'Logs Cleared', 'تمامی لاگ‌های سیستم توسط ادمین پاک‌سازی شدند.', $request->ip());

        return $this->ok(['success' => true]);
    }

    public function addLog(Request $request)
    {
        $body = $this->body($request);
        $this->logSystemAction(
            $body['email'] ?? 'System',
            $body['action'] ?? '',
            $body['details'] ?? '',
            $request->ip(),
            $request->userAgent()
        );

        return $this->ok(['success' => true]);
    }

    public function errors()
    {
        $db = $this->normalizedDb();

        return $this->ok(array_values($db['errors'] ?? []));
    }

    public function clearErrors(Request $request)
    {
        $body = $this->body($request);
        $db = $this->db->load();
        $db['errors'] = [];
        $this->db->save($db);
        $this->logSystemAction($body['email'] ?? $this->adminEmail(), 'Errors Cleared', 'تمامی گزارش‌های خطای سیستم توسط ادمین پاک شدند.', $request->ip());

        return $this->ok(['success' => true]);
    }

    // ─── Monitoring ─────────────────────────────────────────────────────────

    public function monitoring()
    {
        $db = $this->normalizedDb();

        $cpuVal = random_int(15, 34);
        $ramVal = random_int(45, 59);
        $storageVal = 32.4;
        $apiLatency = random_int(40, 74);
        $dbLatency = random_int(4, 11);
        $activeErrorsCount = count(array_filter($db['errors'] ?? [], fn ($e) => ($e['status'] ?? '') === 'Active'));

        return $this->ok([
            'cpu' => $cpuVal,
            'ram' => $ramVal,
            'storage' => $storageVal,
            'latency' => $apiLatency,
            'dbLatency' => $dbLatency,
            'errorsCount' => $activeErrorsCount,
            'serverStatus' => 'Healthy',
            'apiStatus' => 'Operational',
            'dbStatus' => 'Connected',
            'chatStatus' => 'Operational',
            'smsStatus' => 'Operational',
            'emailStatus' => 'Operational',
            'uptime' => '15d 4h 32m',
        ]);
    }
}
