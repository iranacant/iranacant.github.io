<?php

namespace App\Services;

/**
 * Shape, defaults and seed data of database.json.
 * Port of the initialDatabase / normalizeDatabase helpers from the old
 * Node/Express server. Behaviour is kept identical so the data format and
 * the existing database.json file stay compatible.
 */
class DatabaseSchema
{
    /**
     * Database used when database.json does not exist yet.
     */
    public function initial(?string $adminEmail = '', ?string $adminPassword = ''): array
    {
        $users = ($adminEmail && $adminPassword)
            ? [['email' => $adminEmail, 'password' => $adminPassword, 'role' => 'ADMIN']]
            : [];

        return [
            'users' => $users,
            'tickets' => [
                [
                    'id' => 'T-9842',
                    'userEmail' => 'tahazamani64@gmail.com',
                    'game' => 'Call of Duty: Mobile',
                    'status' => 'Reviewed',
                    'createdAt' => '2026-07-14 11:30',
                    'details' => ['level' => 150, 'mythicSkins' => 3, 'legendarySkins' => 12, 'epicSkins' => 84, 'battlePassCount' => 14, 'hasDamascus' => true],
                    'assessedValueUsd' => 285,
                    'adminComment' => 'این اکانت دارای اسکین‌های لجندری پرطرفدار و اسکین میتیک ارتقا یافته است. قیمت تعیین شده عادلانه است.',
                    'messages' => [
                        ['id' => 'm1', 'sender' => 'user', 'text' => 'سلام خسته نباشید. درخواست ارزیابی قیمت برای اکانت لول ۱۵۰ مکس دارم.', 'createdAt' => '11:30'],
                        ['id' => 'm2', 'sender' => 'admin', 'text' => 'سلام دوست عزیز. اطلاعات شما بررسی شد. قیمت نهایی ارزیابی شده ۲۸۵ دلار معادل ۱۷,۱۰۰,۰۰۰ تومان صادر گردید.', 'createdAt' => '11:45'],
                    ],
                ],
                [
                    'id' => 'T-9843',
                    'userEmail' => 'clashpro@gmail.com',
                    'game' => 'Clash of Clans',
                    'status' => 'Reviewed',
                    'createdAt' => '2026-07-15 01:10',
                    'details' => ['townHallLevel' => 15, 'barbarianKingLevel' => 85, 'archerQueenLevel' => 85, 'grandWardenLevel' => 60, 'royalChampionLevel' => 30, 'wallLevelMaxed' => 90, 'builderHallLevel' => 9],
                    'assessedValueUsd' => 320,
                    'adminComment' => 'سطح تاون هال ۱۵ کاملاً مکس شده همراه با هیروهای لول بالا ارزش این اکانت را افزایش داده است.',
                    'messages' => [
                        ['id' => 'm3', 'sender' => 'user', 'text' => 'درود. لطفاً ارزش اکانت کلش تاون هال ۱۵ من را به همراه لول هیروها بررسی کنید.', 'createdAt' => '01:10'],
                    ],
                ],
                [
                    'id' => 'T-9844',
                    'userEmail' => 'efootballer@gmail.com',
                    'game' => 'eFootball',
                    'status' => 'Pending_Review',
                    'createdAt' => '2026-07-15 02:45',
                    'details' => ['teamStrength' => 3120, 'epicPlayers' => 7, 'legendPlayers' => 15, 'gpPoints' => 420000, 'coins' => 850],
                    'screenshotUrl' => 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop',
                    'messages' => [
                        ['id' => 'm4', 'sender' => 'user', 'text' => 'سلام. من اسکرین‌شات ترکیب تیمم رو ارسال کردم. لطفاً ارزیابی دستی کنید.', 'createdAt' => '02:45'],
                    ],
                ],
            ],
            'formulas' => [
                'codLevelMultiplier' => 0.15,
                'codMythicMultiplier' => 55,
                'codLegendaryMultiplier' => 15,
                'codEpicMultiplier' => 1.2,
                'codBpMultiplier' => 4,
                'codDamascusBonus' => 45,
                'cocThBasePrice_14' => 180,
                'cocThBasePrice_15' => 240,
                'cocThBasePrice_16' => 310,
                'cocHeroMultiplier' => 0.8,
                'cocWallMultiplier' => 50,
            ],
            'marketplace' => [
                [
                    'id' => 'ACC-101',
                    'title' => 'اکانت کلش تاون‌هال ۱۶ مکس شده',
                    'titleEn' => 'Clash of Clans Town Hall 16 Maxed',
                    'game' => 'Clash of Clans',
                    'price' => 320,
                    'owner' => 'clashpro@gmail.com',
                    'details' => ['townHall' => '16', 'heroes' => '85/85/60/30', 'walls' => 'مکس شده'],
                    'priceHistory' => [
                        ['date' => '2026-07-10', 'price' => 360],
                        ['date' => '2026-07-12', 'price' => 340],
                        ['date' => '2026-07-15', 'price' => 320],
                    ],
                ],
                [
                    'id' => 'ACC-102',
                    'title' => 'کالاف دیوتی لول ۱۵۰ میتیک دار',
                    'titleEn' => 'Call of Duty Level 150 with Mythics',
                    'game' => 'Call of Duty: Mobile',
                    'price' => 280,
                    'owner' => 'jasadra749@gmail.com',
                    'details' => ['level' => '150', 'mythics' => '3 پوسته میتیک', 'legends' => '12 پوسته لجندری'],
                    'priceHistory' => [
                        ['date' => '2026-07-09', 'price' => 310],
                        ['date' => '2026-07-11', 'price' => 295],
                        ['date' => '2026-07-15', 'price' => 280],
                    ],
                ],
                [
                    'id' => 'ACC-103',
                    'title' => 'اکانت فوتبال سوپر تیم ۳۱۲۰',
                    'titleEn' => 'eFootball Super Team Strength 3120',
                    'game' => 'eFootball',
                    'price' => 240,
                    'owner' => 'efootballer@gmail.com',
                    'details' => ['strength' => '3120', 'epics' => '7 بازیکن اپیک', 'legends' => '15 بازیکن لجند'],
                    'priceHistory' => [
                        ['date' => '2026-07-08', 'price' => 270],
                        ['date' => '2026-07-11', 'price' => 255],
                        ['date' => '2026-07-15', 'price' => 240],
                    ],
                ],
            ],
            'deals' => [
                [
                    'id' => 'DEAL-501',
                    'buyerEmail' => 'tahazamani64@gmail.com',
                    'sellerEmail' => 'clashpro@gmail.com',
                    'title' => 'اکانت کلش تاون‌هال ۱۶ مکس شده',
                    'game' => 'Clash of Clans',
                    'price' => 320,
                    'originalPrice' => 320,
                    'status' => 'Under_Review',
                    'timeline' => [
                        ['status' => 'Pending', 'date' => '2026-07-15 03:00', 'title' => 'ثبت اولیه معامله و نوبت واسطه‌گری', 'titleEn' => 'Initial trade booking and escrow session registered'],
                        ['status' => 'Under_Review', 'date' => '2026-07-15 04:00', 'title' => 'در حال بررسی مدارک و مشخصات توسط ادمین واسط', 'titleEn' => 'Under admin verification and inspection'],
                    ],
                    'offers' => [
                        ['id' => 'of-1', 'userEmail' => 'tahazamani64@gmail.com', 'amount' => 300, 'status' => 'Pending', 'date' => '2026-07-15 03:15'],
                    ],
                    'chat' => [
                        ['id' => 'ch-1', 'sender' => 'buyer', 'text' => 'سلام وقت بخیر، قیمت تخفیف داره؟', 'createdAt' => '03:10'],
                        ['id' => 'ch-2', 'sender' => 'seller', 'text' => 'سلام، قیمت منصفانست ولی پیشنهاد قیمت ثبت کن بررسی کنم.', 'createdAt' => '03:12'],
                    ],
                ],
            ],
        ];
    }

