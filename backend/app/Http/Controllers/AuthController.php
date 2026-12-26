<?php

namespace App\Http\Controllers;

use App\Exceptions\ApiError;
use App\Services\JsonDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    private const OTP_TTL = 600; // seconds

    public function login(Request $request)
    {
        $body = $this->body($request);
        $email = $body['email'] ?? '';
        $password = $body['password'] ?? '';
        if (empty($email) || empty($password)) {
            return $this->fail('ایمیل و رمز عبور الزامی است.', 400);
        }

        $emailClean = strtolower(trim((string) $email));
        if (!$this->allowRate('login:' . ($request->ip() ?: 'local') . ':' . $emailClean, 20, 60)) {
            return $this->fail('تعداد تلاش‌های ورود بیش از حد مجاز است.', 429);
        }

        $db = $this->normalizedDb();

        $user = null;
        foreach ($db['users'] as $u) {
            if (
                strtolower((string) ($u['email'] ?? '')) === $emailClean
                || (!empty($u['username']) && strtolower((string) $u['username']) === $emailClean)
                || (!empty($u['mobile']) && (string) $u['mobile'] === $emailClean)
            ) {
                $user = $u;
                break;
            }
        }

        if (!$user) {
            return $this->fail('کاربری با این مشخصات یافت نشد. لطفا ابتدا ثبت‌نام کنید.', 401);
        }
        if (!empty($user['isBanned'])) {
            return $this->fail('حساب کاربری شما به دلیل تخلف مسدود شده است.', 403);
        }
        if (($user['status'] ?? '') === 'Suspended') {
            return $this->fail('حساب کاربری شما به طور موقت تعلیق شده است.', 403);
        }
        if (!JsonDatabase::verifyPassword($password, $user['password'] ?? '')) {
            return $this->fail('رمز عبور وارد شده نادرست است.', 401);
        }

        return $this->ok([
            'email' => $user['email'],
            'role' => $user['role'] ?? 'USER',
            'username' => $user['username'] ?? '',
        ]);
    }

    public function register(Request $request)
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
                return $this->fail('این ایمیل قبلاً ثبت نام شده است.', 400);
            }
        }

        $username = isset($body['username']) ? trim((string) $body['username']) : '';
        if ($username !== '' && $this->identifierTaken($db, $username)) {
            return $this->fail('این نام کاربری قبلا انتخاب شده است.', 400);
        }
        $mobile = isset($body['mobile']) ? trim((string) $body['mobile']) : '';
        if ($mobile !== '' && $this->identifierTaken($db, $mobile)) {
            return $this->fail('این شماره موبایل قبلاً ثبت شده است.', 400);
        }

        $role = $emailLower === $this->adminEmail() ? 'ADMIN' : 'USER';
        $newUser = [
            'email' => $emailLower,
            'password' => JsonDatabase::sha256((string) $password),
            'role' => $role,
            'username' => $username !== '' ? $username : explode('@', $emailLower)[0],
            'mobile' => $mobile,
            'walletBalance' => 0,
            'isVerifiedEmail' => $role === 'ADMIN',
            'isVerifiedMobile' => false,
            'isBanned' => false,
            'orders' => [],
            'notifications' => [[
                'id' => 'n-' . (int) floor(microtime(true) * 1000),
                'text' => 'حساب کاربری شما با موفقیت ایجاد گردید. خوش آمدید!',
                'type' => 'success',
                'read' => false,
                'date' => JsonDatabase::nowStamp(),
            ]],
            'avatar' => '',
        ];

        $db['users'][] = $newUser;
        $this->db->save($db);

        return $this->ok([
            'email' => $newUser['email'],
            'role' => $newUser['role'],
            'username' => $newUser['username'],
        ]);
    }

    public function users()
    {
        $db = $this->normalizedDb();

        $usersSafe = array_map(fn ($u) => [
            'email' => $u['email'] ?? '',
            'role' => $u['role'] ?? 'USER',
            'username' => $u['username'] ?? '',
            'mobile' => $u['mobile'] ?? '',
            'walletBalance' => $u['walletBalance'] ?? 0,
            'isBanned' => $u['isBanned'] ?? false,
            'isVerifiedEmail' => $u['isVerifiedEmail'] ?? false,
            'isVerifiedMobile' => $u['isVerifiedMobile'] ?? false,
        ], $db['users']);

        return $this->ok(array_values($usersSafe));
    }

    /**
     * Public user list used by the escrow case admin assignment UI.
     */
    public function publicUsers()
    {
        $db = $this->normalizedDb();

        $list = array_map(fn ($u) => [
            'email' => $u['email'] ?? '',
            'username' => $u['username'] ?? '',
            'role' => $u['role'] ?? 'USER',
            'mobile' => $u['mobile'] ?? '',
            'avatar' => $u['avatar'] ?? '',
            'status' => $u['status'] ?? 'Active',
        ], $db['users']);

        return $this->ok(array_values($list));
    }

    public function requestOtp(Request $request)
    {
        $body = $this->body($request);
        $email = $body['email'] ?? '';
        if (empty($email)) {
            return $this->fail('ایمیل الزامی است.', 400);
        }

        if (!$this->allowRate('otp-req:' . ($request->ip() ?: 'local') . ':' . strtolower(trim((string) $email)), 10, 600)) {
            return $this->fail('تعداد درخواست‌های کد تایید بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.', 429);
        }

        $otp = (string) random_int(100000, 999999);
        $db = $this->db->load();
        $idx = $this->findUserIndex($db, (string) $email);
        if ($idx !== -1) {
            $db['users'][$idx]['tempOtp'] = $otp;
            $db['users'][$idx]['tempOtpIssuedAt'] = time();
            $this->db->save($db);
        }

        Log::info('[SECURITY OTP DISPATCH]', [
            'recipient' => $email,
            'type' => $body['type'] ?? 'Email & Mobile Verify',
            'otp' => $otp,
        ]);

        return $this->ok([
            'success' => true,
            'message' => 'کد تایید ۶ رقمی به آدرس شما صادر شد. لاگ‌های امنیتی ادمین را چک کنید.',
        ]);
    }

    public function verifyOtp(Request $request)
    {
        $body = $this->body($request);
        $email = $body['email'] ?? '';
        $otp = $body['otp'] ?? '';
        $action = $body['action'] ?? '';
        if (empty($email) || empty($otp)) {
            return $this->fail('ایمیل و کد تایید الزامی است.', 400);
        }

        if (!$this->allowRate('otp-verify:' . ($request->ip() ?: 'local') . ':' . strtolower(trim((string) $email)), 10, 600)) {
            return $this->fail('تعداد تلاش‌های نامعتبر بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.', 429);
        }

        $db = $this->normalizedDb();
        $idx = $this->findUserIndex($db, (string) $email);
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }

        $storedOtp = (string) ($db['users'][$idx]['tempOtp'] ?? '');
        $issuedAt = (int) ($db['users'][$idx]['tempOtpIssuedAt'] ?? 0);
        $expired = $issuedAt > 0 && (time() - $issuedAt) > self::OTP_TTL;
        if ($storedOtp === '' || $expired || !hash_equals($storedOtp, (string) $otp)) {
            if ($storedOtp !== '' && $expired) {
                $db['users'][$idx]['tempOtp'] = '';
                $db['users'][$idx]['tempOtpIssuedAt'] = 0;
                $this->db->save($db);
            }

            return $this->fail('کد تایید وارد شده نادرست یا منقضی شده است.', 400);
        }

        $db['users'][$idx]['tempOtp'] = '';
        $db['users'][$idx]['tempOtpIssuedAt'] = 0;

        if ($action === 'verify-email') {
            $db['users'][$idx]['isVerifiedEmail'] = true;
            array_unshift($db['users'][$idx]['notifications'], [
                'id' => 'nt-' . (int) floor(microtime(true) * 1000),
                'text' => 'آدرس ایمیل شما با موفقیت تایید هویت گردید.',
                'type' => 'success',
                'read' => false,
                'date' => JsonDatabase::nowStamp(),
            ]);
        } elseif ($action === 'verify-mobile') {
            $db['users'][$idx]['isVerifiedMobile'] = true;
            array_unshift($db['users'][$idx]['notifications'], [
                'id' => 'nt-' . (int) floor(microtime(true) * 1000),
                'text' => 'شماره تلفن همراه شما با موفقیت تایید هویت گردید.',
                'type' => 'success',
                'read' => false,
                'date' => JsonDatabase::nowStamp(),
            ]);
        } elseif ($action === 'reset-password') {
            $db['users'][$idx]['canResetPassword'] = true;
        }

        $this->db->save($db);

        return $this->ok([
            'success' => true,
            'user' => JsonDatabase::withoutPassword($db['users'][$idx]),
        ]);
    }

    public function resetPassword(Request $request)
    {
        $body = $this->body($request);
        $email = $body['email'] ?? '';
        $newPassword = $body['newPassword'] ?? '';
        if (empty($email) || empty($newPassword)) {
            return $this->fail('ایمیل و رمز عبور جدید الزامی است.', 400);
        }

        $db = $this->db->load();
        $idx = $this->findUserIndex($db, (string) $email);
        if ($idx === -1) {
            return $this->fail('کاربر یافت نشد.', 404);
        }
        if (empty($db['users'][$idx]['canResetPassword'])) {
            return $this->fail('ابتدا باید کد پیامکی/ایمیلی تایید هویت را احراز کنید.', 400);
        }

        $db['users'][$idx]['canResetPassword'] = false;
        $db['users'][$idx]['password'] = JsonDatabase::sha256((string) $newPassword);
        array_unshift($db['users'][$idx]['notifications'], [
            'id' => 'nt-' . (int) floor(microtime(true) * 1000),
            'text' => 'رمز عبور حساب کاربری شما با موفقیت بازنشانی شد.',
            'type' => 'success',
            'read' => false,
            'date' => JsonDatabase::nowStamp(),
        ]);
        $this->db->save($db);

        return $this->ok(['success' => true, 'message' => 'رمز عبور حساب شما با موفقیت تعویض شد.']);
    }

    // ─── Google Identity ────────────────────────────────────────────────────

    public function googleConfig()
    {
        if (!$this->allowRate('google-config:' . (request()->ip() ?: 'local'), 120, 60)) {
            return $this->fail('تعداد درخواست‌ها بیش از حد مجاز است.', 429);
        }
        $nonce = bin2hex(random_bytes(16));
        Cache::put('google_nonce:' . $nonce, true, 300);
        $clientId = (string) config('iran.google.client_id');

        return $this->ok([
            'enabled' => $clientId !== '',
            'clientId' => $clientId,
            'nonce' => $nonce,
        ]);
    }

    public function googleLogin(Request $request)
    {
        $ip = $request->ip() ?? 'local';
        if (!$this->allowRate('google:' . $ip, 12, 60)) {
            return $this->fail('تعداد تلاش‌های ورود بیش از حد مجاز است.', 429);
        }

        try {
            $reqBody = $this->body($request);
            $identity = $this->verifyGoogle($reqBody['credential'] ?? null, $reqBody['nonce'] ?? null);
            $db = $this->normalizedDb();

            foreach ($db['users'] as $u) {
                if (!empty($u['googleSub']) && $u['googleSub'] === $identity['sub']) {
                    if (!empty($u['isBanned'])) {
                        return $this->fail('حساب کاربری مسدود است.', 403);
                    }

                    return $this->ok($this->publicUser($u));
                }
            }

            $byEmail = $this->findUser($db, $identity['email']);
            if ($byEmail) {
                return $this->ok([
                    'error' => 'حسابی با این ایمیل وجود دارد. برای اتصال گوگل، رمز عبور فعلی را تأیید کنید.',
                    'needsLink' => true,
                    'email' => $byEmail['email'],
                ], 409);
            }

            $user = [
                'email' => $identity['email'],
                'password' => hash('sha256', bin2hex(random_bytes(24))),
                'role' => 'USER',
                'username' => explode('@', $identity['email'])[0],
                'mobile' => '',
                'walletBalance' => 0,
                'isVerifiedEmail' => true,
                'isVerifiedMobile' => false,
                'isBanned' => false,
                'googleSub' => $identity['sub'],
                'orders' => [],
                'notifications' => [],
                'avatar' => $identity['picture'],
                'usernameFromGoogle' => $identity['name'],
            ];
            $db['users'][] = $user;
            $this->db->save($db);

            return $this->ok($this->publicUser($user));
        } catch (\Throwable $error) {
            $status = $error instanceof ApiError ? $error->status : 401;

            return $this->fail($error->getMessage() ?: 'ورود با گوگل ناموفق بود.', $status);
        }
    }

    public function googleLink(Request $request)
    {
        if (!$this->allowRate('google:' . ($request->ip() ?: 'local'), 12, 60)) {
            return $this->fail('تعداد تلاش‌های ورود بیش از حد مجاز است.', 429);
        }

        try {
            $body = $this->body($request);
            $identity = $this->verifyGoogle($body['credential'] ?? null, $body['nonce'] ?? null);
            $password = (string) ($body['password'] ?? '');
            if ($password === '') {
                return $this->fail('رمز عبور حساب فعلی لازم است.', 400);
            }

            $db = $this->normalizedDb();
            $user = $this->findUser($db, $identity['email']);
            if (!$user) {
                return $this->fail('حسابی با این ایمیل پیدا نشد.', 404);
            }
            $hashed = hash('sha256', $password);
            $passwordOk = ($user['password'] ?? '') === $password || ($user['password'] ?? '') === $hashed;
            if (!$passwordOk) {
                return $this->fail('رمز عبور نادرست است. حساب‌ها ادغام نشدند.', 401);
            }
            if (!empty($user['googleSub']) && $user['googleSub'] !== $identity['sub']) {
                return $this->fail('این حساب به هویت گوگل دیگری متصل است.', 409);
            }
            $idx = $this->findUserIndex($db, $identity['email']);
            $db['users'][$idx]['googleSub'] = $identity['sub'];
            $db['users'][$idx]['isVerifiedEmail'] = true;
            $this->db->save($db);

            return $this->ok($this->publicUser($db['users'][$idx]));
        } catch (\Throwable $error) {
            $status = $error instanceof ApiError ? $error->status : 401;

            return $this->fail($error->getMessage() ?: 'اتصال گوگل ناموفق بود.', $status);
        }
    }

    private function publicUser(array $user): array
    {
        return [
            'email' => $user['email'] ?? '',
            'role' => $user['role'] ?? 'USER',
            'username' => $user['username'] ?? '',
            'googleLinked' => !empty($user['googleSub']),
        ];
    }

    private function verifyGoogle($credential, $nonce): array
    {
        $nonceKey = (string) ($nonce ?? '');
        if ($nonceKey === '' || !Cache::has('google_nonce:' . $nonceKey)) {
            $this->googleError('نشست ورود گوگل منقضی یا نامعتبر است. دوباره تلاش کنید.', 400);
        }
        Cache::forget('google_nonce:' . $nonceKey);

        $clientId = (string) config('iran.google.client_id');
        if ($clientId === '') {
            $this->googleError('شناسه گوگل در سرور تنظیم نشده است.', 503);
        }

        $token = (string) ($credential ?? '');
        if ($token === '') {
            $this->googleError('توکن گوگل دریافت نشد.', 400);
        }

        $digest = hash('sha256', $token);
        if (Cache::has('google_used:' . $digest)) {
            $this->googleError('این توکن قبلاً استفاده شده است.', 401);
        }

        try {
            $response = Http::timeout(10)->get((string) config('iran.google.tokeninfo_url'), ['id_token' => $token]);
        } catch (\Throwable) {
            $this->googleError('بررسی توکن گوگل ناموفق بود.', 401);
        }
        if (!$response->ok()) {
            $this->googleError('بررسی توکن گوگل ناموفق بود.', 401);
        }
        $payload = $response->json();
        if (!is_array($payload) || empty($payload['sub']) || empty($payload['email'])) {
            $this->googleError('هویت گوگل ناقص است.', 401);
        }
        if (($payload['aud'] ?? '') !== $clientId) {
            $this->googleError('توکن گوگل برای این سایت صادر نشده است.', 401);
        }
        if (!in_array($payload['iss'] ?? '', ['accounts.google.com', 'https://accounts.google.com'], true)) {
            $this->googleError('صادرکننده توکن گوگل معتبر نیست.', 401);
        }
        $verified = $payload['email_verified'] ?? false;
        if (!($verified === true || $verified === 'true')) {
            $this->googleError('ایمیل گوگل تأیید نشده است.', 401);
        }

        Cache::put('google_used:' . $digest, true, 600);

        return [
            'sub' => (string) $payload['sub'],
            'email' => strtolower(trim((string) $payload['email'])),
            'name' => (string) ($payload['name'] ?? ''),
            'picture' => (string) ($payload['picture'] ?? ''),
        ];
    }

    private function googleError(string $message, int $status): never
    {
        throw new ApiError($message, $status);
    }

    // ─── Rates ──────────────────────────────────────────────────────────────

    /**
     * Fetch USD exchange rates. Returns null when the external API is unavailable.
     */
    private function fetchExchangeRates(): ?array
    {
        try {
            $response = Http::timeout(8)->get((string) config('iran.exchange_rate_url'));
            if ($response->ok()) {
                $data = $response->json();

                return is_array($data) ? $data : [];
            }
        } catch (\Throwable $e) {
            Log::warning('Exchange rate fetch failed: ' . $e->getMessage());
        }

        return null;
    }

    public function rates()
    {
        $data = $this->fetchExchangeRates();
        if ($data !== null) {
            $officialIrr = $data['rates']['IRR'] ?? 42000;
            $calculated = (int) round(($officialIrr / 10) * 16.2);
            $finalRate = (int) min(max($calculated, 62000), 73000);

            return $this->ok(['usdToTomanRate' => $finalRate, 'source' => 'exchangerate-api (normalized)']);
        }

        return $this->ok(['usdToTomanRate' => 68500, 'source' => 'internal_market_index_fallback']);
    }

    public function onlineRates()
    {
        $data = $this->fetchExchangeRates();
        if ($data === null) {
            return $this->fail('اطلاعات ارز و طلا در حال حاضر در دسترس نیست. لطفاً بعداً تلاش فرمایید.', 503);
        }
        $usdToEur = (float) ($data['rates']['EUR'] ?? 0.92);
        $usdToGbp = (float) ($data['rates']['GBP'] ?? 0.78);

        return $this->ok([
            'tetherToman' => 61200,
            'usdRate' => 61000,
            'goldGramToman' => 3450000,
            'eurRate' => (int) round(61000 * (1 / $usdToEur)),
            'gbpRate' => (int) round(61000 * (1 / $usdToGbp)),
            'news' => [
                ['id' => '1', 'title' => 'برگزاری مسابقات قهرمانی جهانی eFootball 2026 با جوایز ارزنده نقدی', 'date' => 'امروز'],
                ['id' => '2', 'title' => 'آپدیت بزرگ فصل جدید کالاف دیوتی موبایل منتشر شد - بررسی تغییرات مپ‌ها', 'date' => 'دیروز'],
            ],
        ]);
    }
}
