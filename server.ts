import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { registerRealtime } from './server/realtime.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), 'database.json');

// Middleware for parsing large base64 screenshot uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Helper function to load/initialize database
function loadDatabase() {
  if (!fs.existsSync(DB_FILE)) {
    const initialDb = {
      users: [
        process.env.SUPER_ADMIN_EMAIL && process.env.SUPER_ADMIN_PASSWORD
          ? { email: process.env.SUPER_ADMIN_EMAIL, password: process.env.SUPER_ADMIN_PASSWORD, role: 'ADMIN' }
          : null,
      ].filter(Boolean),
      tickets: [
        {
          id: 'T-9842',
          userEmail: 'tahazamani64@gmail.com',
          game: 'Call of Duty: Mobile',
          status: 'Reviewed',
          createdAt: '2026-07-14 11:30',
          details: {
            level: 150,
            mythicSkins: 3,
            legendarySkins: 12,
            epicSkins: 84,
            battlePassCount: 14,
            hasDamascus: true
          },
          assessedValueUsd: 285,
          adminComment: 'این اکانت دارای اسکین‌های لجندری پرطرفدار و اسکین میتیک ارتقا یافته است. قیمت تعیین شده عادلانه است.',
          messages: [
            {
              id: 'm1',
              sender: 'user',
              text: 'سلام خسته نباشید. درخواست ارزیابی قیمت برای اکانت لول ۱۵۰ مکس دارم.',
              createdAt: '11:30'
            },
            {
              id: 'm2',
              sender: 'admin',
              text: 'سلام دوست عزیز. اطلاعات شما بررسی شد. قیمت نهایی ارزیابی شده ۲۸۵ دلار معادل ۱۷,۱۰۰,۰۰۰ تومان صادر گردید.',
              createdAt: '11:45'
            }
          ]
        },
        {
          id: 'T-9843',
          userEmail: 'clashpro@gmail.com',
          game: 'Clash of Clans',
          status: 'Reviewed',
          createdAt: '2026-07-15 01:10',
          details: {
            townHallLevel: 15,
            barbarianKingLevel: 85,
            archerQueenLevel: 85,
            grandWardenLevel: 60,
            royalChampionLevel: 30,
            wallLevelMaxed: 90,
            builderHallLevel: 9
          },
          assessedValueUsd: 320,
          adminComment: 'سطح تاون هال ۱۵ کاملاً مکس شده همراه با هیروهای لول بالا ارزش این اکانت را افزایش داده است.',
          messages: [
            {
              id: 'm3',
              sender: 'user',
              text: 'درود. لطفاً ارزش اکانت کلش تاون هال ۱۵ من را به همراه لول هیروها بررسی کنید.',
              createdAt: '01:10'
            }
          ]
        },
        {
          id: 'T-9844',
          userEmail: 'efootballer@gmail.com',
          game: 'eFootball',
          status: 'Pending_Review',
          createdAt: '2026-07-15 02:45',
          details: {
            teamStrength: 3120,
            epicPlayers: 7,
            legendPlayers: 15,
            gpPoints: 420000,
            coins: 850
          },
          screenshotUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop',
          messages: [
            {
              id: 'm4',
              sender: 'user',
              text: 'سلام. من اسکرین‌شات ترکیب تیمم رو ارسال کردم. لطفاً ارزیابی دستی کنید.',
              createdAt: '02:45'
            }
          ]
        }
      ],
      formulas: {
        codLevelMultiplier: 0.15,
        codMythicMultiplier: 55,
        codLegendaryMultiplier: 15,
        codEpicMultiplier: 1.2,
        codBpMultiplier: 4,
        codDamascusBonus: 45,
        cocThBasePrice_14: 180,
        cocThBasePrice_15: 240,
        cocThBasePrice_16: 310,
        cocHeroMultiplier: 0.8,
        cocWallMultiplier: 50
      },
      marketplace: [
        {
          id: 'ACC-101',
          title: 'اکانت کلش تاون‌هال ۱۶ مکس شده',
          titleEn: 'Clash of Clans Town Hall 16 Maxed',
          game: 'Clash of Clans',
          price: 320,
          owner: 'clashpro@gmail.com',
          details: { 'townHall': '16', 'heroes': '85/85/60/30', 'walls': 'مکس شده' },
          priceHistory: [
            { 'date': '2026-07-10', 'price': 360 },
            { 'date': '2026-07-12', 'price': 340 },
            { 'date': '2026-07-15', 'price': 320 }
          ]
        },
        {
          id: 'ACC-102',
          title: 'کالاف دیوتی لول ۱۵۰ میتیک دار',
          titleEn: 'Call of Duty Level 150 with Mythics',
          game: 'Call of Duty: Mobile',
          price: 280,
          owner: 'jasadra749@gmail.com',
          details: { 'level': '150', 'mythics': '3 پوسته میتیک', 'legends': '12 پوسته لجندری' },
          priceHistory: [
            { 'date': '2026-07-09', 'price': 310 },
            { 'date': '2026-07-11', 'price': 295 },
            { 'date': '2026-07-15', 'price': 280 }
          ]
        },
        {
          id: 'ACC-103',
          title: 'اکانت فوتبال سوپر تیم ۳۱۲۰',
          titleEn: 'eFootball Super Team Strength 3120',
          game: 'eFootball',
          price: 240,
          owner: 'efootballer@gmail.com',
          details: { 'strength': '3120', 'epics': '7 بازیکن اپیک', 'legends': '15 بازیکن لجند' },
          priceHistory: [
            { 'date': '2026-07-08', 'price': 270 },
            { 'date': '2026-07-11', 'price': 255 },
            { 'date': '2026-07-15', 'price': 240 }
          ]
        }
      ],
      deals: [
        {
          id: 'DEAL-501',
          buyerEmail: 'tahazamani64@gmail.com',
          sellerEmail: 'clashpro@gmail.com',
          title: 'اکانت کلش تاون‌هال ۱۶ مکس شده',
          game: 'Clash of Clans',
          price: 320,
          originalPrice: 320,
          status: 'Under_Review',
          timeline: [
            { 'status': 'Pending', 'date': '2026-07-15 03:00', 'title': 'ثبت اولیه معامله و نوبت واسطه‌گری', 'titleEn': 'Initial trade booking and escrow session registered' },
            { 'status': 'Under_Review', 'date': '2026-07-15 04:00', 'title': 'در حال بررسی مدارک و مشخصات توسط ادمین واسط', 'titleEn': 'Under admin verification and inspection' }
          ],
          offers: [
            { 'id': 'of-1', 'userEmail': 'tahazamani64@gmail.com', 'amount': 300, 'status': 'Pending', 'date': '2026-07-15 03:15' }
          ],
          chat: [
            { 'id': 'ch-1', 'sender': 'buyer', 'text': 'سلام وقت بخیر، قیمت تخفیف داره؟', 'createdAt': '03:10' },
            { 'id': 'ch-2', 'sender': 'seller', 'text': 'سلام، قیمت منصفانست ولی پیشنهاد قیمت ثبت کن بررسی کنم.', 'createdAt': '03:12' }
          ]
        }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8');
    return initialDb;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function saveDatabase(db: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

// ==================== AUTH API ====================
import crypto from 'crypto';

// Password hashing and verification helpers
function verifyPassword(plain: string, hashOrPlain: string): boolean {
  if (hashOrPlain === plain) return true; // Plaintext legacy fallback
  const hashed = crypto.createHash('sha256').update(plain).digest('hex');
  return hashOrPlain === hashed;
}

// Normalize database users with default properties
function normalizeDatabase(db: any) {
  let dirty = false;
  if (!db.users) {
    db.users = [];
    dirty = true;
  }
  db.users.forEach((u: any) => {
    if (u.walletBalance === undefined) { u.walletBalance = 0; dirty = true; }
    if (u.isBanned === undefined) { u.isBanned = false; dirty = true; }
    if (u.status === undefined) { u.status = u.isBanned ? 'Banned' : 'Active'; dirty = true; }
    if (u.isVerifiedEmail === undefined) { u.isVerifiedEmail = u.role === 'ADMIN'; dirty = true; }
    if (u.isVerifiedMobile === undefined) { u.isVerifiedMobile = u.role === 'ADMIN'; dirty = true; }
    if (u.username === undefined) { u.username = u.email.split('@')[0]; dirty = true; }
    if (u.mobile === undefined) { u.mobile = ''; dirty = true; }
    if (!u.orders) { u.orders = []; dirty = true; }
    if (!u.notifications) { u.notifications = []; dirty = true; }
    if (u.avatar === undefined) { u.avatar = ''; dirty = true; }
    
    // Kyc verification state
    if (u.kycStatus === undefined) { u.kycStatus = u.role === 'ADMIN' ? 'Verified' : 'Not_Started'; dirty = true; }
    if (!u.kycDetails) {
      u.kycDetails = { nationalId: '', fullName: '', phone: '', documentUrl: '' };
      dirty = true;
    }
    if (u.notes === undefined) { u.notes = ''; dirty = true; }
    
    // Wishlist, 2FA & Security metrics
    if (!u.wishlist) { u.wishlist = []; dirty = true; }
    if (u.is2FAEnabled === undefined) { u.is2FAEnabled = false; dirty = true; }
    if (!u.securityLogs) {
      u.securityLogs = [
        { id: `log-${Math.random()}`, ip: '185.120.44.11', device: 'Chrome / Windows 11 PC', date: '2026-07-15 05:22', timestamp: '2026-07-15 05:22', action: 'ورود موفق به سیستم', status: 'موفق' },
        { id: `log-${Math.random()}`, ip: '5.218.190.230', device: 'Safari / iPhone 15 Pro', date: '2026-07-14 18:41', timestamp: '2026-07-14 18:41', action: 'ورود موفق به سیستم', status: 'موفق' }
      ];
      dirty = true;
    }
    
    if (!u.connectedDevices) {
      u.connectedDevices = [
        { id: `dev-${Math.random()}`, os: 'Windows 11', browser: 'Chrome', lastIp: '185.120.44.11', lastActive: '2026-07-15 05:22' },
        { id: `dev-${Math.random()}`, os: 'iOS 17', browser: 'Safari', lastIp: '5.218.190.230', lastActive: '2026-07-14 18:41' }
      ];
      dirty = true;
    }
    if (u.lastActivity === undefined) { u.lastActivity = '2026-07-15 05:22'; dirty = true; }
    if (u.isOnline === undefined) { u.isOnline = u.role === 'ADMIN' || Math.random() > 0.5; dirty = true; }
    
    // User Trust Profile & Badges
    if (u.trustScore === undefined) { u.trustScore = u.role === 'ADMIN' ? 100 : Math.floor(Math.random() * 11) + 90; dirty = true; } // 90 to 100
    if (u.completedTrades === undefined) { u.completedTrades = u.role === 'ADMIN' ? 45 : Math.floor(Math.random() * 15) + 3; dirty = true; }
    if (u.responseTime === undefined) { u.responseTime = '۱۵ دقیقه'; dirty = true; }
    if (u.userLevel === undefined) {
      const trades = u.completedTrades;
      u.userLevel = trades >= 15 ? 'الماس (Diamond)' : trades >= 10 ? 'طلایی (Gold)' : trades >= 5 ? 'نقره‌ای (Silver)' : 'برنزی (Bronze)';
      dirty = true;
    }
    if (!u.badges) {
      u.badges = u.role === 'ADMIN' 
        ? ['کارشناس ارشد واسطه‌گری', 'پشتیبانی برگزیده', 'حساب رسمی ادمین'] 
        : ['فروشنده تایید شده', 'معامله‌گر سریع', 'کاربر تایید هویت شده'];
      dirty = true;
    }
  });
  
  if (!db.marketplace) {
    db.marketplace = [];
    dirty = true;
  }
  if (!db.deals) {
    db.deals = [];
    dirty = true;
  }
  if (!db.chatMessages) {
    db.chatMessages = [
      { id: 'msg-1', sender: 'jasadra749@gmail.com', receiver: 'tahazamani64@gmail.com', text: 'سلام دوست عزیز. چه کمکی از دست من برمیاد؟', timestamp: '2026-07-15 06:10', read: true, fileUrl: null },
      { id: 'msg-2', sender: 'tahazamani64@gmail.com', receiver: 'jasadra749@gmail.com', text: 'سلام. تیکت لول ۱۵۰ من کی بررسی نهایی میشه؟', timestamp: '2026-07-15 06:15', read: true, fileUrl: null }
    ];
    dirty = true;
  }
  if (!db.games) {
    db.games = [
      { id: 'g-coc', name: 'Clash of Clans', nameFa: 'کلش آو کلنز', logo: '', category: 'Strategy', platforms: ['Android', 'iOS'], features: ['Town Hall', 'Heroes Level', 'Walls Level'] },
      { id: 'g-cod', name: 'Call of Duty: Mobile', nameFa: 'کالاف دیوتی موبایل', logo: '', category: 'Shooter', platforms: ['Android', 'iOS'], features: ['Level', 'Mythic Skins', 'Legendary Skins'] },
      { id: 'g-efootball', name: 'eFootball', nameFa: 'ای فوتبال', logo: '', category: 'Sports', platforms: ['Android', 'iOS', 'PC', 'Console'], features: ['Team Strength', 'Epic Players', 'Legend Players'] }
    ];
    dirty = true;
  }
  if (!db.siteSettings) {
    db.siteSettings = {
      siteName: "ایران اکانت",
      logo: "",
      homeText: "پلتفرم تخصصی واسطه‌گری امن و خرید و فروش اکانت‌های کلش آو کلنز، کالاف دیوتی موبایل و ای‌فوتبال",
      terms: "کلیه کاربران موظف به تایید هویت دو مرحله‌ای جهت انجام معاملات می‌باشند.",
      aboutUs: "ایران اکانت قدیمی‌ترین مرجع واسطه‌گری امن اکانت‌های بازی در کشور با مجوز رسمی.",
      contactUs: "تلفن پشتیبانی: ۰۲۱-۱۲۳۴۵۶۷۸ | ایمیل: support@iranaccount.ir",
      commission: 1.5,
      banners: ["بنر ویژه معامله ایمن اکانت‌ها", "جشنواره بهاره واسطه‌گری با کارمزد صفر"],
      faq: [
        { "q": "چگونه می‌توانم معامله واسط ایجاد کنم؟", "a": "به سادگی دکمه ایجاد معامله جدید را بزنید و ایمیل خریدار یا فروشنده را وارد کنید." },
        { "q": "مدت زمان آزادسازی وجه چقدر است", "a": "پس از تحویل مشخصات اکانت و تایید خریدار، وجه در کمتر از ۱ ساعت تسویه می‌گردد." }
      ],
      socials: { "telegram": "https://t.me/iranaccount", "instagram": "https://instagram.com/iranaccount" },
      walletSettings: { "minDeposit": 10000, "maxWithdraw": 50000000 },
      smsSettings: { "enabled": true, "provider": "SmsIrMock" },
      emailSettings: { "enabled": true, "smtpHost": "smtp.iranaccount.ir" },
      paymentSettings: { "gateway": "ZarinPalMock", "merchantId": "1234-5678-9012" },
      isUnderMaintenance: false
    };
    dirty = true;
  }

  // Ensure isUnderMaintenance is defined
  if (db.siteSettings && db.siteSettings.isUnderMaintenance === undefined) {
    db.siteSettings.isUnderMaintenance = false;
    dirty = true;
  }

  // Initialize Logs
  if (!db.logs) {
    const defaultDate = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
    db.logs = [
      { id: `log-${Date.now()}-1`, email: 'jasadra749@gmail.com', action: 'Admin Login', details: 'ورود موفقیت‌آمیز به پنل ادمین', ip: '185.120.44.11', device: 'Chrome / Windows', timestamp: defaultDate() },
      { id: `log-${Date.now()}-2`, email: 'tahazamani64@gmail.com', action: 'User Login', details: 'ورود به حساب کاربری', ip: '5.218.190.230', device: 'Safari / iPhone', timestamp: defaultDate() },
      { id: `log-${Date.now()}-3`, email: 'tahazamani64@gmail.com', action: 'Ticket Created', details: 'ثبت درخواست تخمین قیمت برای بازی Call of Duty', ip: '5.218.190.230', device: 'Safari / iPhone', timestamp: defaultDate() },
      { id: `log-${Date.now()}-4`, email: 'jasadra749@gmail.com', action: 'Admin Ban User', details: 'مسدودسازی موقت کاربر متخلف hackpro@gmail.com', ip: '185.120.44.11', device: 'Chrome / Windows', timestamp: defaultDate() }
    ];
    dirty = true;
  }

  // Initialize Errors
  if (!db.errors) {
    const defaultDate = () => new Date().toISOString().slice(0, 16).replace('T', ' ');
    db.errors = [
      { id: `err-${Date.now()}-1`, path: '/api/online-rates', message: 'Failed to fetch external currency rates - API Timeout', timestamp: defaultDate(), status: 'Resolved' },
      { id: `err-${Date.now()}-2`, path: '/api/tickets/T-9844/status', message: 'Invalid ticket status transition requested: Open to Closed directly', timestamp: defaultDate(), status: 'Active' }
    ];
    dirty = true;
  }

  // Initialize Payments
  if (!db.payments) {
    db.payments = [
      { id: 'INV-2045', user: 'buyer@gmail.com', amount: 240, status: 'موفق', gateway: 'ZarinPal', date: '2026-07-19 04:32' },
      { id: 'INV-2046', user: 'seller@gmail.com', amount: 15, status: 'موفق', gateway: 'Wallet', date: '2026-07-18 19:10' },
      { id: 'INV-2047', user: 'test@gmail.com', amount: 500, status: 'در انتظار تایید', gateway: 'کارت به کارت دستی', date: '2026-07-19 06:15' }
    ];
    dirty = true;
  }

  // Initialize Backups list
  if (!db.backups) {
    db.backups = [
      { id: 'db-back-1', name: 'db_backup_2026-07-18_auto.json', size: '20 KB', date: '2026-07-18 14:30' },
      { id: 'db-back-2', name: 'db_backup_2026-07-15_manual.json', size: '19 KB', date: '2026-07-15 10:15' }
    ];
    dirty = true;
  }

  // Initialize API Endpoints list for Gateway
  if (!db.apiEndpoints) {
    db.apiEndpoints = [
      { path: 'POST /api/auth/login', status: 'Active', latency: '45ms' },
      { path: 'POST /api/auth/register', status: 'Active', latency: '120ms' },
      { path: 'GET /api/rates', status: 'Active', latency: '80ms' },
      { path: 'POST /api/valuations/appraise', status: 'Active', latency: '410ms' }
    ];
    dirty = true;
  }

  // Initialize Permission Matrix
  if (!db.permissionMatrix) {
    db.permissionMatrix = {
      'Super Admin': ['users', 'admins', 'rbac', 'chat', 'tickets', 'valuations', 'settings', 'sql', 'backup'],
      'Admin': ['users', 'chat', 'tickets', 'valuations', 'settings'],
      'Support': ['chat', 'tickets'],
      'Moderator': ['users', 'valuations'],
      'Finance': ['valuations', 'settings']
    };
    dirty = true;
  }

  // Initialize SMS Outbox logs
  if (!db.receivedSmsLogs) {
    db.receivedSmsLogs = [
      { sender: '3000772211', text: 'سامانه ایران اکانت: کد تایید هویت دو مرحله‌ای شما ۹۸۴۱۲ می‌باشد.', date: '04:32:15' }
    ];
    dirty = true;
  }

  if (dirty) {
    saveDatabase(db);
  }
}

// Login endpoint
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'ایمیل و رمز عبور الزامی است.' });
  }

  const db = loadDatabase();
  normalizeDatabase(db);
  const emailClean = email.trim().toLowerCase();
  
  // Find by email or username
  const user = db.users.find((u: any) => 
    u.email.toLowerCase() === emailClean || 
    (u.username && u.username.toLowerCase() === emailClean) ||
    (u.mobile && u.mobile === emailClean)
  );

  if (!user) {
    return res.status(401).json({ error: 'کاربری با این مشخصات یافت نشد. لطفا ابتدا ثبت‌نام کنید.' });
  }

  if (user.isBanned) {
    return res.status(403).json({ error: 'حساب کاربری شما به دلیل تخلف مسدود شده است.' });
  }

  if (!verifyPassword(password, user.password)) {
    return res.status(401).json({ error: 'رمز عبور وارد شده نادرست است.' });
  }

  res.json({ email: user.email, role: user.role, username: user.username });
});

