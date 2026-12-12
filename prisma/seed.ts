import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEFAULT_FORMULAS = {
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
};

const DEFAULT_SITE_SETTINGS = {
  siteName: 'ایران اکانت',
  logo: '🎮',
  homeText: 'پلتفرم تخصصی واسطه‌گری امن و خرید و فروش اکانت‌های کلش آو کلنز، کالاف دیوتی موبایل و ای‌فوتبال',
  terms: 'کلیه کاربران موظف به تایید هویت دو مرحله‌ای جهت انجام معاملات می‌باشند.',
  aboutUs: 'ایران اکانت قدیمی‌ترین مرجع واسطه‌گری امن اکانت‌های بازی در کشور با مجوز رسمی.',
  contactUs: 'تلفن پشتیبانی: ۰۲۱-۱۲۳۴۵۶۷۸ | ایمیل: support@iranaccount.ir',
  commission: 1.5,
  banners: [],
  faq: [],
  socials: { telegram: '', instagram: '' },
  walletSettings: { minDeposit: 10000, maxWithdraw: 50000000 },
  smsSettings: { enabled: false, provider: '' },
  emailSettings: { enabled: false, smtpHost: '' },
  paymentSettings: { gateway: '', merchantId: '' },
  isUnderMaintenance: false,
};

const DEFAULT_GAMES = [
  {
    legacyId: 'g-coc',
    name: 'Clash of Clans',
    nameFa: 'کلش آو کلنز',
    logo: '🏰',
    category: 'Strategy',
    platforms: ['Android', 'iOS'],
    features: ['Town Hall', 'Heroes Level', 'Walls Level'],
  },
  {
    legacyId: 'g-cod',
    name: 'Call of Duty: Mobile',
    nameFa: 'کالاف دیوتی موبایل',
    logo: '🔫',
    category: 'Shooter',
    platforms: ['Android', 'iOS'],
    features: ['Level', 'Mythic Skins', 'Legendary Skins'],
  },
  {
    legacyId: 'g-efootball',
    name: 'eFootball',
    nameFa: 'ای فوتبال',
    logo: '⚽',
    category: 'Sports',
    platforms: ['Android', 'iOS', 'PC', 'Console'],
    features: ['Team Strength', 'Epic Players', 'Legend Players'],
  },
];

const ROLES = [
  { name: 'Super Admin', description: 'Full system access' },
  { name: 'Admin', description: 'Administrative access' },
  { name: 'Support', description: 'Support tickets and chat' },
  { name: 'Moderator', description: 'User moderation' },
  { name: 'Finance', description: 'Payments and wallet' },
  { name: 'USER', description: 'Standard user' },
];

const PERMISSIONS = [
  'users',
  'admins',
  'rbac',
  'chat',
  'tickets',
  'valuations',
  'settings',
  'sql',
  'backup',
];

async function seedRoles() {
  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: {},
      create: role,
    });
  }

  for (const key of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, description: key },
    });
  }

  const superAdmin = await prisma.role.findUnique({ where: { name: 'Super Admin' } });
  const perms = await prisma.permission.findMany();
  if (superAdmin) {
    for (const p of perms) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: superAdmin.id, permissionId: p.id } },
        update: {},
        create: { roleId: superAdmin.id, permissionId: p.id },
      });
    }
  }
}

async function seedFormulas() {
  const existing = await prisma.valuationFormula.findFirst();
  if (!existing) {
    await prisma.valuationFormula.create({
      data: {
        codLevelMultiplier: DEFAULT_FORMULAS.codLevelMultiplier,
        codMythicMultiplier: DEFAULT_FORMULAS.codMythicMultiplier,
        codLegendaryMultiplier: DEFAULT_FORMULAS.codLegendaryMultiplier,
        codEpicMultiplier: DEFAULT_FORMULAS.codEpicMultiplier,
        codBpMultiplier: DEFAULT_FORMULAS.codBpMultiplier,
        codDamascusBonus: DEFAULT_FORMULAS.codDamascusBonus,
        cocThBasePrice14: DEFAULT_FORMULAS.cocThBasePrice_14,
        cocThBasePrice15: DEFAULT_FORMULAS.cocThBasePrice_15,
        cocThBasePrice16: DEFAULT_FORMULAS.cocThBasePrice_16,
        cocHeroMultiplier: DEFAULT_FORMULAS.cocHeroMultiplier,
        cocWallMultiplier: DEFAULT_FORMULAS.cocWallMultiplier,
      },
    });
  }
}

async function seedSiteSettings() {
  await prisma.siteSetting.upsert({
    where: { key: 'global' },
    update: {},
    create: { key: 'global', data: DEFAULT_SITE_SETTINGS },
  });
}

async function seedGames() {
  for (const game of DEFAULT_GAMES) {
    await prisma.game.upsert({
      where: { legacyId: game.legacyId },
      update: {},
      create: {
        legacyId: game.legacyId,
        name: game.name,
        nameFa: game.nameFa,
        logo: game.logo,
        category: game.category,
        platforms: game.platforms,
        features: game.features,
      },
    });
  }
}

async function seedSuperAdmin() {
  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD;
  if (!email || !password) {
    console.log('Skipping super admin seed (set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD)');
    return;
  }

  const superAdminRole = await prisma.role.findUnique({ where: { name: 'Super Admin' } });
  const hash = bcrypt.hashSync(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash: hash, legacyRole: 'Super Admin', roleId: superAdminRole?.id },
    create: {
      email,
      passwordHash: hash,
      username: email.split('@')[0],
      legacyRole: 'Super Admin',
      roleId: superAdminRole?.id,
      isVerifiedEmail: true,
      isVerifiedMobile: true,
      status: 'Active',
    },
  });
}

async function main() {
  console.log('Seeding Iran Account database...');
  await seedRoles();
  await seedFormulas();
  await seedSiteSettings();
  await seedGames();
  await seedSuperAdmin();
  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
