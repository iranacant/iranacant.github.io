export interface GameMetadata {
  id: string;
  name: string;
  category: string;
  platforms: string[];
  currencyName: string;
  ranks: string[];
  customAttributes: {
    name: string;
    label: string;
    labelFarsi: string;
    type: 'number' | 'boolean' | 'select';
    options?: string[];
    defaultValue: any;
    coefficient: number; // Price contribution per unit/true
  }[];
  baseValue: number; // Base USD value
}

export const gamesList: GameMetadata[] = [
  {
    id: 'cs2',
    name: 'Counter-Strike 2',
    category: 'FPS',
    platforms: ['PC'],
    currencyName: 'Steam Wallet',
    ranks: ['Silver', 'Gold Nova', 'Master Guardian', 'Legendary Eagle', 'Supreme', 'Global Elite', 'Premier 10k-15k', 'Premier 15k-20k', 'Premier 20k+'],
    baseValue: 15,
    customAttributes: [
      { name: 'hoursPlayed', label: 'Hours Played', labelFarsi: 'ساعت بازی', type: 'number', defaultValue: 150, coefficient: 0.05 },
      { name: 'knivesCount', label: 'Knives / Gloves Count', labelFarsi: 'تعداد چاقو / دستکش', type: 'number', defaultValue: 0, coefficient: 120 },
      { name: 'covertSkins', label: 'Covert (Red) Skins Count', labelFarsi: 'تعداد اسکین‌های کاورت', type: 'number', defaultValue: 2, coefficient: 18 },
      { name: 'hasPrime', label: 'Has Prime Status', labelFarsi: 'وضعیت پرایم', type: 'boolean', defaultValue: true, coefficient: 15 },
    ]
  },
  {
    id: 'valorant',
    name: 'Valorant',
    category: 'FPS',
    platforms: ['PC'],
    currencyName: 'VP (Valorant Points)',
    ranks: ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Immortal', 'Radiant'],
    baseValue: 20,
    customAttributes: [
      { name: 'vpPoints', label: 'VP Points Balance', labelFarsi: 'مقدار کوین VP', type: 'number', defaultValue: 500, coefficient: 0.01 },
      { name: 'hasHeirloom', label: 'Skins with custom finisher', labelFarsi: 'اسکین‌های فینیشردار', type: 'number', defaultValue: 3, coefficient: 22 },
      { name: 'premiumKnives', label: 'Premium Melee Skins', labelFarsi: 'چاقوهای پرمیوم', type: 'number', defaultValue: 1, coefficient: 35 },
      { name: 'hasChampionsSkin', label: 'Has Champions Exclusive Skin', labelFarsi: 'اسکین چمپیونز لیمیتد', type: 'boolean', defaultValue: false, coefficient: 45 },
    ]
  },
  {
    id: 'lol',
    name: 'League of Legends',
    category: 'MOBA',
    platforms: ['PC'],
    currencyName: 'RP (Riot Points)',
    ranks: ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Emerald', 'Diamond', 'Master', 'Grandmaster', 'Challenger'],
    baseValue: 18,
    customAttributes: [
      { name: 'level', label: 'Account Level', labelFarsi: 'سطح اکانت', type: 'number', defaultValue: 60, coefficient: 0.25 },
      { name: 'championsCount', label: 'Champions Unlocked', labelFarsi: 'تعداد چمپیون‌ها', type: 'number', defaultValue: 45, coefficient: 0.15 },
      { name: 'ultimateSkins', label: 'Ultimate / Mythic Skins', labelFarsi: 'اسکین‌های آلتیمیت و میتیک', type: 'number', defaultValue: 0, coefficient: 40 },
      { name: 'legendarySkins', label: 'Legendary Skins Count', labelFarsi: 'اسکین‌های لجندری', type: 'number', defaultValue: 4, coefficient: 12 },
    ]
  },
  {
    id: 'dota2',
    name: 'Dota 2',
    category: 'MOBA',
    platforms: ['PC'],
    currencyName: 'Steam Wallet',
    ranks: ['Herald', 'Guardian', 'Crusader', 'Archon', 'Legend', 'Ancient', 'Divine', 'Immortal'],
    baseValue: 15,
    customAttributes: [
      { name: 'mmrValue', label: 'MMR points', labelFarsi: 'امتیاز MMR', type: 'number', defaultValue: 2500, coefficient: 0.015 },
      { name: 'arcanaCount', label: 'Arcana Skins Count', labelFarsi: 'تعداد آرکانا', type: 'number', defaultValue: 1, coefficient: 28 },
      { name: 'immortalItems', label: 'Immortal Treasures/Items', labelFarsi: 'آیتم‌های ایمورتال', type: 'number', defaultValue: 15, coefficient: 1.5 },
      { name: 'hasBattlepassSkins', label: 'Exclusive Prestige Skins', labelFarsi: 'اسکین‌های انحصاری پرستیژ', type: 'boolean', defaultValue: false, coefficient: 50 },
    ]
  },
  {
    id: 'pubg',
    name: 'PUBG',
    category: 'FPS',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    currencyName: 'G-Coin',
    ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master'],
    baseValue: 12,
    customAttributes: [
      { name: 'level', label: 'Survivor Level', labelFarsi: 'لول اکانت', type: 'number', defaultValue: 80, coefficient: 0.2 },
      { name: 'progressiveSkins', label: 'Progressive Weapon Skins', labelFarsi: 'تفنگ‌های ارتقاپذیر', type: 'number', defaultValue: 0, coefficient: 85 },
      { name: 'rareOutfits', label: 'Covert Outfits Count', labelFarsi: 'لباس‌های کمیاب کاورت', type: 'number', defaultValue: 3, coefficient: 10 },
    ]
  },
  {
    id: 'pubg_mobile',
    name: 'PUBG Mobile',
    category: 'Mobile',
    platforms: ['iOS', 'Android'],
    currencyName: 'UC',
    ranks: ['Gold', 'Platinum', 'Diamond', 'Crown', 'Ace', 'Ace Master', 'Ace Dominator', 'Conqueror'],
    baseValue: 10,
    customAttributes: [
      { name: 'level', label: 'Evo Level', labelFarsi: 'سطح اکانت (لول)', type: 'number', defaultValue: 65, coefficient: 0.35 },
      { name: 'ucBalance', label: 'UC Points Balance', labelFarsi: 'مقدار یوسی (UC)', type: 'number', defaultValue: 320, coefficient: 0.01 },
      { name: 'm416Glacier', label: 'M416 Glacier Level', labelFarsi: 'لول ام‌فور یخ‌زده (Glacier)', type: 'select', options: ['None', 'Lv 1', 'Lv 2', 'Lv 3', 'Lv 4', 'Max'], defaultValue: 'None', coefficient: 50 },
      { name: 'xSuits', label: 'X-Suits Count', labelFarsi: 'تعداد لباس‌های X-Suit', type: 'number', defaultValue: 0, coefficient: 75 },
    ]
  },
  {
    id: 'cod',
    name: 'Call of Duty',
    category: 'FPS',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    currencyName: 'CP (COD Points)',
    ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Crimson', 'Iridescent', 'Top 250'],
    baseValue: 25,
    customAttributes: [
      { name: 'rankLevel', label: 'Level', labelFarsi: 'سطح لول', type: 'number', defaultValue: 55, coefficient: 0.4 },
      { name: 'mw3OrB6Skins', label: 'Interstellar / Mastery Camo', labelFarsi: 'کاموی مستری (اینترستلار)', type: 'boolean', defaultValue: false, coefficient: 60 },
      { name: 'purchasedBundles', label: 'Store Bundles Count', labelFarsi: 'بسته‌های خریداری شده فروشگاه', type: 'number', defaultValue: 2, coefficient: 15 },
    ]
  },
  {
    id: 'cod_mobile',
    name: 'Call of Duty: Mobile',
    category: 'Mobile',
    platforms: ['iOS', 'Android'],
    currencyName: 'CP',
    ranks: ['Rookie', 'Veteran', 'Elite', 'Pro', 'Master', 'Grandmaster', 'Legendary'],
    baseValue: 10,
    customAttributes: [
      { name: 'level', label: 'Account Level', labelFarsi: 'لول اکانت', type: 'number', defaultValue: 150, coefficient: 0.15 },
      { name: 'mythicSkins', label: 'Mythic Guns Count', labelFarsi: 'سلاح‌های میتیک', type: 'number', defaultValue: 1, coefficient: 55 },
      { name: 'legendarySkins', label: 'Legendary Guns / Characters', labelFarsi: 'تفنگ‌های لجندری', type: 'number', defaultValue: 3, coefficient: 15 },
      { name: 'epicSkins', label: 'Epic Gun Skins Count', labelFarsi: 'تعداد اسکین‌های اپیک', type: 'number', defaultValue: 25, coefficient: 1.2 },
      { name: 'battlePassCount', label: 'Battle Pass Purchased Count', labelFarsi: 'تعداد بتل پس‌ها', type: 'number', defaultValue: 5, coefficient: 4 },
      { name: 'hasDamascus', label: 'Has Damascus Camo Unlocked', labelFarsi: 'کاموی دمشق (Damascus)', type: 'boolean', defaultValue: false, coefficient: 45 },
    ]
  },
  {
    id: 'fortnite',
    name: 'Fortnite',
    category: 'FPS',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'iOS', 'Android'],
    currencyName: 'V-Bucks',
    ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Elite', 'Champion', 'Unreal'],
    baseValue: 15,
    customAttributes: [
      { name: 'skinsCount', label: 'Total Skins Count', labelFarsi: 'تعداد کل اسکین‌ها', type: 'number', defaultValue: 35, coefficient: 1.2 },
      { name: 'vbucks', label: 'V-Bucks Balance', labelFarsi: 'مقدار وی‌باکس', type: 'number', defaultValue: 1000, coefficient: 0.008 },
      { name: 'hasBlackKnight', label: 'Has Black Knight / OG Skin', labelFarsi: 'اسکین بلک نایت (OG)', type: 'boolean', defaultValue: false, coefficient: 180 },
      { name: 'hasTravisScott', label: 'Has Travis Scott Skin', labelFarsi: 'اسکین تراویس اسکات', type: 'boolean', defaultValue: false, coefficient: 65 },
    ]
  },
  {
    id: 'apex_legends',
    name: 'Apex Legends',
    category: 'FPS',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch'],
    currencyName: 'Apex Coins',
    ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Apex Predator'],
    baseValue: 20,
    customAttributes: [
      { name: 'level', label: 'Account Level', labelFarsi: 'سطح اکانت (لول)', type: 'number', defaultValue: 120, coefficient: 0.15 },
      { name: 'heirlooms', label: 'Heirlooms Count', labelFarsi: 'تعداد هیرلوم‌ها', type: 'number', defaultValue: 0, coefficient: 95 },
      { name: 'legendaryItems', label: 'Legendary Items Count', labelFarsi: 'تعداد آیتم‌های لجندری', type: 'number', defaultValue: 12, coefficient: 2 },
    ]
  },
  {
    id: 'rainbow_six',
    name: 'Rainbow Six Siege',
    category: 'FPS',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    currencyName: 'R6 Credits',
    ranks: ['Copper', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Emerald', 'Diamond', 'Champions'],
    baseValue: 22,
    customAttributes: [
      { name: 'level', label: 'Clearance Level', labelFarsi: 'سطح اکانت', type: 'number', defaultValue: 90, coefficient: 0.25 },
      { name: 'glacierSkins', label: 'Glacier Camo Count', labelFarsi: 'اسکین گلیشر', type: 'number', defaultValue: 0, coefficient: 200 },
      { name: 'blackIceSkins', label: 'Black Ice Skins Count', labelFarsi: 'تعداد اسکین‌های بلک آیس', type: 'number', defaultValue: 4, coefficient: 8 },
    ]
  },
  {
    id: 'overwatch_2',
    name: 'Overwatch 2',
    category: 'FPS',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch'],
    currencyName: 'Overwatch Coins',
    ranks: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master', 'Grandmaster', 'Top 500'],
    baseValue: 15,
    customAttributes: [
      { name: 'goldenWeapons', label: 'Golden Weapons Count', labelFarsi: 'سلاح‌های طلایی', type: 'number', defaultValue: 2, coefficient: 15 },
      { name: 'mythicSkins', label: 'Mythic Skins Count', labelFarsi: 'اسکین‌های میتیک', type: 'number', defaultValue: 0, coefficient: 40 },
      { name: 'hasPinkMercy', label: 'Has Pink Mercy Skin (OG)', labelFarsi: 'اسکین پینک مرسی', type: 'boolean', defaultValue: false, coefficient: 80 },
    ]
  },
  {
    id: 'rust',
    name: 'Rust',
    category: 'Sandbox',
    platforms: ['PC'],
    currencyName: 'Steam Market',
    ranks: ['No Rank (Hours Tracked)'],
    baseValue: 18,
    customAttributes: [
      { name: 'hours', label: 'Rust Hours', labelFarsi: 'ساعت بازی راست', type: 'number', defaultValue: 400, coefficient: 0.04 },
      { name: 'hasOgSkins', label: 'Has Big Grin or Alien Relic', labelFarsi: 'اسکین بیگ‌گرین یا الین‌رلیک', type: 'boolean', defaultValue: false, coefficient: 150 },
    ]
  },
  {
    id: 'eft',
    name: 'Escape from Tarkov',
    category: 'FPS',
    platforms: ['PC'],
    currencyName: 'Roubles',
    ranks: ['Standard Edition', 'Left Behind', 'Prepare for Escape', 'Edge of Darkness', 'The Unheard Edition'],
    baseValue: 40,
    customAttributes: [
      { name: 'stashValue', label: 'Stash Value (Roubles in Millions)', labelFarsi: 'ارزش استش (به میلیون روبل)', type: 'number', defaultValue: 15, coefficient: 2 },
      { name: 'characterLevel', label: 'Character Level', labelFarsi: 'لول کاراکتر', type: 'number', defaultValue: 25, coefficient: 1.5 },
      { name: 'kappaUnlocked', label: 'Kappa Container Unlocked', labelFarsi: 'کانتینر کاپا آنلاک', type: 'boolean', defaultValue: false, coefficient: 130 },
    ]
  },
  {
    id: 'fc26',
    name: 'EA Sports FC 26',
    category: 'Sports',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    currencyName: 'FC Coins',
    ranks: ['Div 10', 'Div 5', 'Div 3', 'Div 1', 'Elite Division'],
    baseValue: 20,
    customAttributes: [
      { name: 'coins', label: 'FUT Coins Balance (Millions)', labelFarsi: 'سکه آلتیمیت تیم (به میلیون)', type: 'number', defaultValue: 0.5, coefficient: 40 },
      { name: 'untradeableSquad', label: 'Squad Rating (Untradeable)', labelFarsi: 'ریتینگ کل ترکیب تیم', type: 'number', defaultValue: 88, coefficient: 2.5 },
    ]
  },
  {
    id: 'gta_v',
    name: 'GTA V',
    category: 'Sandbox',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    currencyName: 'GTA Dollars',
    ranks: ['Level 0-100', 'Level 100-300', 'Level 300+'],
    baseValue: 10,
    customAttributes: [
      { name: 'cashInBank', label: 'Banked Cash (Millions)', labelFarsi: 'پول بانکی (به میلیون دلار بازی)', type: 'number', defaultValue: 10, coefficient: 3 },
      { name: 'propertiesUnlocked', label: 'Owned Businesses Count', labelFarsi: 'کسب‌وکارها و املاک', type: 'number', defaultValue: 5, coefficient: 4 },
    ]
  },
  {
    id: 'rdr2',
    name: 'Red Dead Redemption 2',
    category: 'Sandbox',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    currencyName: 'RDO Gold Bars',
    ranks: ['Level 0-50', 'Level 50-150', 'Level 150+'],
    baseValue: 12,
    customAttributes: [
      { name: 'goldBars', label: 'Gold Bars Count', labelFarsi: 'تعداد شمش‌های طلا', type: 'number', defaultValue: 25, coefficient: 0.8 },
      { name: 'characterLevel', label: 'Online Rank', labelFarsi: 'لول بخش آنلاین', type: 'number', defaultValue: 45, coefficient: 0.3 },
    ]
  },
  {
    id: 'wow',
    name: 'World of Warcraft',
    category: 'RPG',
    platforms: ['PC'],
    currencyName: 'Gold',
    ranks: ['Standard Account', 'Rare Mounts Collector', 'Mythic Raider', 'Gladiator Account'],
    baseValue: 30,
    customAttributes: [
      { name: 'goldCoins', label: 'Wow Gold (K)', labelFarsi: 'طلا درون بازی (به هزار گولد)', type: 'number', defaultValue: 100, coefficient: 0.12 },
      { name: 'ilvlCharacter', label: 'Primary Character Item Level', labelFarsi: 'لول آیتم کاراکتر اصلی', type: 'number', defaultValue: 500, coefficient: 0.4 },
      { name: 'rareMounts', label: 'Rare Mounts Count', labelFarsi: 'تعداد مانت‌های کمیاب', type: 'number', defaultValue: 3, coefficient: 15 },
    ]
  },
  {
    id: 'diablo_iv',
    name: 'Diablo IV',
    category: 'RPG',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    currencyName: 'Gold',
    ranks: ['Standard', 'Seasonal Level 100', 'Hardcore Master'],
    baseValue: 20,
    customAttributes: [
      { name: 'maxLevelChars', label: 'Lv 100 Characters Count', labelFarsi: 'تعداد کاراکتر لول ۱۰۰', type: 'number', defaultValue: 1, coefficient: 30 },
      { name: 'uberUniques', label: 'Uber Unique Items Count', labelFarsi: 'آیتم‌های اوبر یونیک', type: 'number', defaultValue: 0, coefficient: 45 },
    ]
  },
  {
    id: 'genshin',
    name: 'Genshin Impact',
    category: 'RPG',
    platforms: ['PC', 'PlayStation', 'iOS', 'Android'],
    currencyName: 'Primogems',
    ranks: ['AR 1-40', 'AR 41-55', 'AR 56-60'],
    baseValue: 15,
    customAttributes: [
      { name: 'adventureRank', label: 'Adventure Rank (AR)', labelFarsi: 'لول ادونچر رنک (AR)', type: 'number', defaultValue: 55, coefficient: 0.8 },
      { name: 'fiveStarsCount', label: '5-Star Characters + Weapons', labelFarsi: 'کاراکتر + سلاح ۵ ستاره', type: 'number', defaultValue: 12, coefficient: 8 },
      { name: 'hasConstellationSix', label: 'Has C6 Five-Star Character', labelFarsi: 'کاراکتر ۵ ستاره فول C6', type: 'boolean', defaultValue: false, coefficient: 120 },
    ]
  },
  {
    id: 'starrail',
    name: 'Honkai Star Rail',
    category: 'RPG',
    platforms: ['PC', 'PlayStation', 'iOS', 'Android'],
    currencyName: 'Stellar Jades',
    ranks: ['TL 1-50', 'TL 51-65', 'TL 66-70'],
    baseValue: 15,
    customAttributes: [
      { name: 'trailblazeLevel', label: 'Trailblaze Level', labelFarsi: 'لول تریل‌بلیز اکانت', type: 'number', defaultValue: 60, coefficient: 0.7 },
      { name: 'fiveStarsCount', label: '5-Star Characters & LCs', labelFarsi: 'تعداد چتر و مخروط ۵ ستاره', type: 'number', defaultValue: 10, coefficient: 7.5 },
    ]
  },
  {
    id: 'minecraft',
    name: 'Minecraft',
    category: 'Sandbox',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'iOS', 'Android'],
    currencyName: 'Minecoins',
    ranks: ['Standard Edition', 'Migrated Capes Collector', 'VIP Account', 'Hypixel High Rank'],
    baseValue: 10,
    customAttributes: [
      { name: 'hasOgCapes', label: 'Has Minecon Capes (Rare)', labelFarsi: 'شنل ماینکون قدیمی (کمیاب)', type: 'boolean', defaultValue: false, coefficient: 280 },
      { name: 'hypixelLevel', label: 'Hypixel Server Level', labelFarsi: 'لول سرور Hypixel', type: 'number', defaultValue: 20, coefficient: 0.5 },
    ]
  },
  {
    id: 'roblox',
    name: 'Roblox',
    category: 'Sandbox',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'iOS', 'Android'],
    currencyName: 'Robux',
    ranks: ['Roblox Account', 'Developer Profile', 'Dominus Owner', 'High Worth Account'],
    baseValue: 12,
    customAttributes: [
      { name: 'robuxBalance', label: 'Robux Balance', labelFarsi: 'مقدار روباکس اکانت', type: 'number', defaultValue: 100, coefficient: 0.007 },
      { name: 'limitedItemsValue', label: 'Limited Items RAP (thousands)', labelFarsi: 'ارزش آیتم‌های لیمیتد RAP (هزار)', type: 'number', defaultValue: 0, coefficient: 6 },
    ]
  },
  {
    id: 'clash_royale',
    name: 'Clash Royale',
    category: 'Strategy',
    platforms: ['iOS', 'Android'],
    currencyName: 'Gems',
    ranks: ['Arena 1-10', 'Arena 11-20', 'Challenger', 'Master', 'Champion', 'Ultimate Champion'],
    baseValue: 8,
    customAttributes: [
      { name: 'level', label: 'King Tower Level', labelFarsi: 'لول کینگ تاور', type: 'number', defaultValue: 13, coefficient: 3 },
      { name: 'maxCards', label: 'Max Level Cards Count', labelFarsi: 'کارت‌های مکس لول', type: 'number', defaultValue: 10, coefficient: 4.5 },
      { name: 'evoCards', label: 'Evolved Cards Count', labelFarsi: 'تعداد کارت‌های اوولوشن', type: 'number', defaultValue: 2, coefficient: 15 },
    ]
  },
  {
    id: 'clash_of_clans',
    name: 'Clash of Clans',
    category: 'Strategy',
    platforms: ['iOS', 'Android'],
    currencyName: 'Gems',
    ranks: ['Town Hall 10', 'Town Hall 11', 'Town Hall 12', 'Town Hall 13', 'Town Hall 14', 'Town Hall 15', 'Town Hall 16'],
    baseValue: 12,
    customAttributes: [
      { name: 'townHallLevel', label: 'Town Hall Level', labelFarsi: 'سطح تاون هال', type: 'number', defaultValue: 14, coefficient: 20 },
      { name: 'heroLevelsCombined', label: 'Combined Hero Levels', labelFarsi: 'مجموع لول هیروها', type: 'number', defaultValue: 150, coefficient: 0.6 },
      { name: 'wallRatio', label: 'Maxed Walls Percentage', labelFarsi: 'درصد دیوارهای مکس', type: 'number', defaultValue: 80, coefficient: 0.4 },
    ]
  },
  {
    id: 'brawl_stars',
    name: 'Brawl Stars',
    category: 'Mobile',
    platforms: ['iOS', 'Android'],
    currencyName: 'Gems',
    ranks: ['Bronze', 'Silver', 'Gold', 'Diamond', 'Mythic', 'Legendary', 'Masters'],
    baseValue: 8,
    customAttributes: [
      { name: 'trophies', label: 'Trophies Count', labelFarsi: 'تعداد کاپ‌ها (Trophies)', type: 'number', defaultValue: 12000, coefficient: 0.0035 },
      { name: 'legendaryBrawlers', label: 'Legendary Brawlers Count', labelFarsi: 'براولرهای لجندری', type: 'number', defaultValue: 2, coefficient: 12 },
    ]
  },
  {
    id: 'free_fire',
    name: 'Free Fire',
    category: 'Mobile',
    platforms: ['iOS', 'Android'],
    currencyName: 'Diamonds',
    ranks: ['Gold', 'Platinum', 'Diamond', 'Heroic', 'Grandmaster'],
    baseValue: 8,
    customAttributes: [
      { name: 'level', label: 'Account level', labelFarsi: 'لول اکانت', type: 'number', defaultValue: 50, coefficient: 0.25 },
      { name: 'hasEvoGun', label: 'Has Evolution Gun Skins', labelFarsi: 'تفنگ‌های تکاملی (Evo Guns)', type: 'boolean', defaultValue: false, coefficient: 55 },
    ]
  },
  {
    id: 'mobile_legends',
    name: 'Mobile Legends',
    category: 'Mobile',
    platforms: ['iOS', 'Android'],
    currencyName: 'Diamonds',
    ranks: ['Warrior', 'Elite', 'Master', 'Grandmaster', 'Epic', 'Legend', 'Mythic', 'Mythical Glory'],
    baseValue: 10,
    customAttributes: [
      { name: 'skins', label: 'Total Skins Owned', labelFarsi: 'تعداد اسکین‌ها', type: 'number', defaultValue: 30, coefficient: 1.1 },
      { name: 'hasCollectorSkin', label: 'Has Collector / Legend Skin', labelFarsi: 'اسکین کالکتور یا لجند', type: 'boolean', defaultValue: false, coefficient: 60 },
    ]
  },
  {
    id: 'war_thunder',
    name: 'War Thunder',
    category: 'Sandbox',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    currencyName: 'Golden Eagles',
    ranks: ['Rank I-III', 'Rank IV-V', 'Rank VI-VII', 'Top Tier Account'],
    baseValue: 20,
    customAttributes: [
      { name: 'premiumVehicles', label: 'Premium Vehicles Count', labelFarsi: 'خودروها/هواپیماهای پرمیوم', type: 'number', defaultValue: 1, coefficient: 24 },
      { name: 'unlockedTopTiers', label: 'Top Tier Vehicles Unlocked', labelFarsi: 'تعداد وسیله‌های تاپ‌تیر آزاد شده', type: 'number', defaultValue: 0, coefficient: 40 },
    ]
  },
  {
    id: 'warframe',
    name: 'Warframe',
    category: 'RPG',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Nintendo Switch'],
    currencyName: 'Platinum',
    ranks: ['MR 0-10', 'MR 11-20', 'MR 21-30', 'MR Legend'],
    baseValue: 15,
    customAttributes: [
      { name: 'masteryRank', label: 'Mastery Rank (MR)', labelFarsi: 'رنک مستری (MR)', type: 'number', defaultValue: 12, coefficient: 2.2 },
      { name: 'primeWarframes', label: 'Prime Warframes Unlocked', labelFarsi: 'تعداد فریم‌های پرایم', type: 'number', defaultValue: 4, coefficient: 12 },
    ]
  },
  {
    id: 'efootball',
    name: 'eFootball',
    category: 'Sports',
    platforms: ['Android', 'iOS', 'PlayStation', 'Xbox', 'PC'],
    currencyName: 'eFootball Coins',
    ranks: ['Division 10', 'Division 9', 'Division 8', 'Division 7', 'Division 6', 'Division 5', 'Division 4', 'Division 3', 'Division 2', 'Division 1'],
    baseValue: 10,
    customAttributes: [
      { name: 'teamStrength', label: 'Team Strength Rating', labelFarsi: 'قدرت تیمی (Team Strength)', type: 'number', defaultValue: 3000, coefficient: 0.05 },
      { name: 'epicPlayers', label: 'Epic Players Count', labelFarsi: 'تعداد بازیکنان Epic', type: 'number', defaultValue: 5, coefficient: 12 },
      { name: 'legendPlayers', label: 'Legendary Players Count', labelFarsi: 'تعداد بازیکنان Legendary', type: 'number', defaultValue: 8, coefficient: 4 },
      { name: 'gpPoints', label: 'GP Points Balance', labelFarsi: 'میزان جی‌پی (GP)', type: 'number', defaultValue: 50000, coefficient: 0.0001 },
      { name: 'coins', label: 'eFootball Coins', labelFarsi: 'مقدار کوین ای‌فوتبال', type: 'number', defaultValue: 250, coefficient: 0.04 },
    ]
  }
];