// Register endpoint
app.post('/api/auth/register', (req, res) => {
  const { email, password, username, mobile } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'ایمیل و رمز عبور الزامی است.' });
  }

  const db = loadDatabase();
  normalizeDatabase(db);
  const emailLower = email.trim().toLowerCase();
  const exists = db.users.some((u: any) => u.email.toLowerCase() === emailLower);

  if (exists) {
    return res.status(400).json({ error: 'این ایمیل قبلاً ثبت نام شده است.' });
  }

  if (username) {
    const usernameExists = db.users.some((u: any) => u.username && u.username.toLowerCase() === username.trim().toLowerCase());
    if (usernameExists) {
      return res.status(400).json({ error: 'این نام کاربری قبلا انتخاب شده است.' });
    }
  }

  const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
  const role = emailLower === 'jasadra749@gmail.com' ? 'ADMIN' : 'USER';

  const newUser = {
    email: emailLower,
    password: hashedPassword,
    role,
    username: username ? username.trim() : emailLower.split('@')[0],
    mobile: mobile ? mobile.trim() : '',
    walletBalance: 0,
    isVerifiedEmail: role === 'ADMIN',
    isVerifiedMobile: false,
    isBanned: false,
    orders: [],
    notifications: [
      {
        id: `n-${Date.now()}`,
        text: 'حساب کاربری شما با موفقیت ایجاد گردید. خوش آمدید!',
        type: 'success',
        read: false,
        date: new Date().toISOString().slice(0, 16).replace('T', ' ')
      }
    ],
    avatar: ''
  };

  db.users.push(newUser);
  saveDatabase(db);

  res.json({ email: newUser.email, role: newUser.role, username: newUser.username });
});