    /**
     * Fill missing users fields and collections with defaults.
     * Returns true when something was added.
     */
    public function normalize(array &$db): bool
    {
        return $this->normalizeUsers($db)
            | $this->normalizeCollections($db)
            | $this->normalizeSiteSettings($db)
            | $this->normalizeAdminData($db);
    }

    private function normalizeUsers(array &$db): bool
    {
        $dirty = false;

        if (!isset($db['users']) || !is_array($db['users'])) {
            $db['users'] = [];
            $dirty = true;
        }

        foreach ($db['users'] as &$u) {
            if (!is_array($u)) {
                continue;
            }
            $role = $u['role'] ?? 'USER';

            if (!array_key_exists('walletBalance', $u)) { $u['walletBalance'] = 0; $dirty = true; }
            if (!array_key_exists('isBanned', $u)) { $u['isBanned'] = false; $dirty = true; }
            if (!array_key_exists('status', $u)) { $u['status'] = !empty($u['isBanned']) ? 'Banned' : 'Active'; $dirty = true; }
            if (!array_key_exists('isVerifiedEmail', $u)) { $u['isVerifiedEmail'] = $role === 'ADMIN'; $dirty = true; }
            if (!array_key_exists('isVerifiedMobile', $u)) { $u['isVerifiedMobile'] = $role === 'ADMIN'; $dirty = true; }
            if (!array_key_exists('username', $u)) { $u['username'] = explode('@', (string) ($u['email'] ?? ''))[0] ?? ''; $dirty = true; }
            if (!array_key_exists('mobile', $u)) { $u['mobile'] = ''; $dirty = true; }
            if (!array_key_exists('orders', $u) || !is_array($u['orders'])) { $u['orders'] = []; $dirty = true; }
            if (!array_key_exists('notifications', $u) || !is_array($u['notifications'])) { $u['notifications'] = []; $dirty = true; }
            if (!array_key_exists('avatar', $u)) { $u['avatar'] = ''; $dirty = true; }

            if (!array_key_exists('kycStatus', $u)) { $u['kycStatus'] = $role === 'ADMIN' ? 'Verified' : 'Not_Started'; $dirty = true; }
            if (!isset($u['kycDetails']) || !is_array($u['kycDetails'])) {
                $u['kycDetails'] = ['nationalId' => '', 'fullName' => '', 'phone' => '', 'documentUrl' => ''];
                $dirty = true;
            }
            if (!array_key_exists('notes', $u)) { $u['notes'] = ''; $dirty = true; }

            if (!isset($u['wishlist']) || !is_array($u['wishlist'])) { $u['wishlist'] = []; $dirty = true; }
            if (!array_key_exists('is2FAEnabled', $u)) { $u['is2FAEnabled'] = false; $dirty = true; }
            if (!isset($u['securityLogs']) || !is_array($u['securityLogs'])) {
                $u['securityLogs'] = [
                    ['id' => 'log-' . JsonDatabase::jsRandom(), 'ip' => '185.120.44.11', 'device' => 'Chrome / Windows 11 PC', 'date' => '2026-07-15 05:22', 'timestamp' => '2026-07-15 05:22', 'action' => 'ورود موفق به سیستم', 'status' => 'موفق'],
                    ['id' => 'log-' . JsonDatabase::jsRandom(), 'ip' => '5.218.190.230', 'device' => 'Safari / iPhone 15 Pro', 'date' => '2026-07-14 18:41', 'timestamp' => '2026-07-14 18:41', 'action' => 'ورود موفق به سیستم', 'status' => 'موفق'],
                ];
                $dirty = true;
            }
            if (!isset($u['connectedDevices']) || !is_array($u['connectedDevices'])) {
                $u['connectedDevices'] = [
                    ['id' => 'dev-' . JsonDatabase::jsRandom(), 'os' => 'Windows 11', 'browser' => 'Chrome', 'lastIp' => '185.120.44.11', 'lastActive' => '2026-07-15 05:22'],
                    ['id' => 'dev-' . JsonDatabase::jsRandom(), 'os' => 'iOS 17', 'browser' => 'Safari', 'lastIp' => '5.218.190.230', 'lastActive' => '2026-07-14 18:41'],
                ];
                $dirty = true;
            }
            if (!array_key_exists('lastActivity', $u)) { $u['lastActivity'] = '2026-07-15 05:22'; $dirty = true; }
            if (!array_key_exists('isOnline', $u)) { $u['isOnline'] = $role === 'ADMIN' || (mt_rand() / mt_getrandmax()) > 0.5; $dirty = true; }

            if (!array_key_exists('trustScore', $u)) { $u['trustScore'] = $role === 'ADMIN' ? 100 : mt_rand(90, 100); $dirty = true; }
            if (!array_key_exists('completedTrades', $u)) { $u['completedTrades'] = $role === 'ADMIN' ? 45 : mt_rand(3, 17); $dirty = true; }
            if (!array_key_exists('responseTime', $u)) { $u['responseTime'] = '۱۵ دقیقه'; $dirty = true; }
            if (!array_key_exists('userLevel', $u)) {
                $trades = (int) ($u['completedTrades'] ?? 0);
                $u['userLevel'] = $trades >= 15 ? 'الماس (Diamond)' : ($trades >= 10 ? 'طلایی (Gold)' : ($trades >= 5 ? 'نقره‌ای (Silver)' : 'برنزی (Bronze)'));
                $dirty = true;
            }
            if (!isset($u['badges']) || !is_array($u['badges'])) {
                $u['badges'] = $role === 'ADMIN'
                    ? ['کارشناس ارشد واسطه‌گری', 'پشتیبانی برگزیده', 'حساب رسمی ادمین']
                    : ['فروشنده تایید شده', 'معامله‌گر سریع', 'کاربر تایید هویت شده'];
                $dirty = true;
            }
        }
        unset($u);

        return $dirty;
    }