export function calculateRealGamePrice(
  gameId: string,
  rank: string,
  attributes: Record<string, any>
): { min: number; avg: number; max: number; confidence: number; reasons: string[] } {
  const game = gamesList.find(g => g.id === gameId);
  if (!game) {
    return { min: 40, avg: 50, max: 65, confidence: 90, reasons: ['Unknown game, fallbacked to generic rules'] };
  }

  let price = game.baseValue;
  const reasons: string[] = [];

  // 1. Rank Multiplier
  const rankIndex = game.ranks.indexOf(rank);
  if (rankIndex !== -1) {
    const rankWeight = (rankIndex + 1) * (game.baseValue * 0.25);
    price += rankWeight;
    reasons.push(`رنک "${rank}" ارزش اکانت را تا $${rankWeight.toFixed(1)} دلار ارتقا داد.`);
  }

  // 2. Custom Attributes coefficients
  game.customAttributes.forEach(attr => {
    const val = attributes[attr.name] !== undefined ? attributes[attr.name] : attr.defaultValue;
    if (attr.type === 'number') {
      const numVal = Number(val);
      if (numVal > 0) {
        const valueAdded = numVal * attr.coefficient;
        price += valueAdded;
        reasons.push(`${attr.labelFarsi}: ${numVal} (+$${valueAdded.toFixed(1)})`);
      }
    } else if (attr.type === 'boolean') {
      const boolVal = !!val;
      if (boolVal) {
        price += attr.coefficient;
        reasons.push(`فعال بودن ${attr.labelFarsi} (+$${attr.coefficient.toFixed(1)})`);
      }
    } else if (attr.type === 'select') {
      const selVal = String(val);
      if (selVal && selVal !== 'None') {
        price += attr.coefficient;
        reasons.push(`گزینه انتخاب شده ${attr.labelFarsi}: ${selVal} (+$${attr.coefficient.toFixed(1)})`);
      }
    }
  });

  // Calculate stats
  const avg = Math.round(price);
  const min = Math.round(price * 0.88);
  const max = Math.round(price * 1.15);
  // Confidence scales slightly with attribute counts
  const filledAttrs = Object.keys(attributes).length;
  const confidence = Math.min(98, 85 + filledAttrs * 2);

  return { min, avg, max, confidence, reasons };
}