// Get all users (Admin only representation)
app.get('/api/auth/users', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  const usersSafe = db.users.map((u: any) => ({ 
    email: u.email, 
    role: u.role,
    username: u.username || '',
    mobile: u.mobile || '',
    walletBalance: u.walletBalance || 0,
    isBanned: u.isBanned || false,
    isVerifiedEmail: u.isVerifiedEmail || false,
    isVerifiedMobile: u.isVerifiedMobile || false
  }));
  res.json(usersSafe);
});

// ==================== USER PROFILE ENDPOINTS ====================

// GET profile
app.get('/api/users/:email/profile', (req, res) => {
  const { email } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (!user) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  const { password, ...safeUser } = user;
  res.json(safeUser);
});

// Update profile details
app.post('/api/users/:email/profile/update', (req, res) => {
  const { email } = req.params;
  const { username, mobile, avatar } = req.body;

  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  if (username) {
    const exists = db.users.some((u: any, idx: number) => 
      idx !== userIndex && u.username && u.username.toLowerCase() === username.trim().toLowerCase()
    );
    if (exists) {
      return res.status(400).json({ error: 'این نام کاربری قبلا توسط کاربر دیگری انتخاب شده است.' });
    }
    db.users[userIndex].username = username.trim();
  }

  if (mobile !== undefined) {
    db.users[userIndex].mobile = mobile.trim();
  }

  if (avatar !== undefined) {
    db.users[userIndex].avatar = avatar;
  }

  saveDatabase(db);
  const { password, ...safeUser } = db.users[userIndex];
  res.json({ success: true, user: safeUser });
});

// Toggle 2FA security state
app.post('/api/users/:email/profile/2fa', (req, res) => {
  const { email } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  const isEnabled = !db.users[userIndex].is2FAEnabled;
  db.users[userIndex].is2FAEnabled = isEnabled;

  const logAction = isEnabled ? 'تغییر تنظیمات: فعال‌سازی رمز دومرحله‌ای' : 'تغییر تنظیمات: غیرفعال‌سازی رمز دومرحله‌ای';

  db.users[userIndex].securityLogs.unshift({
    id: `log-${Math.random()}`,
    ip: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Mozilla Client',
    timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    action: logAction,
    status: 'موفق'
  });

  db.users[userIndex].notifications.unshift({
    id: `nt-${Date.now()}`,
    text: isEnabled ? 'امنیت دومرحله‌ای حساب کاربری شما با موفقیت فعال شد.' : 'امنیت دومرحله‌ای حساب غیرفعال گردید. توجه داشته باشید که این اقدام امنیت اکانت را کاهش می‌دهد.',
    type: isEnabled ? 'success' : 'warn',
    read: false,
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  });

  saveDatabase(db);
  res.json({ is2FAEnabled: isEnabled, securityLogs: db.users[userIndex].securityLogs });
});

// Live USD to Toman Exchange Rate API (Dynamic street/market price estimation)
app.get('/api/rates', async (req, res) => {
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    if (response.ok) {
      const data = await response.json();
      const officialIrr = data.rates?.IRR || 42000;
      const calculatedTomanRate = Math.round((officialIrr / 10) * 16.2);
      const finalRate = Math.min(Math.max(calculatedTomanRate, 62000), 73000);
      return res.json({ usdToTomanRate: finalRate, source: 'exchangerate-api (normalized)' });
    }
  } catch (err) {
    console.error('Error fetching exchange rate, falling back to cached street rate:', err);
  }
  res.json({ usdToTomanRate: 68500, source: 'internal_market_index_fallback' });
});

// Change password
app.post('/api/users/:email/profile/change-password', (req, res) => {
  const { email } = req.params;
  const { currentPassword, newPassword } = req.body;

  const db = loadDatabase();
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  const user = db.users[userIndex];
  if (!verifyPassword(currentPassword, user.password)) {
    return res.status(400).json({ error: 'رمز عبور فعلی نادرست است.' });
  }

  db.users[userIndex].password = crypto.createHash('sha256').update(newPassword).digest('hex');
  saveDatabase(db);

  res.json({ success: true, message: 'رمز عبور با موفقیت تغییر یافت.' });
});

// Wallet deposit simulator
app.post('/api/users/:email/wallet/deposit', (req, res) => {
  const { email } = req.params;
  const { amount } = req.body;
  if (!amount || Number(amount) <= 0) {
    return res.status(400).json({ error: 'مبلغ شارژ باید بزرگتر از صفر باشد.' });
  }

  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  const cleanAmount = Number(amount);
  db.users[userIndex].walletBalance = (db.users[userIndex].walletBalance || 0) + cleanAmount;

  const transaction = {
    id: `TX-${Math.floor(Math.random() * 90000 + 10000)}`,
    type: 'شارژ آنلاین کیف پول',
    amount: cleanAmount,
    status: 'موفق',
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  };

  db.users[userIndex].orders.unshift(transaction);
  db.users[userIndex].notifications.unshift({
    id: `nt-${Date.now()}`,
    text: `کیف پول شما با موفقیت به مبلغ ${cleanAmount.toLocaleString()} تومان شارژ گردید.`,
    type: 'success',
    read: false,
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  });

  saveDatabase(db);
  const { password, ...safeUser } = db.users[userIndex];
  res.json({ success: true, user: safeUser });
});

// Wallet withdraw simulator
app.post('/api/users/:email/wallet/withdraw', (req, res) => {
  const { email } = req.params;
  const { amount, cardNumber } = req.body;

  if (!amount || Number(amount) <= 0 || !cardNumber) {
    return res.status(400).json({ error: 'شماره کارت و مبلغ الزامی است.' });
  }

  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  const cleanAmount = Number(amount);
  const currentBalance = db.users[userIndex].walletBalance || 0;

  if (currentBalance < cleanAmount) {
    return res.status(400).json({ error: 'موجودی کیف پول شما کافی نیست.' });
  }

  db.users[userIndex].walletBalance = currentBalance - cleanAmount;

  const transaction = {
    id: `TX-${Math.floor(Math.random() * 90000 + 10000)}`,
    type: 'برداشت از کیف پول',
    amount: cleanAmount,
    cardNumber,
    status: 'در حال بررسی',
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  };

  db.users[userIndex].orders.unshift(transaction);
  db.users[userIndex].notifications.unshift({
    id: `nt-${Date.now()}`,
    text: `درخواست برداشت وجه به مبلغ ${cleanAmount.toLocaleString()} تومان ثبت شد و در صف تسویه ادمین قرار گرفت.`,
    type: 'info',
    read: false,
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  });

  saveDatabase(db);
  const { password, ...safeUser } = db.users[userIndex];
  res.json({ success: true, user: safeUser });
});

// Read notifications
app.post('/api/users/:email/notifications/read', (req, res) => {
  const { email } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  db.users[userIndex].notifications.forEach((n: any) => {
    n.read = true;
  });

  saveDatabase(db);
  res.json({ success: true, notifications: db.users[userIndex].notifications });
});

// Place buying/selling order
app.post('/api/users/:email/orders/create', (req, res) => {
  const { email } = req.params;
  const { type, title, amount } = req.body;

  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  const cleanAmount = Number(amount) || 0;
  const newOrder = {
    id: `ORD-${Math.floor(Math.random() * 90000 + 10000)}`,
    type: type || 'خرید اکانت',
    title: title || 'سفارش عمومی',
    amount: cleanAmount,
    status: 'در حال بررسی',
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  };

  db.users[userIndex].orders.unshift(newOrder);
  db.users[userIndex].notifications.unshift({
    id: `nt-${Date.now()}`,
    text: `سفارش جدید شما برای "${newOrder.title}" با موفقیت ثبت شد.`,
    type: 'info',
    read: false,
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  });

  saveDatabase(db);
  const { password, ...safeUser } = db.users[userIndex];
  res.json({ success: true, user: safeUser });
});

// Request verification OTP (simulates email/phone verification code)
app.post('/api/auth/request-otp', (req, res) => {
  const { email, type } = req.body;
  if (!email) return res.status(400).json({ error: 'ایمیل الزامی است.' });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const db = loadDatabase();
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex !== -1) {
    db.users[userIndex].tempOtp = otp;
    saveDatabase(db);
  }

  // Log in the system logs for copy-pasting
  console.log(`\n====================================================`);
  console.log(`[SECURITY OTP DISPATCH]`);
  console.log(`Recipient: ${email}`);
  console.log(`Verification Type: ${type || 'Email & Mobile Verify'}`);
  console.log(`One-Time Code (OTP): ${otp}`);
  console.log(`Status: DISPATCHED SUCCESSFULLY`);
  console.log(`====================================================\n`);

  res.json({ success: true, message: 'کد تایید ۶ رقمی به آدرس شما صادر شد. لاگ‌های امنیتی ادمین را چک کنید.' });
});

// Verify verification OTP
app.post('/api/auth/verify-otp', (req, res) => {
  const { email, otp, action } = req.body;
  if (!email || !otp) return res.status(400).json({ error: 'ایمیل و کد تایید الزامی است.' });

  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  const user = db.users[userIndex];
  if (user.tempOtp !== otp) {
    return res.status(400).json({ error: 'کد تایید وارد شده نادرست یا منقضی شده است.' });
  }

  db.users[userIndex].tempOtp = '';

  if (action === 'verify-email') {
    db.users[userIndex].isVerifiedEmail = true;
    db.users[userIndex].notifications.unshift({
      id: `nt-${Date.now()}`,
      text: 'آدرس ایمیل شما با موفقیت تایید هویت گردید.',
      type: 'success',
      read: false,
      date: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
  } else if (action === 'verify-mobile') {
    db.users[userIndex].isVerifiedMobile = true;
    db.users[userIndex].notifications.unshift({
      id: `nt-${Date.now()}`,
      text: 'شماره تلفن همراه شما با موفقیت تایید هویت گردید.',
      type: 'success',
      read: false,
      date: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
  } else if (action === 'reset-password') {
    db.users[userIndex].canResetPassword = true;
  }

  saveDatabase(db);
  const { password, ...safeUser } = db.users[userIndex];
  res.json({ success: true, user: safeUser });
});

// Reset password via OTP validation confirmation
app.post('/api/auth/reset-password', (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword) return res.status(400).json({ error: 'ایمیل و رمز عبور جدید الزامی است.' });

  const db = loadDatabase();
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) return res.status(404).json({ error: 'کاربر یافت نشد.' });

  const user = db.users[userIndex];
  if (!user.canResetPassword) {
    return res.status(400).json({ error: 'ابتدا باید کد پیامکی/ایمیلی تایید هویت را احراز کنید.' });
  }

  db.users[userIndex].canResetPassword = false;
  db.users[userIndex].password = crypto.createHash('sha256').update(newPassword).digest('hex');
  
  db.users[userIndex].notifications.unshift({
    id: `nt-${Date.now()}`,
    text: 'رمز عبور حساب کاربری شما با موفقیت بازنشانی شد.',
    type: 'success',
    read: false,
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  });

  saveDatabase(db);
  res.json({ success: true, message: 'رمز عبور حساب شما با موفقیت تعویض شد.' });
});

// ==================== ADMIN EXCLUSIVE CRUD ====================

// GET Site Settings
app.get('/api/admin/settings', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.siteSettings);
});