    private function normalizeCollections(array &$db): bool
    {
        $dirty = false;

        if (!isset($db['marketplace']) || !is_array($db['marketplace'])) { $db['marketplace'] = []; $dirty = true; }
        if (!isset($db['deals']) || !is_array($db['deals'])) { $db['deals'] = []; $dirty = true; }

        if (!isset($db['chatMessages']) || !is_array($db['chatMessages'])) {
            $db['chatMessages'] = [
                ['id' => 'msg-1', 'sender' => 'jasadra749@gmail.com', 'receiver' => 'tahazamani64@gmail.com', 'text' => 'سلام دوست عزیز. چه کمکی از دست من برمیاد؟', 'timestamp' => '2026-07-15 06:10', 'read' => true, 'fileUrl' => null],
                ['id' => 'msg-2', 'sender' => 'tahazamani64@gmail.com', 'receiver' => 'jasadra749@gmail.com', 'text' => 'سلام. تیکت لول ۱۵۰ من کی بررسی نهایی میشه؟', 'timestamp' => '2026-07-15 06:15', 'read' => true, 'fileUrl' => null],
            ];
            $dirty = true;
        }

        if (!isset($db['games']) || !is_array($db['games'])) {
            $db['games'] = [
                ['id' => 'g-coc', 'name' => 'Clash of Clans', 'nameFa' => 'کلش آو کلنز', 'logo' => '', 'category' => 'Strategy', 'platforms' => ['Android', 'iOS'], 'features' => ['Town Hall', 'Heroes Level', 'Walls Level']],
                ['id' => 'g-cod', 'name' => 'Call of Duty: Mobile', 'nameFa' => 'کالاف دیوتی موبایل', 'logo' => '', 'category' => 'Shooter', 'platforms' => ['Android', 'iOS'], 'features' => ['Level', 'Mythic Skins', 'Legendary Skins']],
                ['id' => 'g-efootball', 'name' => 'eFootball', 'nameFa' => 'ای فوتبال', 'logo' => '', 'category' => 'Sports', 'platforms' => ['Android', 'iOS', 'PC', 'Console'], 'features' => ['Team Strength', 'Epic Players', 'Legend Players']],
            ];
            $dirty = true;
        }

        return $dirty;
    }

