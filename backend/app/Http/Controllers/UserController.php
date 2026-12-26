<?php

namespace App\Http\Controllers;

use App\Services\JsonDatabase;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function show(string $email)
    {
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        return $this->ok(JsonDatabase::withoutPassword($db['users'][$idx]));
    }

    public function update(Request $request, string $email)
    {
        $body = $this->body($request);
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        $username = trim((string) ($body['username'] ?? ''));
        if ($username !== '') {
            if ($this->identifierTaken($db, $username, $idx)) {
                return $this->fail('این نام کاربری قبلا توسط کاربر دیگری انتخاب شده است.', 400);
            }
            $db['users'][$idx]['username'] = $username;
        }

        if (array_key_exists('mobile', $body)) {
            $mobile = trim((string) ($body['mobile'] ?? ''));
            if ($mobile !== '' && $mobile !== (string) ($db['users'][$idx]['mobile'] ?? '')) {
                if ($this->identifierTaken($db, $mobile, $idx)) {
                    return $this->fail('این شماره موبایل قبلاً توسط کاربر دیگری ثبت شده است.', 400);
                }
            }
            $db['users'][$idx]['mobile'] = $mobile;
        }
        if (array_key_exists('avatar', $body) && is_string($body['avatar'])) {
            $db['users'][$idx]['avatar'] = $body['avatar'];
        }

        // Extra profile fields edited in the user profile form.
        foreach (['firstName', 'lastName'] as $field) {
            if (array_key_exists($field, $body)) {
                $db['users'][$idx][$field] = mb_substr(trim((string) $body[$field]), 0, 100);
            }
        }
        foreach (['hideEmail', 'hideMobile', 'emailAlerts', 'smsAlerts', 'siteAlerts'] as $field) {
            if (array_key_exists($field, $body)) {
                $db['users'][$idx][$field] = (bool) $body[$field];
            }
        }

        // Wallet balance is adjusted by the admin wallet form (also uses this endpoint).
        if (array_key_exists('walletBalance', $body) && is_numeric($body['walletBalance'])) {
            $db['users'][$idx]['walletBalance'] = (float) $body['walletBalance'];
        }

        $this->db->save($db);

        return $this->ok(['success' => true, 'user' => JsonDatabase::withoutPassword($db['users'][$idx])]);
    }

    public function toggle2fa(Request $request, string $email)
    {
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        $isEnabled = empty($db['users'][$idx]['is2FAEnabled']);
        $db['users'][$idx]['is2FAEnabled'] = $isEnabled;

        $logAction = $isEnabled ? 'تغییر تنظیمات: فعال‌سازی رمز دومرحله‌ای' : 'تغییر تنظیمات: غیرفعال‌سازی رمز دومرحله‌ای';
        array_unshift($db['users'][$idx]['securityLogs'], [
            'id' => 'log-' . JsonDatabase::jsRandom(),
            'ip' => $request->ip() ?? '127.0.0.1',
            'device' => $request->userAgent() ?: 'Mozilla Client',
            'timestamp' => JsonDatabase::nowStamp(),
            'action' => $logAction,
            'status' => 'موفق',
        ]);

        array_unshift($db['users'][$idx]['notifications'], [
            'id' => 'nt-' . (int) floor(microtime(true) * 1000),
            'text' => $isEnabled
                ? 'امنیت دومرحله‌ای حساب کاربری شما با موفقیت فعال شد.'
                : 'امنیت دومرحله‌ای حساب غیرفعال گردید. توجه داشته باشید که این اقدام امنیت اکانت را کاهش می‌دهد.',
            'type' => $isEnabled ? 'success' : 'warn',
            'read' => false,
            'date' => JsonDatabase::nowStamp(),
        ]);

        $this->db->save($db);

        return $this->ok([
            'is2FAEnabled' => $isEnabled,
            'securityLogs' => $db['users'][$idx]['securityLogs'],
        ]);
    }

    public function changePassword(Request $request, string $email)
    {
        $body = $this->body($request);
        $currentPassword = $body['currentPassword'] ?? '';
        $newPassword = trim((string) ($body['newPassword'] ?? ''));
        if ($newPassword === '') {
            return $this->fail('رمز عبور جدید الزامی است.', 400);
        }

        $db = $this->db->load();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }
        if (!JsonDatabase::verifyPassword($currentPassword, $db['users'][$idx]['password'] ?? '')) {
            return $this->fail('رمز عبور فعلی نادرست است.', 400);
        }

        $db['users'][$idx]['password'] = JsonDatabase::sha256((string) $newPassword);
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => 'رمز عبور با موفقیت تغییر یافت.']);
    }

    public function deposit(Request $request, string $email)
    {
        $body = $this->body($request);
        $amount = $body['amount'] ?? null;
        if (empty($amount) || (float) $amount <= 0) {
            return $this->fail('مبلغ شارژ باید بزرگتر از صفر باشد.', 400);
        }

        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        $cleanAmount = (float) $amount;
        $db['users'][$idx]['walletBalance'] = (float) ($db['users'][$idx]['walletBalance'] ?? 0) + $cleanAmount;

        $transaction = [
            'id' => 'TX-' . random_int(10000, 99999),
            'type' => 'شارژ آنلاین کیف پول',
            'amount' => $cleanAmount,
            'status' => 'موفق',
            'date' => JsonDatabase::nowStamp(),
        ];
        array_unshift($db['users'][$idx]['orders'], $transaction);
        array_unshift($db['users'][$idx]['notifications'], $this->notification('کیف پول شما با موفقیت به مبلغ ' . JsonDatabase::num($cleanAmount) . ' تومان شارژ گردید.', 'success'));

        $this->db->save($db);

        return $this->ok(['success' => true, 'user' => JsonDatabase::withoutPassword($db['users'][$idx])]);
    }

    public function withdraw(Request $request, string $email)
    {
        $body = $this->body($request);
        $amount = $body['amount'] ?? null;
        $cardNumber = $body['cardNumber'] ?? '';
        if (empty($amount) || (float) $amount <= 0 || empty($cardNumber)) {
            return $this->fail('شماره کارت و مبلغ الزامی است.', 400);
        }

        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        $cleanAmount = (float) $amount;
        $currentBalance = (float) ($db['users'][$idx]['walletBalance'] ?? 0);
        if ($currentBalance < $cleanAmount) {
            return $this->fail('موجودی کیف پول شما کافی نیست.', 400);
        }

        $db['users'][$idx]['walletBalance'] = $currentBalance - $cleanAmount;

        $transaction = [
            'id' => 'TX-' . random_int(10000, 99999),
            'type' => 'برداشت از کیف پول',
            'amount' => $cleanAmount,
            'cardNumber' => $cardNumber,
            'status' => 'در حال بررسی',
            'date' => JsonDatabase::nowStamp(),
        ];
        array_unshift($db['users'][$idx]['orders'], $transaction);
        array_unshift($db['users'][$idx]['notifications'], $this->notification('درخواست برداشت وجه به مبلغ ' . JsonDatabase::num($cleanAmount) . ' تومان ثبت شد و در صف تسویه ادمین قرار گرفت.'));

        $this->db->save($db);

        return $this->ok(['success' => true, 'user' => JsonDatabase::withoutPassword($db['users'][$idx])]);
    }

    public function readNotifications(string $email)
    {
        return $this->markAllNotificationsRead($email, 'کاربر یافت نشد.');
    }

    private function markAllNotificationsRead(string $email, string $notFoundMessage)
    {
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail($notFoundMessage, 404);
        }

        foreach ($db['users'][$idx]['notifications'] as &$n) {
            $n['read'] = true;
        }
        unset($n);

        $this->db->save($db);

        return $this->ok(['success' => true, 'notifications' => $db['users'][$idx]['notifications']]);
    }

    public function createOrder(Request $request, string $email)
    {
        $body = $this->body($request);
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        $cleanAmount = is_numeric($body['amount'] ?? null) ? (float) $body['amount'] : 0.0;
        $newOrder = [
            'id' => 'ORD-' . random_int(10000, 99999),
            'type' => !empty($body['type']) ? $body['type'] : 'خرید اکانت',
            'title' => !empty($body['title']) ? $body['title'] : 'سفارش عمومی',
            'amount' => $cleanAmount,
            'status' => 'در حال بررسی',
            'date' => JsonDatabase::nowStamp(),
        ];

        array_unshift($db['users'][$idx]['orders'], $newOrder);
        array_unshift($db['users'][$idx]['notifications'], $this->notification('سفارش جدید شما برای "' . $newOrder['title'] . '" با موفقیت ثبت شد.'));

        $this->db->save($db);

        return $this->ok(['success' => true, 'user' => JsonDatabase::withoutPassword($db['users'][$idx])]);
    }

    public function toggleWishlist(Request $request, string $email)
    {
        $body = $this->body($request);
        $listingId = $body['listingId'] ?? null;
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('User not found', 404);
        }

        $wishlist = $db['users'][$idx]['wishlist'] ?? [];
        $pos = array_search($listingId, $wishlist, true);
        if ($pos === false) {
            $wishlist[] = $listingId;
        } else {
            array_splice($wishlist, $pos, 1);
        }
        $db['users'][$idx]['wishlist'] = array_values($wishlist);
        $this->db->save($db);

        return $this->ok(['success' => true, 'wishlist' => $db['users'][$idx]['wishlist']]);
    }

    public function readAllNotifications(string $email)
    {
        return $this->markAllNotificationsRead($email, 'User not found');
    }

    public function readSingleNotification(string $email, string $nid)
    {
        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, urldecode($email));
        if ($idx === -1) {
            return $this->fail('Not found', 404);
        }
        $nIdx = $this->findIndexBy($db['users'][$idx]['notifications'] ?? [], 'id', $nid);
        if ($nIdx === -1) {
            return $this->fail('Not found', 404);
        }
        $db['users'][$idx]['notifications'][$nIdx]['read'] = true;
        $this->db->save($db);

        return $this->ok(['success' => true]);
    }

    public function payments(string $email)
    {
        $clean = strtolower(trim(urldecode($email)));
        $db = $this->normalizedDb();
        $payments = array_values(array_filter($db['cryptoPayments'] ?? [], fn ($p) => ($p['userEmail'] ?? null) === $clean));

        return $this->ok($payments);
    }

    public function createPayment(Request $request, string $email)
    {
        $clean = strtolower(trim(urldecode($email)));
        $body = $this->body($request);
        $amount = is_numeric($body['amount'] ?? null) ? (float) $body['amount'] : NAN;
        $description = mb_substr(trim(preg_replace('/<[^>]*>/', '', (string) ($body['description'] ?? '')) ?? ''), 0, 500);

        $db = $this->normalizedDb();
        if (!$this->findUser($db, $clean)) {
            return $this->fail('کاربر پیدا نشد.', 404);
        }
        if (!is_finite($amount) || $amount <= 0) {
            return $this->fail('مبلغ دلاری معتبر نیست.', 400);
        }
        if ($description === '') {
            return $this->fail('توضیحات پرداخت لازم است.', 400);
        }

        if (!isset($db['cryptoPayments']) || !is_array($db['cryptoPayments'])) {
            $db['cryptoPayments'] = [];
        }
        $payment = [
            'id' => 'pay-' . (int) floor(microtime(true) * 1000),
            'userEmail' => $clean,
            'amount' => $amount,
            'currency' => 'USD',
            'description' => $description,
            'payUrl' => (string) config('iran.payments.blupay_pos_url'),
            'status' => 'pending',
            'createdAt' => JsonDatabase::nowIso(),
        ];
        array_unshift($db['cryptoPayments'], $payment);
        $this->db->save($db);

        return $this->ok(['success' => true, 'payment' => $payment]);
    }
}