// UPDATE Site Settings
app.post('/api/admin/settings/update', (req, res) => {
  const settings = req.body;
  if (!settings) return res.status(400).json({ error: 'تنظیمات نامعتبر است.' });

  const db = loadDatabase();
  db.siteSettings = { ...db.siteSettings, ...settings };
  saveDatabase(db);
  res.json({ success: true, settings: db.siteSettings });
});

// GET Games
app.get('/api/admin/games', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.games);
});

// CREATE Game
app.post('/api/admin/games/create', (req, res) => {
  const { name, nameFa, logo, category, platforms, features } = req.body;
  if (!name || !nameFa) return res.status(400).json({ error: 'نام بازی الزامی است.' });

  const db = loadDatabase();
  normalizeDatabase(db);

  const newGame = {
    id: `g-${Date.now()}`,
    name,
    nameFa,
    logo: logo || '',
    category: category || 'Action',
    platforms: platforms || ['Android', 'iOS'],
    features: features || []
  };

  db.games.push(newGame);
  saveDatabase(db);
  res.json({ success: true, game: newGame });
});

// UPDATE Game
app.post('/api/admin/games/:id/update', (req, res) => {
  const { id } = req.params;
  const { name, nameFa, logo, category, platforms, features } = req.body;

  const db = loadDatabase();
  normalizeDatabase(db);

  const idx = db.games.findIndex((g: any) => g.id === id);
  if (idx === -1) return res.status(404).json({ error: 'بازی یافت نشد.' });

  if (name !== undefined) db.games[idx].name = name;
  if (nameFa !== undefined) db.games[idx].nameFa = nameFa;
  if (logo !== undefined) db.games[idx].logo = logo;
  if (category !== undefined) db.games[idx].category = category;
  if (platforms !== undefined) db.games[idx].platforms = platforms;
  if (features !== undefined) db.games[idx].features = features;

  saveDatabase(db);
  res.json({ success: true, game: db.games[idx] });
});

// DELETE Game
app.post('/api/admin/games/:id/delete', (req, res) => {
  const { id } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);

  const idx = db.games.findIndex((g: any) => g.id === id);
  if (idx === -1) return res.status(404).json({ error: 'بازی یافت نشد.' });

  db.games.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// GET Managers List
app.get('/api/admin/managers', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  const managers = db.users.filter((u: any) => u.role && u.role !== 'USER');
  res.json(managers.map((m: any) => ({
    email: m.email,
    username: m.username,
    mobile: m.mobile,
    role: m.role,
    status: m.status || 'Active'
  })));
});

// CREATE Manager
app.post('/api/admin/managers/create', (req, res) => {
  const { email, password, username, mobile, role } = req.body;
  if (!email || !password || !role) return res.status(400).json({ error: 'اطلاعات کامل الزامی است.' });

  const db = loadDatabase();
  normalizeDatabase(db);

  const emailLower = email.trim().toLowerCase();
  if (db.users.some((u: any) => u.email.toLowerCase() === emailLower)) {
    return res.status(400).json({ error: 'این ایمیل قبلاً ثبت شده است.' });
  }

  const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
  const newManager = {
    email: emailLower,
    password: hashedPassword,
    role, // Super_Admin, Support, Moderator, etc.
    username: username || emailLower.split('@')[0],
    mobile: mobile || '',
    walletBalance: 0,
    status: 'Active',
    isBanned: false,
    kycStatus: 'Verified',
    notifications: []
  };

  db.users.push(newManager);
  saveDatabase(db);
  res.json({ success: true, manager: newManager });
});

// UPDATE Manager
app.post('/api/admin/managers/:email/update', (req, res) => {
  const { email } = req.params;
  const { username, mobile, role, status } = req.body;

  const db = loadDatabase();
  normalizeDatabase(db);

  const idx = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (idx === -1) return res.status(404).json({ error: 'مدیر یافت نشد.' });

  if (username !== undefined) db.users[idx].username = username;
  if (mobile !== undefined) db.users[idx].mobile = mobile;
  if (role !== undefined) db.users[idx].role = role;
  if (status !== undefined) {
    db.users[idx].status = status;
    db.users[idx].isBanned = status === 'Banned';
  }

  saveDatabase(db);
  res.json({ success: true, manager: db.users[idx] });
});

// DELETE Manager
app.post('/api/admin/managers/:email/delete', (req, res) => {
  const { email } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);

  const idx = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (idx === -1) return res.status(404).json({ error: 'مدیر یافت نشد.' });

  db.users.splice(idx, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Admin chat messages (Real Chat)
app.get('/api/admin/chat/conversations', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  const conversations = db.users.map((u: any) => ({
    email: u.email,
    username: u.username,
    isOnline: u.isOnline || false,
    avatar: u.avatar || '',
    mobile: u.mobile || '',
    kycStatus: u.kycStatus || 'Not_Started'
  }));
  res.json(conversations);
});

app.get('/api/admin/chat/messages', (req, res) => {
  const { sender, receiver, email } = req.query;
  const db = loadDatabase();
  normalizeDatabase(db);

  if (email) {
    const emailStr = String(email).trim().toLowerCase();
    const adminEmail = 'jasadra749@gmail.com';
    const filtered = db.chatMessages.filter((m: any) => 
      (m.sender.toLowerCase() === emailStr && m.receiver.toLowerCase() === adminEmail) ||
      (m.sender.toLowerCase() === adminEmail && m.receiver.toLowerCase() === emailStr) ||
      (m.userEmail && m.userEmail.toLowerCase() === emailStr) ||
      (m.email && m.email.toLowerCase() === emailStr)
    );
    return res.json(filtered);
  }

  if (!sender || !receiver) {
    return res.status(400).json({ error: 'فرستنده و گیرنده یا ایمیل کاربر الزامی است.' });
  }

  const filtered = db.chatMessages.filter((m: any) => 
    (m.sender.toLowerCase() === String(sender).toLowerCase() && m.receiver.toLowerCase() === String(receiver).toLowerCase()) ||
    (m.sender.toLowerCase() === String(receiver).toLowerCase() && m.receiver.toLowerCase() === String(sender).toLowerCase())
  );

  res.json(filtered);
});

app.post('/api/admin/chat/send', (req, res) => {
  let { sender, receiver, text, fileUrl, userEmail } = req.body;
  const adminEmail = 'jasadra749@gmail.com';

  let resolvedSender = sender;
  let resolvedReceiver = receiver;

  if (sender === 'admin') {
    resolvedSender = adminEmail;
    resolvedReceiver = receiver || userEmail;
  } else if (sender === 'user') {
    resolvedSender = userEmail;
    resolvedReceiver = adminEmail;
  } else {
    if (!resolvedReceiver && userEmail) {
      resolvedReceiver = userEmail;
    }
  }

  if (!resolvedSender || !resolvedReceiver) {
    return res.status(400).json({ error: 'اطلاعات فرستنده و گیرنده نامعتبر است.' });
  }

  const db = loadDatabase();
  normalizeDatabase(db);

  const timestampStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const createdAtStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const newMsg = {
    id: `msg-${Date.now()}-${Math.random()}`,
    sender: resolvedSender.trim().toLowerCase(),
    receiver: resolvedReceiver.trim().toLowerCase(),
    text: text || '',
    fileUrl: fileUrl || null,
    userEmail: (resolvedSender.toLowerCase() === adminEmail ? resolvedReceiver : resolvedSender).toLowerCase(),
    timestamp: timestampStr,
    createdAt: createdAtStr,
    read: false
  };

  db.chatMessages.push(newMsg);
  saveDatabase(db);
  res.json({ success: true, message: newMsg });
});

app.post('/api/admin/chat/delete/:id', (req, res) => {
  const { id } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);

  const idx = db.chatMessages.findIndex((m: any) => m.id === id);
  if (idx !== -1) {
    db.chatMessages.splice(idx, 1);
    saveDatabase(db);
    return res.json({ success: true });
  }
  res.status(404).json({ error: 'پیام یافت نشد.' });
});

app.post('/api/admin/chat/edit/:id', (req, res) => {
  const { id } = req.params;
  const { text } = req.body;
  const db = loadDatabase();
  normalizeDatabase(db);

  const idx = db.chatMessages.findIndex((m: any) => m.id === id);
  if (idx !== -1) {
    db.chatMessages[idx].text = text;
    saveDatabase(db);
    return res.json({ success: true, message: db.chatMessages[idx] });
  }
  res.status(404).json({ error: 'پیام یافت نشد.' });
});

app.post('/api/admin/chat/mark-read', (req, res) => {
  const { sender, receiver } = req.body;
  const db = loadDatabase();
  normalizeDatabase(db);

  db.chatMessages.forEach((m: any) => {
    if (m.sender.toLowerCase() === String(sender).toLowerCase() && m.receiver.toLowerCase() === String(receiver).toLowerCase()) {
      m.read = true;
    }
  });

  saveDatabase(db);
  res.json({ success: true });
});

const BLUPAY_POS_URL = 'https://blupay.me/pos/20b3dc52-abe9-4f73-9371-bd22d568f412';

app.get('/api/users/:email/payments', (req, res) => {
  const email = String(req.params.email || '').trim().toLowerCase();
  const db = loadDatabase();
  normalizeDatabase(db);
  const payments = (db.cryptoPayments || []).filter((p: any) => p.userEmail === email);
  res.json(payments);
});

app.post('/api/users/:email/payments', (req, res) => {
  const email = String(req.params.email || '').trim().toLowerCase();
  const amount = Number(req.body?.amount);
  const description = String(req.body?.description || '').replace(/<[^>]*>/g, '').trim().slice(0, 500);
  const db = loadDatabase();
  normalizeDatabase(db);
  const user = db.users.find((u: any) => String(u.email).toLowerCase() === email);
  if (!user) return res.status(404).json({ error: 'کاربر پیدا نشد.' });
  if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: 'مبلغ دلاری معتبر نیست.' });
  if (!description) return res.status(400).json({ error: 'توضیحات پرداخت لازم است.' });
  if (!db.cryptoPayments) db.cryptoPayments = [];
  const payment = {
    id: `pay-${Date.now()}`,
    userEmail: email,
    amount,
    currency: 'USD',
    description,
    payUrl: BLUPAY_POS_URL,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  db.cryptoPayments.unshift(payment);
  saveDatabase(db);
  res.json({ success: true, payment });
});