    private function normalizeSiteSettings(array &$db): bool
    {
        $dirty = false;

        if (!isset($db['siteSettings']) || !is_array($db['siteSettings'])) {
            $db['siteSettings'] = [
                'siteName' => 'ایران اکانت',
                'logo' => '',
                'homeText' => 'پلتفرم تخصصی واسطه‌گری امن و خرید و فروش اکانت‌های کلش آو کلنز، کالاف دیوتی موبایل و ای‌فوتبال',
                'terms' => 'کلیه کاربران موظف به تایید هویت دو مرحله‌ای جهت انجام معاملات می‌باشند.',
                'aboutUs' => 'ایران اکانت قدیمی‌ترین مرجع واسطه‌گری امن اکانت‌های بازی در کشور با مجوز رسمی.',
                'contactUs' => 'تلفن پشتیبانی: ۰۲۱-۱۲۳۴۵۶۷۸ | ایمیل: support@iranaccount.ir',
                'commission' => 1.5,
                'banners' => ['بنر ویژه معامله ایمن اکانت‌ها', 'جشنواره بهاره واسطه‌گری با کارمزد صفر'],
                'faq' => [
                    ['q' => 'چگونه می‌توانم معامله واسط ایجاد کنم؟', 'a' => 'به سادگی دکمه ایجاد معامله جدید را بزنید و ایمیل خریدار یا فروشنده را وارد کنید.'],
                    ['q' => 'مدت زمان آزادسازی وجه چقدر است', 'a' => 'پس از تحویل مشخصات اکانت و تایید خریدار، وجه در کمتر از ۱ ساعت تسویه می‌گردد.'],
                ],
                'socials' => ['telegram' => 'https://t.me/iranaccount', 'instagram' => 'https://instagram.com/iranaccount'],
                'walletSettings' => ['minDeposit' => 10000, 'maxWithdraw' => 50000000],
                'smsSettings' => ['enabled' => true, 'provider' => 'SmsIrMock'],
                'emailSettings' => ['enabled' => true, 'smtpHost' => 'smtp.iranaccount.ir'],
                'paymentSettings' => ['gateway' => 'ZarinPalMock', 'merchantId' => '1234-5678-9012'],
                'isUnderMaintenance' => false,
            ];
            $dirty = true;
        }

        if (isset($db['siteSettings']) && is_array($db['siteSettings']) && !array_key_exists('isUnderMaintenance', $db['siteSettings'])) {
            $db['siteSettings']['isUnderMaintenance'] = false;
            $dirty = true;
        }

        return $dirty;
    }

