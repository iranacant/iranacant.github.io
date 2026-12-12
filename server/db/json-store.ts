export const EMPTY_DB = {
  users: [] as any[],
  tickets: [] as any[],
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
    cocWallMultiplier: 50,
  },
  marketplace: [] as any[],
  deals: [] as any[],
  chatMessages: [] as any[],
  games: [
    { id: 'g-coc', name: 'Clash of Clans', nameFa: 'کلش آو کلنز', logo: '🏰', category: 'Strategy', platforms: ['Android', 'iOS'], features: ['Town Hall', 'Heroes Level', 'Walls Level'] },
    { id: 'g-cod', name: 'Call of Duty: Mobile', nameFa: 'کالاف دیوتی موبایل', logo: '🔫', category: 'Shooter', platforms: ['Android', 'iOS'], features: ['Level', 'Mythic Skins', 'Legendary Skins'] },
    { id: 'g-efootball', name: 'eFootball', nameFa: 'ای فوتبال', logo: '⚽', category: 'Sports', platforms: ['Android', 'iOS', 'PC', 'Console'], features: ['Team Strength', 'Epic Players', 'Legend Players'] },
  ] as any[],
  siteSettings: {
    siteName: 'ایران اکانت',
    logo: '🎮',
    homeText: 'پلتفرم تخصصی واسطه‌گری امن و خرید و فروش اکانت‌های کلش آو کلنز، کالاف دیوتی موبایل و ای‌فوتبال',
    terms: 'کلیه کاربران موظف به تایید هویت دو مرحله‌ای جهت انجام معاملات می‌باشند.',
    aboutUs: 'ایران اکانت قدیمی‌ترین مرجع واسطه‌گری امن اکانت‌های بازی در کشور با مجوز رسمی.',
    contactUs: 'تلفن پشتیبانی: ۰۲۱-۱۲۳۴۵۶۷۸ | ایمیل: support@iranaccount.ir',
    commission: 1.5,
    banners: [] as string[],
    faq: [] as { q: string; a: string }[],
    socials: { telegram: '', instagram: '' },
    walletSettings: { minDeposit: 10000, maxWithdraw: 50000000 },
    smsSettings: { enabled: false, provider: '' },
    emailSettings: { enabled: false, smtpHost: '' },
    paymentSettings: { gateway: '', merchantId: '' },
    isUnderMaintenance: false,
  },
  logs: [] as any[],
  errors: [] as any[],
  payments: [] as any[],
  backups: [] as any[],
  apiEndpoints: [] as any[],
  permissionMatrix: {
    'Super Admin': ['users', 'admins', 'rbac', 'chat', 'tickets', 'valuations', 'settings', 'sql', 'backup'],
    Admin: ['users', 'chat', 'tickets', 'valuations', 'settings'],
    Support: ['chat', 'tickets'],
    Moderator: ['users', 'valuations'],
    Finance: ['valuations', 'settings'],
  },
  receivedSmsLogs: [] as any[],
  cases: [] as any[],
  walletTransactions: [] as any[],
};

export function normalizeDatabase(db: any) {
  let dirty = false;

  if (!db.users) {
    db.users = [];
    dirty = true;
  }

  db.users.forEach((u: any) => {
    if (u.walletBalance === undefined) {
      u.walletBalance = 0;
      dirty = true;
    }
    if (u.isBanned === undefined) {
      u.isBanned = false;
      dirty = true;
    }
    if (u.status === undefined) {
      u.status = u.isBanned ? 'Banned' : 'Active';
      dirty = true;
    }
    if (u.isVerifiedEmail === undefined) {
      u.isVerifiedEmail = false;
      dirty = true;
    }
    if (u.isVerifiedMobile === undefined) {
      u.isVerifiedMobile = false;
      dirty = true;
    }
    if (u.username === undefined) {
      u.username = u.email?.split('@')[0] || '';
      dirty = true;
    }
    if (u.mobile === undefined) {
      u.mobile = '';
      dirty = true;
    }
    if (!u.orders) {
      u.orders = [];
      dirty = true;
    }
    if (!u.notifications) {
      u.notifications = [];
      dirty = true;
    }
    if (u.avatar === undefined) {
      u.avatar = '';
      dirty = true;
    }
    if (u.kycStatus === undefined) {
      u.kycStatus = 'Not_Started';
      dirty = true;
    }
    if (!u.kycDetails) {
      u.kycDetails = { nationalId: '', fullName: '', phone: '', documentUrl: '' };
      dirty = true;
    }
    if (u.notes === undefined) {
      u.notes = '';
      dirty = true;
    }
    if (!u.wishlist) {
      u.wishlist = [];
      dirty = true;
    }
    if (u.is2FAEnabled === undefined) {
      u.is2FAEnabled = false;
      dirty = true;
    }
    if (!u.securityLogs) {
      u.securityLogs = [];
      dirty = true;
    }
    if (!u.connectedDevices) {
      u.connectedDevices = [];
      dirty = true;
    }
    if (u.lastActivity === undefined) {
      u.lastActivity = null;
      dirty = true;
    }
    if (u.isOnline === undefined) {
      u.isOnline = false;
      dirty = true;
    }
    if (u.trustScore === undefined) {
      u.trustScore = 0;
      dirty = true;
    }
    if (u.completedTrades === undefined) {
      u.completedTrades = 0;
      dirty = true;
    }
    if (u.responseTime === undefined) {
      u.responseTime = '';
      dirty = true;
    }
    if (u.userLevel === undefined) {
      u.userLevel = 'برنزی (Bronze)';
      dirty = true;
    }
    if (!u.badges) {
      u.badges = [];
      dirty = true;
    }
  });

  const defaults: Record<string, unknown> = {
    marketplace: [],
    deals: [],
    chatMessages: [],
    games: [],
    logs: [],
    errors: [],
    payments: [],
    backups: [],
    apiEndpoints: [],
    receivedSmsLogs: [],
    cases: [],
    walletTransactions: [],
  };

  for (const [key, value] of Object.entries(defaults)) {
    if (!db[key]) {
      db[key] = value;
      dirty = true;
    }
  }

  if (!db.formulas) {
    db.formulas = { ...EMPTY_DB.formulas };
    dirty = true;
  }

  if (!db.siteSettings) {
    db.siteSettings = { ...EMPTY_DB.siteSettings };
    dirty = true;
  } else if (db.siteSettings.isUnderMaintenance === undefined) {
    db.siteSettings.isUnderMaintenance = false;
    dirty = true;
  }

  if (!db.permissionMatrix) {
    db.permissionMatrix = { ...EMPTY_DB.permissionMatrix };
    dirty = true;
  }

  return dirty;
}