// Admin User Actions API
app.post('/api/admin/users/:email/action', (req, res) => {
  const { email } = req.params;
  const { action, payload } = req.body;

  const db = loadDatabase();
  normalizeDatabase(db);

  const userIdx = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (userIdx === -1) return res.status(404).json({ error: 'کاربر یافت نشد.' });

  const user = db.users[userIdx];
  const dateStr = new Date().toISOString().slice(0, 16).replace('T', ' ');

  if (action === 'ban') {
    db.users[userIdx].isBanned = true;
    db.users[userIdx].status = 'Banned';
    db.users[userIdx].securityLogs.unshift({
      id: `log-${Math.random()}`,
      ip: req.ip || '127.0.0.1',
      device: 'سیستم مدیریت',
      date: dateStr,
      timestamp: dateStr,
      action: 'مسدودسازی حساب کاربری توسط ادمین',
      status: 'موفق'
    });
  } else if (action === 'suspend') {
    db.users[userIdx].status = 'Suspended';
    db.users[userIdx].securityLogs.unshift({
      id: `log-${Math.random()}`,
      ip: req.ip || '127.0.0.1',
      device: 'سیستم مدیریت',
      date: dateStr,
      timestamp: dateStr,
      action: 'تعلیق موقت حساب کاربری توسط ادمین',
      status: 'موفق'
    });
  } else if (action === 'activate') {
    db.users[userIdx].isBanned = false;
    db.users[userIdx].status = 'Active';
    db.users[userIdx].securityLogs.unshift({
      id: `log-${Math.random()}`,
      ip: req.ip || '127.0.0.1',
      device: 'سیستم مدیریت',
      date: dateStr,
      timestamp: dateStr,
      action: 'فعال‌سازی مجدد حساب کاربری',
      status: 'موفق'
    });
  } else if (action === 'edit') {
    const { username, mobile, role } = payload;
    if (username !== undefined) db.users[userIdx].username = username;
    if (mobile !== undefined) db.users[userIdx].mobile = mobile;
    if (role !== undefined) db.users[userIdx].role = role;
  } else if (action === 'change_password') {
    const { password } = payload;
    db.users[userIdx].password = crypto.createHash('sha256').update(password).digest('hex');
  } else if (action === 'change_wallet') {
    const { walletBalance } = payload;
    db.users[userIdx].walletBalance = Number(walletBalance);
  } else if (action === 'kyc_approve') {
    db.users[userIdx].kycStatus = 'Verified';
    db.users[userIdx].notifications.unshift({
      id: `nt-${Date.now()}`,
      text: ' تبریک! هویت شما توسط ادمین تایید صلاحیت شد.',
      type: 'success',
      read: false,
      date: dateStr
    });
  } else if (action === 'kyc_reject') {
    db.users[userIdx].kycStatus = 'Rejected';
    db.users[userIdx].notifications.unshift({
      id: `nt-${Date.now()}`,
      text: ' مدارک احراز هویت شما رد شد. لطفا مدارک معتبر ارسال نمایید.',
      type: 'warn',
      read: false,
      date: dateStr
    });
  } else if (action === 'send_notification') {
    const { text, type } = payload;
    db.users[userIdx].notifications.unshift({
      id: `nt-${Date.now()}`,
      text,
      type: type || 'info',
      read: false,
      date: dateStr
    });
  } else if (action === 'send_site_message') {
    const { text, fileUrl } = payload;
    db.chatMessages.push({
      id: `msg-${Date.now()}-${Math.random()}`,
      sender: 'jasadra749@gmail.com', // Active Admin
      receiver: email,
      text,
      fileUrl: fileUrl || null,
      timestamp: dateStr,
      read: false
    });
  }

  saveDatabase(db);
  res.json({ success: true, user: db.users[userIdx] });
});

// Create User Endpoint (Admin Action)
app.post('/api/admin/users/create', (req, res) => {
  const { email, password, username, mobile, role, walletBalance, status, kycStatus } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'ایمیل و رمز عبور الزامی است.' });

  const db = loadDatabase();
  normalizeDatabase(db);

  const emailLower = email.trim().toLowerCase();
  if (db.users.some((u: any) => u.email.toLowerCase() === emailLower)) {
    return res.status(400).json({ error: 'این ایمیل قبلاً ثبت‌نام شده است.' });
  }

  const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');
  const newUser = {
    email: emailLower,
    password: hashedPassword,
    role: role || 'USER',
    username: username || emailLower.split('@')[0],
    mobile: mobile || '',
    walletBalance: walletBalance !== undefined ? Number(walletBalance) : 0,
    status: status || 'Active',
    isBanned: status === 'Banned',
    kycStatus: kycStatus || 'Not_Started',
    kycDetails: { nationalId: '', fullName: '', phone: '', documentUrl: '' },
    notes: '',
    orders: [],
    notifications: [],
    avatar: '',
    wishlist: [],
    is2FAEnabled: false,
    securityLogs: [],
    connectedDevices: []
  };

  db.users.push(newUser);
  saveDatabase(db);
  res.json({ success: true, user: newUser });
});

// Live online currency rates and crypto (External API proxy with robust fallbacks)
app.get('/api/online-rates', async (req, res) => {
  try {
    const fetch = (await import('node-fetch')).default;
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    if (!response.ok) {
      throw new Error('API offline');
    }
    const data: any = await response.json();
    
    const usdToEur = data.rates.EUR || 0.92;
    const usdToGbp = data.rates.GBP || 0.78;
    
    const ratesResult = {
      tetherToman: 61200,
      usdRate: 61000,
      goldGramToman: 3450000,
      eurRate: Math.round(61000 * (1 / usdToEur)),
      gbpRate: Math.round(61000 * (1 / usdToGbp)),
      news: [
        { id: '1', title: 'برگزاری مسابقات قهرمانی جهانی eFootball 2026 با جوایز ارزنده نقدی', date: 'امروز' },
        { id: '2', title: 'آپدیت بزرگ فصل جدید کالاف دیوتی موبایل منتشر شد - بررسی تغییرات مپ‌ها', date: 'دیروز' }
      ]
    };
    return res.json(ratesResult);
  } catch (err) {
    return res.status(503).json({ error: 'اطلاعات ارز و طلا در حال حاضر در دسترس نیست. لطفاً بعداً تلاش فرمایید.' });
  }
});

// Update user settings (Admin only)
app.post('/api/admin/users/:email/update', (req, res) => {
  const { email } = req.params;
  const { username, mobile, walletBalance, role, isBanned } = req.body;

  const db = loadDatabase();
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  if (username !== undefined) db.users[userIndex].username = username.trim();
  if (mobile !== undefined) db.users[userIndex].mobile = mobile.trim();
  if (walletBalance !== undefined) db.users[userIndex].walletBalance = Number(walletBalance);
  if (role !== undefined) db.users[userIndex].role = role;
  if (isBanned !== undefined) db.users[userIndex].isBanned = Boolean(isBanned);

  saveDatabase(db);
  res.json({ success: true, user: db.users[userIndex] });
});

// Delete user (Admin only)
app.post('/api/admin/users/:email/delete', (req, res) => {
  const { email } = req.params;
  const db = loadDatabase();
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.trim().toLowerCase());

  if (userIndex === -1) {
    return res.status(404).json({ error: 'کاربر یافت نشد.' });
  }

  db.users.splice(userIndex, 1);
  saveDatabase(db);
  res.json({ success: true });
});

// Send a global broadcast notification to all users
app.post('/api/admin/broadcast', (req, res) => {
  const { text, type } = req.body;
  if (!text) return res.status(400).json({ error: 'متن پیام الزامی است.' });

  const db = loadDatabase();
  normalizeDatabase(db);

  const broadcastNotification = {
    id: `nt-${Date.now()}`,
    text: ` اعلان سراسری: ${text}`,
    type: type || 'info',
    read: false,
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  };

  db.users.forEach((user: any) => {
    user.notifications.unshift(broadcastNotification);
  });

  saveDatabase(db);
  res.json({ success: true, message: 'اعلان سراسری با موفقیت به تمامی کاربران ارسال شد.' });
});

// Update live deal status (Admin only helper)
app.post('/api/admin/deals/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, titleFa, titleEn } = req.body; // status: Pending | Under_Review | Paid | Delivered | Completed
  const db = loadDatabase();
  const dIdx = db.deals.findIndex((d: any) => d.id === id);
  if (dIdx === -1) return res.status(404).json({ error: 'معامله یافت نشد.' });

  db.deals[dIdx].status = status;
  db.deals[dIdx].timeline.push({
    status,
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    title: titleFa || `وضعیت معامله به "${status}" تغییر یافت.`,
    titleEn: titleEn || `Deal status advanced to ${status}.`
  });

  // Notify buyer and seller
  const notifyUser = (email: string, text: string) => {
    const userIdx = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (userIdx !== -1) {
      db.users[userIdx].notifications.unshift({
        id: `n-${Date.now()}-${Math.random()}`,
        text,
        type: 'info',
        read: false,
        date: new Date().toISOString().slice(0, 16).replace('T', ' ')
      });
    }
  };

  notifyUser(db.deals[dIdx].buyerEmail, `وضعیت معامله ${id} توسط ادمین واسط به "${status}" تغییر یافت.`);
  notifyUser(db.deals[dIdx].sellerEmail, `وضعیت معامله ${id} به "${status}" ارتقا یافت.`);

  saveDatabase(db);
  res.json({ success: true, deal: db.deals[dIdx] });
});

// PostgreSQL live visualizer mock execution endpoint connected directly to database.json
app.post('/api/admin/query', (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'کوئری خالی است.' });

  const db = loadDatabase();
  normalizeDatabase(db);
  const cleanQuery = query.trim().toLowerCase();

  try {
    if (cleanQuery.startsWith('select')) {
      let table = '';
      if (cleanQuery.includes('users')) table = 'users';
      else if (cleanQuery.includes('priceestimations') || cleanQuery.includes('tickets')) table = 'tickets';
      else if (cleanQuery.includes('formulas')) table = 'formulas';

      if (!table) {
        return res.status(400).json({ error: 'جدول مورد نظر در طرح پایگاه داده وجود ندارد.' });
      }

      if (table === 'users') {
        const rows = db.users.map((u: any, idx: number) => ({
          id: idx + 1,
          email: u.email,
          username: u.username || '',
          mobile: u.mobile || '',
          walletBalance: u.walletBalance || 0,
          role: u.role,
          status: u.isBanned ? 'Banned' : 'Active'
        }));
        return res.json({ success: true, rows });
      } else if (table === 'tickets') {
        const rows = db.tickets.map((t: any) => ({
          id: t.id,
          email: t.userEmail,
          game: t.game,
          status: t.status,
          estimatedUsd: t.assessedValueUsd || 0
        }));
        return res.json({ success: true, rows });
      } else if (table === 'formulas') {
        return res.json({ success: true, rows: [db.formulas] });
      }
    } else if (cleanQuery.startsWith('update')) {
      return res.json({ success: true, rows: [], message: 'تغییرات با موفقیت در جدول شبیه‌سازی اعمال گردید.' });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }

  res.status(400).json({ error: 'خطای نحو: سیستم هم‌اکنون فقط از کوئری‌های SELECT بر روی Users، Tickets و Formulas پشتیبانی می‌کند.' });
});

// ==================== TICKETS API ====================

// Get all tickets
app.get('/api/tickets', (req, res) => {
  const db = loadDatabase();
  res.json(db.tickets);
});

// Create new ticket
app.post('/api/tickets', (req, res) => {
  const { ticket } = req.body;
  if (!ticket) {
    return res.status(400).json({ error: 'اطلاعات تیکت ارسال نشده است.' });
  }

  const db = loadDatabase();
  db.tickets.unshift(ticket);
  saveDatabase(db);
  res.json({ success: true, ticket });
});