    private function normalizeAdminData(array &$db): bool
    {
        $dirty = false;

        if (!isset($db['logs']) || !is_array($db['logs'])) {
            $d = JsonDatabase::nowStamp();
            $db['logs'] = [
                ['id' => 'log-' . time() . '-1', 'email' => 'jasadra749@gmail.com', 'action' => 'Admin Login', 'details' => 'ورود موفقیت‌آمیز به پنل ادمین', 'ip' => '185.120.44.11', 'device' => 'Chrome / Windows', 'timestamp' => $d],
                ['id' => 'log-' . time() . '-2', 'email' => 'tahazamani64@gmail.com', 'action' => 'User Login', 'details' => 'ورود به حساب کاربری', 'ip' => '5.218.190.230', 'device' => 'Safari / iPhone', 'timestamp' => $d],
                ['id' => 'log-' . time() . '-3', 'email' => 'tahazamani64@gmail.com', 'action' => 'Ticket Created', 'details' => 'ثبت درخواست تخمین قیمت برای بازی Call of Duty', 'ip' => '5.218.190.230', 'device' => 'Safari / iPhone', 'timestamp' => $d],
                ['id' => 'log-' . time() . '-4', 'email' => 'jasadra749@gmail.com', 'action' => 'Admin Ban User', 'details' => 'مسدودسازی موقت کاربر متخلف hackpro@gmail.com', 'ip' => '185.120.44.11', 'device' => 'Chrome / Windows', 'timestamp' => $d],
            ];
            $dirty = true;
        }

        if (!isset($db['errors']) || !is_array($db['errors'])) {
            $d = JsonDatabase::nowStamp();
            $db['errors'] = [
                ['id' => 'err-' . time() . '-1', 'path' => '/api/online-rates', 'message' => 'Failed to fetch external currency rates - API Timeout', 'timestamp' => $d, 'status' => 'Resolved'],
                ['id' => 'err-' . time() . '-2', 'path' => '/api/tickets/T-9844/status', 'message' => 'Invalid ticket status transition requested: Open to Closed directly', 'timestamp' => $d, 'status' => 'Active'],
            ];
            $dirty = true;
        }

        if (!isset($db['payments']) || !is_array($db['payments'])) {
            $db['payments'] = [
                ['id' => 'INV-2045', 'user' => 'buyer@gmail.com', 'amount' => 240, 'status' => 'موفق', 'gateway' => 'ZarinPal', 'date' => '2026-07-19 04:32'],
                ['id' => 'INV-2046', 'user' => 'seller@gmail.com', 'amount' => 15, 'status' => 'موفق', 'gateway' => 'Wallet', 'date' => '2026-07-18 19:10'],
                ['id' => 'INV-2047', 'user' => 'test@gmail.com', 'amount' => 500, 'status' => 'در انتظار تایید', 'gateway' => 'کارت به کارت دستی', 'date' => '2026-07-19 06:15'],
            ];
            $dirty = true;
        }

        if (!isset($db['backups']) || !is_array($db['backups'])) {
            $db['backups'] = [
                ['id' => 'db-back-1', 'name' => 'db_backup_2026-07-18_auto.json', 'size' => '20 KB', 'date' => '2026-07-18 14:30'],
                ['id' => 'db-back-2', 'name' => 'db_backup_2026-07-15_manual.json', 'size' => '19 KB', 'date' => '2026-07-15 10:15'],
            ];
            $dirty = true;
        }

        if (!isset($db['apiEndpoints']) || !is_array($db['apiEndpoints'])) {
            $db['apiEndpoints'] = [
                ['path' => 'POST /api/auth/login', 'status' => 'Active', 'latency' => '45ms'],
                ['path' => 'POST /api/auth/register', 'status' => 'Active', 'latency' => '120ms'],
                ['path' => 'GET /api/rates', 'status' => 'Active', 'latency' => '80ms'],
                ['path' => 'POST /api/valuations/appraise', 'status' => 'Active', 'latency' => '410ms'],
            ];
            $dirty = true;
        }

        if (!isset($db['permissionMatrix']) || !is_array($db['permissionMatrix'])) {
            $db['permissionMatrix'] = [
                'Super Admin' => ['users', 'admins', 'rbac', 'chat', 'tickets', 'valuations', 'settings', 'sql', 'backup'],
                'Admin' => ['users', 'chat', 'tickets', 'valuations', 'settings'],
                'Support' => ['chat', 'tickets'],
                'Moderator' => ['users', 'valuations'],
                'Finance' => ['valuations', 'settings'],
            ];
            $dirty = true;
        }

        if (!isset($db['receivedSmsLogs']) || !is_array($db['receivedSmsLogs'])) {
            $db['receivedSmsLogs'] = [
                ['sender' => '3000772211', 'text' => 'سامانه ایران اکانت: کد تایید هویت دو مرحله‌ای شما ۹۸۴۱۲ می‌باشد.', 'date' => '04:32:15'],
            ];
            $dirty = true;
        }

        return $dirty;
    }
}