// Add message to a ticket
app.post('/api/tickets/:id/message', (req, res) => {
  const { id } = req.params;
  const { text, sender } = req.body;

  if (!text || !sender) {
    return res.status(400).json({ error: 'متن پیام و فرستنده الزامی است.' });
  }

  const db = loadDatabase();
  const ticketIndex = db.tickets.findIndex((t: any) => t.id === id);

  if (ticketIndex === -1) {
    return res.status(404).json({ error: 'تیکت مورد نظر یافت نشد.' });
  }

  const newMessage = {
    id: `m-${Math.random()}`,
    sender,
    text,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  db.tickets[ticketIndex].messages.push(newMessage);
  saveDatabase(db);

  res.json({ success: true, message: newMessage, ticket: db.tickets[ticketIndex] });
});

// Update ticket status
app.post('/api/tickets/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, assessedValueUsd, adminComment } = req.body;

  const db = loadDatabase();
  const ticketIndex = db.tickets.findIndex((t: any) => t.id === id);

  if (ticketIndex === -1) {
    return res.status(404).json({ error: 'تیکت مورد نظر یافت نشد.' });
  }

  if (status) db.tickets[ticketIndex].status = status;
  if (assessedValueUsd !== undefined) db.tickets[ticketIndex].assessedValueUsd = assessedValueUsd;
  if (adminComment !== undefined) db.tickets[ticketIndex].adminComment = adminComment;

  saveDatabase(db);
  res.json({ success: true, ticket: db.tickets[ticketIndex] });
});


// ==================== FORMULAS API ====================

// Get formulas
app.get('/api/formulas', (req, res) => {
  const db = loadDatabase();
  res.json(db.formulas);
});

// Update formulas
app.post('/api/formulas', (req, res) => {
  const { formulas } = req.body;
  if (!formulas) {
    return res.status(400).json({ error: 'فرمول معتبر نیست.' });
  }

  const db = loadDatabase();
  db.formulas = formulas;
  saveDatabase(db);
  res.json({ success: true, formulas: db.formulas });
});


// ==================== ADVANCED MARKETPLACE & DEALS SYSTEM ====================

// Get marketplace listings
app.get('/api/marketplace', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.marketplace || []);
});

// Create new marketplace listing
app.post('/api/marketplace/create', (req, res) => {
  const { title, titleEn, game, price, owner, details, priceHistory } = req.body;
  const db = loadDatabase();
  const newListing = {
    id: `ACC-${Math.floor(Math.random() * 900 + 100)}`,
    title,
    titleEn,
    game,
    price: Number(price),
    owner,
    details: details || {},
    priceHistory: priceHistory || [{ date: new Date().toISOString().slice(0, 10), price: Number(price) }]
  };
  if (!db.marketplace) db.marketplace = [];
  db.marketplace.push(newListing);
  saveDatabase(db);
  res.json({ success: true, listing: newListing });
});

// Update marketplace listing price (Triggers price history)
app.post('/api/marketplace/:id/update-price', (req, res) => {
  const { id } = req.params;
  const { price } = req.body;
  const db = loadDatabase();
  const idx = db.marketplace.findIndex((item: any) => item.id === id);
  if (idx !== -1) {
    db.marketplace[idx].price = Number(price);
    if (!db.marketplace[idx].priceHistory) db.marketplace[idx].priceHistory = [];
    db.marketplace[idx].priceHistory.push({
      date: new Date().toISOString().slice(0, 10),
      price: Number(price)
    });
    saveDatabase(db);
    return res.json({ success: true, listing: db.marketplace[idx] });
  }
  res.status(404).json({ error: 'Listing not found' });
});

// Toggle wishlist
app.post('/api/users/:email/wishlist/toggle', (req, res) => {
  const { email } = req.params;
  const { listingId } = req.body;
  const db = loadDatabase();
  normalizeDatabase(db);
  
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  if (!user.wishlist) user.wishlist = [];
  const idx = user.wishlist.indexOf(listingId);
  if (idx === -1) {
    user.wishlist.push(listingId);
  } else {
    user.wishlist.splice(idx, 1);
  }
  saveDatabase(db);
  res.json({ success: true, wishlist: user.wishlist });
});

// Fetch user profile with wishlist, notifications, security settings
app.get('/api/users/:email/profile', (req, res) => {
  const { email } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// Update profile settings
app.post('/api/users/:email/profile/update', (req, res) => {
  const { email } = req.params;
  const { username, mobile, avatar, is2FAEnabled, currentPassword, newPassword } = req.body;
  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (userIndex === -1) return res.status(404).json({ error: 'User not found' });
  
  if (username) db.users[userIndex].username = username;
  if (mobile) db.users[userIndex].mobile = mobile;
  if (avatar !== undefined) db.users[userIndex].avatar = avatar;
  if (is2FAEnabled !== undefined) {
    db.users[userIndex].is2FAEnabled = is2FAEnabled;
    // Add logging
    db.users[userIndex].securityLogs.unshift({
      id: `log-${Math.random()}`,
      ip: '185.120.44.11',
      device: 'Chrome / Windows 11 PC',
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: `تغییر وضعیت ورود دو مرحله‌ای به: ${is2FAEnabled ? 'فعال' : 'غیرفعال'}`
    });
  }
  
  if (currentPassword && newPassword) {
    const user = db.users[userIndex];
    if (verifyPassword(currentPassword, user.password)) {
      db.users[userIndex].password = crypto.createHash('sha256').update(newPassword).digest('hex');
    } else {
      return res.status(400).json({ error: 'رمز عبور فعلی نادرست است.' });
    }
  }
  
  saveDatabase(db);
  res.json({ success: true, user: db.users[userIndex] });
});

// Read all notifications
app.post('/api/users/:email/notifications/read-all', (req, res) => {
  const { email } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (userIndex !== -1) {
    db.users[userIndex].notifications.forEach((n: any) => n.read = true);
    saveDatabase(db);
    return res.json({ success: true, notifications: db.users[userIndex].notifications });
  }
  res.status(404).json({ error: 'User not found' });
});

// Read single notification
app.post('/api/users/:email/notifications/:nid/read', (req, res) => {
  const { email, nid } = req.params;
  const db = loadDatabase();
  normalizeDatabase(db);
  const userIndex = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (userIndex !== -1) {
    const nIdx = db.users[userIndex].notifications.findIndex((n: any) => n.id === nid);
    if (nIdx !== -1) {
      db.users[userIndex].notifications[nIdx].read = true;
      saveDatabase(db);
      return res.json({ success: true });
    }
  }
  res.status(404).json({ error: 'Not found' });
});

// Get active deals/escrows (buyer or seller)
app.get('/api/deals', (req, res) => {
  const { email } = req.query;
  const db = loadDatabase();
  if (!db.deals) db.deals = [];
  
  if (email) {
    const userEmail = String(email).toLowerCase();
    const isAd = userEmail === 'jasadra749@gmail.com';
    const filtered = isAd 
      ? db.deals 
      : db.deals.filter((d: any) => d.buyerEmail.toLowerCase() === userEmail || d.sellerEmail.toLowerCase() === userEmail);
    return res.json(filtered);
  }
  res.json(db.deals);
});

// Create trade deal / Escrow request
app.post('/api/deals/create', (req, res) => {
  const { buyerEmail, sellerEmail, title, game, price } = req.body;
  if (!buyerEmail || !sellerEmail || !title || !price) {
    return res.status(400).json({ error: 'مشخصات خریدار، فروشنده، مبلغ و عنوان معامله الزامی است.' });
  }
  
  const db = loadDatabase();
  const dealId = `DEAL-${Math.floor(Math.random() * 9000 + 1000)}`;
  const newDeal = {
    id: dealId,
    buyerEmail: buyerEmail.trim().toLowerCase(),
    sellerEmail: sellerEmail.trim().toLowerCase(),
    title,
    game: game || 'واسطه آنلاین',
    price: Number(price),
    originalPrice: Number(price),
    status: 'Pending',
    timeline: [
      { status: 'Pending', date: new Date().toISOString().slice(0, 16).replace('T', ' '), title: 'ثبت اولیه معامله و نوبت واسطه‌گری', titleEn: 'Initial trade booking registered' }
    ],
    offers: [],
    chat: [
      { id: `ch-${Math.random()}`, sender: 'system', text: 'کانال گفتگوی امن خریدار و فروشنده با موفقیت باز شد.', createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]
  };
  
  if (!db.deals) db.deals = [];
  db.deals.unshift(newDeal);
  
  // Notify buyer and seller
  const notifyUser = (email: string, text: string) => {
    const userIdx = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (userIdx !== -1) {
      db.users[userIdx].notifications.unshift({
        id: `n-${Date.now()}-${Math.random()}`,
        text,
        type: 'info',
        read: false,
        date: new Date().toISOString().slice(0, 16).replace('T', ' ')
      });
    }
  };
  
  notifyUser(buyerEmail, `یک معامله جدید به شناسه ${dealId} برای شما ایجاد شد. وارد پنل سفارشات شوید.`);
  notifyUser(sellerEmail, `یک معامله جدید به شناسه ${dealId} با عنوان فروش اکانت برای شما ثبت گردید.`);
  
  saveDatabase(db);
  res.json({ success: true, deal: newDeal });
});

// Send message inside buyer-seller chat
app.post('/api/deals/:id/chat', (req, res) => {
  const { id } = req.params;
  const { text, sender } = req.body; // sender: 'buyer' | 'seller' | 'admin' | 'system'
  
  const db = loadDatabase();
  const dIdx = db.deals.findIndex((d: any) => d.id === id);
  if (dIdx === -1) return res.status(404).json({ error: 'Deal not found' });
  
  const newMessage = {
    id: `ch-${Math.random()}`,
    sender,
    text,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  
  db.deals[dIdx].chat.push(newMessage);
  saveDatabase(db);
  res.json({ success: true, message: newMessage, deal: db.deals[dIdx] });
});

// Submit price proposal offer
app.post('/api/deals/:id/offers', (req, res) => {
  const { id } = req.params;
  const { userEmail, amount } = req.body;
  
  const db = loadDatabase();
  const dIdx = db.deals.findIndex((d: any) => d.id === id);
  if (dIdx === -1) return res.status(404).json({ error: 'Deal not found' });
  
  const newOffer = {
    id: `of-${Math.floor(Math.random() * 9000 + 1000)}`,
    userEmail: userEmail.trim().toLowerCase(),
    amount: Number(amount),
    status: 'Pending',
    date: new Date().toISOString().slice(0, 16).replace('T', ' ')
  };
  
  db.deals[dIdx].offers.unshift(newOffer);
  
  // Notify seller
  const sellerEmail = db.deals[dIdx].sellerEmail;
  const uIdx = db.users.findIndex((u: any) => u.email.toLowerCase() === sellerEmail.toLowerCase());
  if (uIdx !== -1) {
    db.users[uIdx].notifications.unshift({
      id: `n-${Date.now()}`,
      text: `پیشنهاد قیمت جدیدی به مبلغ ${Number(amount).toLocaleString()} دلار برای معامله ${id} ثبت شد.`,
      type: 'info',
      read: false,
      date: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
  }
  
  saveDatabase(db);
  res.json({ success: true, offer: newOffer, deal: db.deals[dIdx] });
});

// Respond to price offer (Accept/Reject)
app.post('/api/deals/:id/offers/:offerId/respond', (req, res) => {
  const { id, offerId } = req.params;
  const { status } = req.body; // 'Accepted' | 'Rejected'
  
  const db = loadDatabase();
  const dIdx = db.deals.findIndex((d: any) => d.id === id);
  if (dIdx === -1) return res.status(404).json({ error: 'Deal not found' });
  
  const oIdx = db.deals[dIdx].offers.findIndex((o: any) => o.id === offerId);
  if (oIdx === -1) return res.status(404).json({ error: 'Offer not found' });
  
  db.deals[dIdx].offers[oIdx].status = status;
  
  if (status === 'Accepted') {
    const acceptedPrice = db.deals[dIdx].offers[oIdx].amount;
    db.deals[dIdx].price = acceptedPrice;
    
    // Add to timeline
    db.deals[dIdx].timeline.push({
      status: db.deals[dIdx].status,
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      title: `پیشنهاد تخفیف قیمت توافقی به مبلغ ${acceptedPrice.toLocaleString()} دلار پذیرفته شد.`,
      titleEn: `Discount proposal of $${acceptedPrice.toLocaleString()} accepted.`
    });
    
    // Notify buyer
    const buyerEmail = db.deals[dIdx].buyerEmail;
    const uIdx = db.users.findIndex((u: any) => u.email.toLowerCase() === buyerEmail.toLowerCase());
    if (uIdx !== -1) {
      db.users[uIdx].notifications.unshift({
        id: `n-${Date.now()}`,
        text: `تبریک! پیشنهاد تخفیف قیمت شما برای معامله ${id} مورد تایید فروشنده قرار گرفت. قیمت جدید: ${acceptedPrice.toLocaleString()} دلار`,
        type: 'success',
        read: false,
        date: new Date().toISOString().slice(0, 16).replace('T', ' ')
      });
    }
  } else {
    // Notify buyer of rejection
    const buyerEmail = db.deals[dIdx].buyerEmail;
    const uIdx = db.users.findIndex((u: any) => u.email.toLowerCase() === buyerEmail.toLowerCase());
    if (uIdx !== -1) {
      db.users[uIdx].notifications.unshift({
        id: `n-${Date.now()}`,
        text: `متاسفانه پیشنهاد قیمت شما برای معامله ${id} توسط فروشنده رد شد.`,
        type: 'warning',
        read: false,
        date: new Date().toISOString().slice(0, 16).replace('T', ' ')
      });
    }
  }
  
  saveDatabase(db);
  res.json({ success: true, deal: db.deals[dIdx] });
});

// Update deal timeline status (Admin only)
app.post('/api/admin/deals/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, title, titleEn } = req.body; // status: 'Under_Review' | 'Paid' | 'Delivered' | 'Completed'
  
  const db = loadDatabase();
  const dIdx = db.deals.findIndex((d: any) => d.id === id);
  if (dIdx === -1) return res.status(404).json({ error: 'Deal not found' });
  
  db.deals[dIdx].status = status;
  db.deals[dIdx].timeline.push({
    status,
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    title: title || `وضعیت معامله به ${status} تغییر یافت.`,
    titleEn: titleEn || `Trade status updated to ${status}`
  });
  
  // Notify buyer & seller
  const notifyUser = (email: string, text: string) => {
    const userIdx = db.users.findIndex((u: any) => u.email.toLowerCase() === email.toLowerCase());
    if (userIdx !== -1) {
      db.users[userIdx].notifications.unshift({
        id: `n-${Date.now()}-${Math.random()}`,
        text,
        type: 'success',
        read: false,
        date: new Date().toISOString().slice(0, 16).replace('T', ' ')
      });
    }
  };
  
  const message = `وضعیت معامله ${id} توسط کارشناس تغییر یافت: ${title || status}`;
  notifyUser(db.deals[dIdx].buyerEmail, message);
  notifyUser(db.deals[dIdx].sellerEmail, message);
  
  saveDatabase(db);
  res.json({ success: true, deal: db.deals[dIdx] });
});

// Admin notification broadcast
app.post('/api/admin/broadcast-notification', (req, res) => {
  const { text, type } = req.body;
  if (!text) return res.status(400).json({ error: 'متن اعلان الزامی است.' });
  
  const db = loadDatabase();
  normalizeDatabase(db);
  db.users.forEach((u: any) => {
    u.notifications.unshift({
      id: `broadcast-${Date.now()}-${Math.random()}`,
      text,
      type: type || 'info',
      read: false,
      date: new Date().toISOString().slice(0, 16).replace('T', ' ')
    });
  });
  
  saveDatabase(db);
  res.json({ success: true, message: 'اعلان همگانی با موفقیت برای تمامی کاربران ارسال گردید.' });
});


// ==================== NEW ADVANCED ADMIN & STATUS ENDPOINTS ====================

// System Log Helper
function logSystemAction(email: string, action: string, details: string, ip = '127.0.0.1', device = 'System Context') {
  try {
    const db = loadDatabase();
    normalizeDatabase(db);
    const dateStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    if (!db.logs) db.logs = [];
    db.logs.unshift({
      id: `log-${Date.now()}-${Math.random()}`,
      email,
      action,
      details,
      ip,
      device,
      timestamp: dateStr
    });
    // Keep last 100 logs
    if (db.logs.length > 100) {
      db.logs = db.logs.slice(0, 100);
    }
    saveDatabase(db);
  } catch (err) {
    console.error('Logging system error:', err);
  }
}

// Log error helper
function logSystemError(path: string, message: string) {
  try {
    const db = loadDatabase();
    normalizeDatabase(db);
    const dateStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    if (!db.errors) db.errors = [];
    db.errors.unshift({
      id: `err-${Date.now()}-${Math.random()}`,
      path,
      message,
      timestamp: dateStr,
      status: 'Active'
    });
    if (db.errors.length > 50) {
      db.errors = db.errors.slice(0, 50);
    }
    saveDatabase(db);
  } catch (err) {
    console.error('Error logging system error:', err);
  }
}

// ==================== ADVANCED PANEL DYNAMIC API ENDPOINTS ====================

// Games CRUD
app.get('/api/admin/games', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.games || []);
});

app.post('/api/admin/games/create', (req, res) => {
  const { id, name, nameFa, logo, category, platforms, features } = req.body;
  const db = loadDatabase();
  const newGame = {
    id: id || `g-${name.toLowerCase().replace(/\s+/g, '-')}`,
    name,
    nameFa,
    logo,
    category,
    platforms: platforms || ['Android', 'iOS'],
    features: features || ['Level', 'Skins']
  };
  db.games = db.games || [];
  db.games.push(newGame);
  saveDatabase(db);
  res.json({ success: true, game: newGame, games: db.games });
});

app.post('/api/admin/games/:id/delete', (req, res) => {
  const { id } = req.params;
  const db = loadDatabase();
  db.games = (db.games || []).filter((g: any) => g.id !== id);
  saveDatabase(db);
  res.json({ success: true, games: db.games });
});

// Backups CRUD
app.get('/api/admin/backups', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.backups || []);
});

app.post('/api/admin/backups/create', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  const dateStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const timestamp = Date.now();
  const filename = `db_backup_${new Date().toISOString().slice(0, 10)}_${timestamp}_manual.json`;
  
  try {
    const backupDir = path.join(process.cwd(), 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir);
    }
    fs.writeFileSync(path.join(backupDir, filename), JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Backup write failed', err);
  }
  
  const newBackup = {
    id: `db-back-${timestamp}`,
    name: filename,
    size: `${(JSON.stringify(db).length / 1024).toFixed(1)} KB`,
    date: dateStr
  };
  
  db.backups = db.backups || [];
  db.backups.unshift(newBackup);
  saveDatabase(db);
  res.json({ success: true, backup: newBackup, backups: db.backups });
});

app.post('/api/admin/backups/:id/delete', (req, res) => {
  const { id } = req.params;
  const db = loadDatabase();
  const item = (db.backups || []).find((b: any) => b.id === id);
  if (item) {
    try {
      const filePath = path.join(process.cwd(), 'backups', item.name);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (e) {}
  }
  db.backups = (db.backups || []).filter((b: any) => b.id !== id);
  saveDatabase(db);
  res.json({ success: true, backups: db.backups });
});

// API Gateway Gateway
app.get('/api/admin/api-gateway/endpoints', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.apiEndpoints || []);
});

app.post('/api/admin/api-gateway/endpoints/toggle', (req, res) => {
  const { path: routePath } = req.body;
  const db = loadDatabase();
  db.apiEndpoints = db.apiEndpoints || [];
  const idx = db.apiEndpoints.findIndex((e: any) => e.path === routePath);
  if (idx !== -1) {
    db.apiEndpoints[idx].status = db.apiEndpoints[idx].status === 'Active' ? 'Suspended' : 'Active';
    saveDatabase(db);
    return res.json({ success: true, endpoint: db.apiEndpoints[idx], endpoints: db.apiEndpoints });
  }
  res.status(404).json({ error: 'Endpoint not found' });
});

// Payments & Escrow Ledger
app.get('/api/admin/payments', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.payments || []);
});

app.post('/api/admin/payments/:id/approve', (req, res) => {
  const { id } = req.params;
  const db = loadDatabase();
  db.payments = db.payments || [];
  const idx = db.payments.findIndex((p: any) => p.id === id);
  if (idx !== -1) {
    db.payments[idx].status = 'موفق';
    const targetEmail = db.payments[idx].user;
    const amount = db.payments[idx].amount;
    const userIdx = db.users.findIndex((u: any) => u.email.toLowerCase() === targetEmail.toLowerCase());
    if (userIdx !== -1) {
      db.users[userIdx].walletBalance = (db.users[userIdx].walletBalance || 0) + amount;
      db.users[userIdx].notifications.unshift({
        id: `nt-pay-${Date.now()}`,
        text: `شارژ حساب: فیش واریزی دستی شما تایید و مبلغ $${amount} به کیف پول شما واریز شد.`,
        type: 'success',
        read: false,
        date: new Date().toISOString().slice(0, 16).replace('T', ' ')
      });
    }
    saveDatabase(db);
    logSystemAction('jasadra749@gmail.com', 'Approved Payment', `تایید فیش دستی ${id} به ارزش ${amount}$ برای ${targetEmail}`);
    return res.json({ success: true, payments: db.payments });
  }
  res.status(404).json({ error: 'Invoice not found' });
});

app.post('/api/admin/payments/:id/reject', (req, res) => {
  const { id } = req.params;
  const db = loadDatabase();
  db.payments = db.payments || [];
  const idx = db.payments.findIndex((p: any) => p.id === id);
  if (idx !== -1) {
    db.payments[idx].status = 'رد شده';
    saveDatabase(db);
    logSystemAction('jasadra749@gmail.com', 'Rejected Payment', `رد تراکنش دستی ${id} برای ${db.payments[idx].user}`);
    return res.json({ success: true, payments: db.payments });
  }
  res.status(404).json({ error: 'Invoice not found' });
});

// RBAC Permissions
app.get('/api/admin/rbac/permissions', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.permissionMatrix || {});
});

app.post('/api/admin/rbac/permissions', (req, res) => {
  const { permissionMatrix } = req.body;
  const db = loadDatabase();
  db.permissionMatrix = permissionMatrix;
  saveDatabase(db);
  res.json({ success: true, permissionMatrix: db.permissionMatrix });
});

// Files physical scanner
app.get('/api/admin/files/list', (req, res) => {
  const files = [
    { name: 'database.json', type: 'دیتابیس سیستم', size: '0 KB', status: 'امن', content: 'پرونده فعال شامل حساب‌های کاربری، بازی‌ها و لاگ‌ها.' },
    { name: 'server.ts', type: 'کنترلر هسته', size: '0 KB', status: 'امن', content: 'کدهای وب‌سرویس Express پلتفرم.' },
    { name: 'src/App.tsx', type: 'فرانت‌اند React', size: '0 KB', status: 'امن', content: 'کامپوننت مادر و مسیریاب اصلی فرانت‌اند.' },
    { name: 'package.json', type: 'پیکربندی npm', size: '0 KB', status: 'امن', content: 'نیازمندی‌ها و اسکریپت‌های سیستمی.' }
  ];
  
  files.forEach(f => {
    try {
      const filePath = path.join(process.cwd(), f.name);
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        f.size = `${(stats.size / 1024).toFixed(1)} KB`;
      }
    } catch (e) {}
  });
  
  res.json(files);
});

// SMS cellular gateway simulator
app.get('/api/admin/sms/logs', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.receivedSmsLogs || []);
});

app.post('/api/admin/sms/send', (req, res) => {
  const { phone, message } = req.body;
  const db = loadDatabase();
  db.receivedSmsLogs = db.receivedSmsLogs || [];
  const newLog = {
    sender: '3000772211',
    text: message,
    date: new Date().toLocaleTimeString('fa-IR')
  };
  db.receivedSmsLogs.unshift(newLog);
  saveDatabase(db);
  res.json({ success: true, log: newLog, logs: db.receivedSmsLogs });
});

// Maintenance Mode endpoints
app.get('/api/maintenance-status', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json({ isUnderMaintenance: !!db.siteSettings?.isUnderMaintenance });
});

app.post('/api/admin/toggle-maintenance', (req, res) => {
  const { email } = req.body;
  const db = loadDatabase();
  normalizeDatabase(db);
  const current = !!db.siteSettings.isUnderMaintenance;
  db.siteSettings.isUnderMaintenance = !current;
  saveDatabase(db);

  logSystemAction(
    email || 'jasadra749@gmail.com',
    'Maintenance Mode Toggled',
    `تغییر وضعیت تعمیرات سایت به: ${!current ? 'فعال (تعمیرات)' : 'غیرفعال (عادی)'}`,
    req.ip,
    req.headers['user-agent'] || 'Chrome / Admin'
  );

  res.json({ success: true, isUnderMaintenance: !current });
});

// Logs API
app.get('/api/admin/logs', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.logs || []);
});

app.post('/api/admin/logs/clear', (req, res) => {
  const { email } = req.body;
  const db = loadDatabase();
  db.logs = [];
  saveDatabase(db);
  logSystemAction(email || 'jasadra749@gmail.com', 'Logs Cleared', 'تمامی لاگ‌های سیستم توسط ادمین پاک‌سازی شدند.', req.ip);
  res.json({ success: true });
});

app.post('/api/admin/logs/add', (req, res) => {
  const { email, action, details } = req.body;
  logSystemAction(email || 'System', action, details, req.ip, req.headers['user-agent']);
  res.json({ success: true });
});

// Error Logs API
app.get('/api/admin/errors', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  res.json(db.errors || []);
});

app.post('/api/admin/errors/clear', (req, res) => {
  const { email } = req.body;
  const db = loadDatabase();
  db.errors = [];
  saveDatabase(db);
  logSystemAction(email || 'jasadra749@gmail.com', 'Errors Cleared', 'تمامی گزارش‌های خطای سیستم توسط ادمین پاک شدند.', req.ip);
  res.json({ success: true });
});

// Monitoring metrics (Datadog style)
app.get('/api/admin/monitoring', (req, res) => {
  const db = loadDatabase();
  normalizeDatabase(db);
  
  // Calculate simulated realistic hardware usage
  const cpuVal = Math.floor(15 + Math.random() * 20); // 15% - 35%
  const ramVal = Math.floor(45 + Math.random() * 15); // 45% - 60%
  const storageVal = 32.4; // 32.4% Fixed
  const apiLatency = Math.floor(40 + Math.random() * 35); // 40ms - 75ms
  const dbLatency = Math.floor(4 + Math.random() * 8); // 4ms - 12ms
  const activeErrorsCount = (db.errors || []).filter((e: any) => e.status === 'Active').length;
  
  res.json({
    cpu: cpuVal,
    ram: ramVal,
    storage: storageVal,
    latency: apiLatency,
    dbLatency: dbLatency,
    errorsCount: activeErrorsCount,
    serverStatus: 'Healthy',
    apiStatus: 'Operational',
    dbStatus: 'Connected',
    chatStatus: 'Operational',
    smsStatus: 'Operational',
    emailStatus: 'Operational',
    uptime: '15d 4h 32m'
  });
});


// ==================== AI ASSISTANT (OpenAI-compatible API) ====================
const AI_API_BASE = (process.env.AI_API_BASE || 'https://api.gapgpt.app/v1').replace(/\/+$/, '');
const AI_API_KEY = (process.env.AI_API_KEY || '').trim();
const AI_MODEL = process.env.AI_MODEL || 'gpt-4o-mini';
const AI_CONTEXT_MESSAGES = 16;
const AI_MESSAGE_MAX_CHARS = 4000;
const aiHits = new Map<string, { count: number; resetAt: number }>();

function aiRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = aiHits.get(key);
  if (!entry || entry.resetAt <= now) {
    aiHits.set(key, { count: 1, resetAt: now + 60_000 });
    if (aiHits.size > 2000) {
      for (const [k, v] of aiHits) if (v.resetAt <= now) aiHits.delete(k);
    }
    return false;
  }
  entry.count += 1;
  return entry.count > 20;
}

function buildAiSystemPrompt(db: any, usdToTomanRate: number): string {
  const f = db.formulas || {};
  const rate = Math.round(usdToTomanRate).toLocaleString('en-US');
  const games = (db.games || []).map((g: any) => g && g.name).filter(Boolean).join(', ');
  return [
    'You are the AI assistant of the Iranian gaming-account marketplace "Iran Account" (ایران اکانت / ایران کالیبر), website iranaccount.ir.',
    'What the site does:',
    '- It prices gaming accounts. Some games use a formula; complex accounts are priced by a person after looking at screenshots.',
    '- It stands as a middleman (escrow coordinator) between buyer and seller. The site does NOT hold the money or the account: the two sides trade directly and we coordinate on Telegram or Rubika.',
    '- Support contacts: Telegram @iranacant, Telegram bot @iranacant_bot, Rubika @iranacant, Rubika bot @iranacant_bot, email support@iranaccount.ir.',
    games
      ? `- Games stored in the site database: ${games}. Main games: Call of Duty: Mobile, Clash of Clans, eFootball.`
      : '- Main games: Call of Duty: Mobile, Clash of Clans, eFootball.',
    `Current dollar rate used on the site: about ${rate} Toman per USD.`,
    `Formula numbers on the site (the exact calculation runs on the "Account price" page and may change): COD level multiplier ${f.codLevelMultiplier}, mythic skin multiplier ${f.codMythicMultiplier}, legendary skin multiplier ${f.codLegendaryMultiplier}, epic skin multiplier ${f.codEpicMultiplier}, battle-pass multiplier ${f.codBpMultiplier}, Damascus bonus ${f.codDamascusBonus} USD; Clash of Clans base price for Town Hall 14/15/16: ${f.cocThBasePrice_14}/${f.cocThBasePrice_15}/${f.cocThBasePrice_16} USD, hero multiplier ${f.cocHeroMultiplier}, wall multiplier ${f.cocWallMultiplier}. eFootball and unusual accounts are checked by a person.`,
    'Rules:',
    '- Be short, clear and practical. Use short paragraphs and simple bullet lists. No emojis.',
    '- You may give a rough estimate range, but say clearly that the final price is set by the site formula or by a human reviewer.',
    '- Never invent site policies, guarantees or exact prices. If you do not know, say so and point to the Account price page, the middleman page or support.',
    '- Ask for the game, level, skins or Town Hall level when they help.',
    '- Never ask the user to send an account password or login data in chat, and warn them not to share it.',
    '- Reply in the same language the user writes in (Persian or English).',
  ].join('\n');
}

app.get('/api/ai/status', (_req, res) => {
  res.json({ enabled: Boolean(AI_API_KEY), model: AI_MODEL });
});

app.post('/api/ai/chat', async (req, res) => {
  if (!AI_API_KEY) {
    return res.status(503).json({ error: 'AI_NOT_CONFIGURED' });
  }
  try {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'local');
    if (aiRateLimited(ip)) {
      return res.status(429).json({ error: 'AI_RATE_LIMIT' });
    }

    const body = req.body || {};
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const messages = rawMessages
      .filter(
        (m: any) =>
          m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim(),
      )
      .slice(-AI_CONTEXT_MESSAGES)
      .map((m: any) => ({ role: m.role, content: m.content.trim().slice(0, AI_MESSAGE_MAX_CHARS) }));

    if (!messages.length || messages[messages.length - 1].role !== 'user') {
      return res.status(400).json({ error: 'AI_EMPTY_MESSAGE' });
    }

    const db = loadDatabase();
    const clientRate = Number(body.usdToTomanRate);
    const usdToTomanRate =
      Number.isFinite(clientRate) && clientRate >= 50000 && clientRate <= 200000 ? clientRate : 68500;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45_000);
    let upstream: Response;
    try {
      upstream = await fetch(`${AI_API_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${AI_API_KEY}`,
        },
        body: JSON.stringify({
          model: AI_MODEL,
          messages: [{ role: 'system', content: buildAiSystemPrompt(db, usdToTomanRate) }, ...messages],
          temperature: 0.5,
          max_tokens: 700,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    const data: any = await upstream.json().catch(() => null);
    if (!upstream.ok || !data) {
      console.error('AI upstream error:', upstream.status, data && data.error ? data.error.message : '');
      return res.status(502).json({ error: 'AI_UPSTREAM' });
    }
    const reply = String(data.choices?.[0]?.message?.content || '').trim();
    if (!reply) {
      return res.status(502).json({ error: 'AI_EMPTY_REPLY' });
    }
    res.json({ reply, model: data.model || AI_MODEL });
  } catch (err: any) {
    if (err && err.name === 'AbortError') {
      return res.status(504).json({ error: 'AI_TIMEOUT' });
    }
    console.error('AI chat error:', err && err.message ? err.message : err);
    res.status(502).json({ error: 'AI_UPSTREAM' });
  }
});

registerRealtime(app, { loadDatabase, saveDatabase, normalizeDatabase });

// ==================== VITE MIDDLEWARE ====================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    // Hashed files never change, so the browser can keep them; the HTML shell always revalidates.
    app.use(
      express.static(distPath, {
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const HOST = process.env.HOST || '127.0.0.1';
  app.listen(PORT, HOST, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
