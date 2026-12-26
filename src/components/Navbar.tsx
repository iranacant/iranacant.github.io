import React, { useState, useEffect } from 'react';
import {
  Menu,
  X,
  LogIn,
  UserPlus,
  Search,
  Home,
  Calculator,
  ShieldCheck,
  MessageSquare,
  HelpCircle,
  Activity,
  Bell,
  Sliders,
  Globe,
  Moon,
  Sun,
  Lock,
  Palette,
  Check,
  Bot,
  ListFilter,
} from 'lucide-react';
import SiteLogo from './SiteLogo';
import FantasyAvatar from './FantasyAvatar';
import { DESIGN_STYLES, usesMaterialHeader, type DesignStyle } from '../lib/designStyles';
import { gamesList } from '../gamesData';

const GAME_ALIASES: Record<string, string> = {
  'کلش': 'Clash of Clans',
  'کلش اف کلنز': 'Clash of Clans',
  'کلش رویال': 'Clash Royale',
  'کالاف': 'Call of Duty',
  'کالاف دیوتی': 'Call of Duty',
  'کالاف موبایل': 'Call of Duty: Mobile',
  'ای فوتبال': 'eFootball',
  'ای‌فوتبال': 'eFootball',
  'فیفا': 'EA Sports FC 26',
  'ماینکرفت': 'Minecraft',
  'پابجی': 'PUBG',
  'فورتنایت': 'Fortnite',
  'والورانت': 'Valorant',
  'کانتر': 'Counter-Strike 2',
  'کانتر استرایک': 'Counter-Strike 2',
  'لیگ': 'League of Legends',
  'دوتا': 'Dota 2',
  'جی تی ای': 'GTA V',
  'جی‌تی‌ای': 'GTA V',
  'راست': 'Rust',
  'رابلوکس': 'Roblox',
  'براول': 'Brawl Stars',
  'فری فایر': 'Free Fire',
  'جنسین': 'Genshin Impact',
  'اورواچ': 'Overwatch 2',
  'اپکس': 'Apex Legends',
};

const CATEGORY_ALIASES: Record<string, string> = {
  'تفنگی': 'FPS',
  'موبا': 'MOBA',
  'استراتژی': 'Strategy',
  'نقش آفرینی': 'RPG',
  'نقش‌آفرینی': 'RPG',
  'جهان باز': 'Sandbox',
  'جهان‌باز': 'Sandbox',
  'موبایل': 'Mobile',
  'ورزشی': 'Sports',
};

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isFarsi: boolean;
  setIsFarsi: (val: boolean) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  designStyle: DesignStyle;
  setDesignStyle: (style: DesignStyle) => void;
  userEmail: string | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  onOpenRegister?: () => void; // Extra prop for register direct click
}

function ThemeSwitch({
  isDarkMode,
  setIsDarkMode,
  isFarsi,
}: {
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  isFarsi: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDarkMode}
      aria-label={isFarsi ? 'تغییر حالت روز و شب' : 'Toggle day and night mode'}
      title={isFarsi ? (isDarkMode ? 'حالت شب' : 'حالت روز') : isDarkMode ? 'Night mode' : 'Day mode'}
      onClick={() => setIsDarkMode(!isDarkMode)}
      dir="ltr"
      className="theme-switch relative flex h-9 w-[68px] shrink-0 items-center justify-between rounded-full px-1.5"
    >
      <Sun className="theme-switch-icon theme-switch-sun h-4 w-4" />
      <Moon className="theme-switch-icon theme-switch-moon h-4 w-4" />
      <span aria-hidden="true" className="theme-switch-knob" />
    </button>
  );
}

export default function Navbar({
  currentTab,
  setCurrentTab,
  isFarsi,
  setIsFarsi,
  isDarkMode,
  setIsDarkMode,
  designStyle,
  setDesignStyle,
  userEmail,
  onLogout,
  onOpenLogin,
  onOpenRegister,
}: NavbarProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profile, setProfile] = useState<any>(null);
  const [scrolled, setScrolled] = useState(false);
  const [styleMenuOpen, setStyleMenuOpen] = useState(false);
  const [navQuery, setNavQuery] = useState('');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [activeNavFilter, setActiveNavFilter] = useState<'all' | 'Reviewed' | 'Open' | 'Closed'>(() => {
    try {
      const saved = sessionStorage.getItem('homeStatusFilter');
      return saved === 'Reviewed' || saved === 'Open' || saved === 'Closed' ? saved : 'all';
    } catch {
      return 'all';
    }
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isDrawerOpen]);

  useEffect(() => {
    if (!styleMenuOpen && !filterMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setStyleMenuOpen(false);
        setFilterMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [styleMenuOpen, filterMenuOpen]);

  // Fetch user profile info on mount or login
  useEffect(() => {
    if (!userEmail) {
      setProfile(null);
      return;
    }
    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/users/${userEmail}/profile`);
        if (res.ok) {
          setProfile(await res.json());
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, [userEmail]);

  // Hamburger drawer navigation list, fully categorized
  const categories = [
    {
      title: isFarsi ? 'کارهایی که اینجاست' : 'What you can do',
      items: [
        { id: 'home', label: isFarsi ? 'خانه' : 'Home', icon: Home },
        { id: 'valuation', label: isFarsi ? 'قیمت اکانت' : 'Account price', icon: Calculator },
        { id: 'escrow', label: isFarsi ? 'واسطه معامله' : 'Middleman', icon: ShieldCheck },
        { id: 'chatbot', label: isFarsi ? 'وقت هماهنگی' : 'Pick a time', icon: MessageSquare },
        { id: 'ai', label: isFarsi ? 'هوش مصنوعی' : 'AI assistant', icon: Bot },
      ],
    },
    {
      title: isFarsi ? 'راهنما و پشتیبانی' : 'Help',
      items: [
        { id: 'status', label: isFarsi ? 'سایت بالا هست؟' : 'Is the site up?', icon: Activity },
        { id: 'support', label: isFarsi ? 'حرف بزنیم' : 'Talk to us', icon: HelpCircle },
        { id: 'faq', label: isFarsi ? 'سؤال‌های رایج' : 'Common questions', icon: HelpCircle },
        { id: 'rules', label: isFarsi ? 'قانون کار' : 'House rules', icon: HelpCircle },
      ],
    },
    {
      title: isFarsi ? 'حساب من' : 'My account',
      items: [
        { id: 'profile', label: isFarsi ? 'حساب من' : 'My account', icon: Sliders },
        { id: 'notifications', label: isFarsi ? 'خبرها' : 'News', icon: Bell },
      ],
    },
  ];

  const primaryNav = [
    { id: 'home', label: isFarsi ? 'خانه' : 'Home', icon: Home },
    { id: 'valuation', label: isFarsi ? 'قیمت' : 'Price', icon: Calculator },
    { id: 'escrow', label: isFarsi ? 'واسطه' : 'Middleman', icon: ShieldCheck },
    { id: 'support', label: isFarsi ? 'ارتباط با ما' : 'Contact Us', icon: HelpCircle },
  ];

  const handleItemClick = (tabId: string) => {
    setCurrentTab(tabId);
    setIsDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const raw = navQuery.trim();
    if (!raw) return;
    const q = raw.toLowerCase();
    const alias =
      GAME_ALIASES[raw] || Object.entries(GAME_ALIASES).find(([key]) => raw.includes(key))?.[1] || '';
    const categoryAlias =
      CATEGORY_ALIASES[raw] || Object.entries(CATEGORY_ALIASES).find(([key]) => raw.includes(key))?.[1] || '';
    const game =
      gamesList.find((g) => g.name.toLowerCase() === alias.toLowerCase()) ||
      gamesList.find((g) => g.name.toLowerCase().includes(q)) ||
      gamesList.find((g) => g.id.toLowerCase() === q);
    if (game) {
      sessionStorage.setItem('valuationCategory', game.category);
      setNavQuery('');
      handleItemClick('valuation');
      return;
    }
    if (categoryAlias) {
      sessionStorage.setItem('valuationCategory', categoryAlias);
      setNavQuery('');
      handleItemClick('valuation');
      return;
    }
    sessionStorage.setItem('homeSearch', raw);
    setFilterMenuOpen(false);
    setNavQuery('');
    const fire = () => {
      window.dispatchEvent(new CustomEvent('home-search', { detail: raw }));
      document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (currentTab === 'home') fire();
    else {
      handleItemClick('home');
      window.setTimeout(fire, 300);
    }
  };

  const handleNavFilter = (status: 'all' | 'Reviewed' | 'Open' | 'Closed') => {
    setFilterMenuOpen(false);
    setActiveNavFilter(status);
    if (status === 'all') sessionStorage.removeItem('homeStatusFilter');
    else sessionStorage.setItem('homeStatusFilter', status);
    const fire = () => {
      window.dispatchEvent(new CustomEvent('home-status-filter', { detail: status }));
      window.setTimeout(
        () => document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        140,
      );
    };
    if (currentTab === 'home') fire();
    else {
      handleItemClick('home');
      window.setTimeout(fire, 300);
    }
  };

  // Filter items in the drawer based on search query
  const filteredCategories = categories
    .map((cat) => ({
      ...cat,
      items: cat.items.filter((item) => item.label.toLowerCase().includes(searchQuery.toLowerCase())),
    }))
    .filter((cat) => cat.items.length > 0);

  return (
    <>
      <header
        dir={isFarsi ? 'rtl' : 'ltr'}
        className="site-header sticky top-0 z-50 w-full text-slate-800 dark:text-slate-100"
      >
        <div className="site-stripes h-1.5 w-full retro-stripes" />
        <div
          className={`site-header-bar border-b border-slate-200/70 bg-white/80 backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#0b1118]/85 ${
            scrolled
              ? 'shadow-[0_14px_40px_-20px_rgba(15,23,42,0.55)] dark:shadow-[0_14px_40px_-20px_rgba(0,0,0,0.7)]'
              : 'shadow-[0_10px_35px_-26px_rgba(15,23,42,0.35)]'
          }`}
        >
          <div className={`site-topbar relative z-50 mx-auto flex max-w-7xl items-center gap-1.5 px-3 py-2.5 sm:gap-3 sm:px-6 ${scrolled ? 'is-scrolled' : ''}`}>
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex min-w-0 cursor-pointer items-center gap-2 rounded-2xl px-1 py-0.5 transition hover:bg-slate-100/70 dark:hover:bg-white/5"
                onClick={() => handleItemClick('home')}
              >
                <SiteLogo size="md" showText={true} />
              </div>
            </div>

            <nav
              className="site-nav mx-auto hidden items-center gap-1.5 rounded-[1.4rem] border border-slate-200/70 bg-slate-100/70 p-1.5 shadow-inner backdrop-blur dark:border-white/10 dark:bg-white/5 lg:flex"
              aria-label={isFarsi ? 'ناوبری اصلی' : 'Primary'}
            >
              {primaryNav.map((item) => {
                const isContact = item.id === 'support';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item.id)}
                    aria-current={currentTab === item.id ? 'page' : undefined}
                    className={
                      isContact
                        ? `retro-btn inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-violet-500/30 transition-all duration-200 hover:shadow-xl hover:shadow-fuchsia-500/40 ${
                            currentTab === item.id
                              ? 'ring-2 ring-fuchsia-300/70 ring-offset-2 ring-offset-white dark:ring-offset-[#0b1118]'
                              : ''
                          }`
                        : `rounded-xl px-4 py-2.5 text-[13px] font-bold transition-all duration-200 ${
                            currentTab === item.id
                              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/30'
                              : 'text-slate-600 hover:bg-white hover:text-indigo-700 hover:shadow-sm dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                          }`
                    }
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleItemClick('ai')}
                aria-current={currentTab === 'ai' ? 'page' : undefined}
                className={`hidden items-center gap-1.5 rounded-xl px-4 py-2.5 text-[13px] font-black transition-all duration-200 xl:inline-flex ${
                  currentTab === 'ai'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/30'
                    : 'text-indigo-600 hover:bg-white hover:text-indigo-700 hover:shadow-sm dark:text-indigo-300 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                <Bot className="h-4 w-4" />
                {isFarsi ? 'هوش مصنوعی' : 'AI'}
              </button>
            </nav>

            {/* Material style: glass search bar with filter menu */}
            {usesMaterialHeader(designStyle) && (
              <form
                role="search"
                onSubmit={handleNavSearch}
                className="nav-search relative mx-auto hidden min-w-0 flex-1 items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1 ps-3 backdrop-blur lg:flex"
              >
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  type="search"
                  value={navQuery}
                  onChange={(e) => setNavQuery(e.target.value)}
                  placeholder={isFarsi ? 'جستجوی بازی، اکانت، واسطه...' : 'Search games, accounts, middleman...'}
                  aria-label={isFarsi ? 'جستجوی بازی، اکانت یا واسطه' : 'Search games, accounts, or middleman'}
                  className="h-9 min-w-0 flex-1 bg-transparent text-xs font-medium text-slate-700 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => setFilterMenuOpen((v) => !v)}
                  aria-expanded={filterMenuOpen}
                  aria-haspopup="menu"
                  aria-label={isFarsi ? 'فیلتر درخواست‌ها' : 'Filter requests'}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-fuchsia-500 dark:hover:text-white"
                >
                  <ListFilter className="h-4 w-4" />
                </button>
                {filterMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setFilterMenuOpen(false)} />
                    <div
                      role="menu"
                      className="absolute end-0 top-full z-50 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-slate-900"
                    >
                      <p className="px-2 pb-1 pt-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500">
                        {isFarsi ? 'فیلتر وضعیت درخواست‌ها' : 'Filter request status'}
                      </p>
                      {(
                        [
                          ['all', isFarsi ? 'همه' : 'All'],
                          ['Reviewed', isFarsi ? 'قیمت خورده' : 'Priced'],
                          ['Open', isFarsi ? 'رسیده' : 'Received'],
                          ['Closed', isFarsi ? 'تمام شده' : 'Done'],
                        ] as const
                      ).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          role="menuitemradio"
                          aria-checked={activeNavFilter === value}
                          onClick={() => handleNavFilter(value)}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-start text-xs font-bold transition ${
                            activeNavFilter === value
                              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                              : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'
                          }`}
                        >
                          {label}
                          {activeNavFilter === value && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </form>
            )}

            <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Design style picker */}
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setStyleMenuOpen((v) => !v)}
                  aria-expanded={styleMenuOpen}
                  aria-haspopup="menu"
                  aria-label={isFarsi ? 'انتخاب سبک ظاهر سایت' : 'Pick the site style'}
                  className="retro-btn flex h-11 w-11 items-center justify-center rounded-2xl border-slate-200/80 bg-white/80 text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/10 dark:hover:text-white"
                  style={{ minHeight: '44px', minWidth: '44px' }}
                >
                  <Palette className="h-4.5 w-4.5 text-fuchsia-500 dark:text-fuchsia-300" />
                </button>
                {styleMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setStyleMenuOpen(false)} />
                    <div
                      role="menu"
                      dir={isFarsi ? 'rtl' : 'ltr'}
                      className="absolute end-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-slate-900"
                    >
                      <p className="px-2 pb-1 pt-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500">
                        {isFarsi ? 'سبک ظاهر سایت' : 'Site style'}
                      </p>
                      {DESIGN_STYLES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={designStyle === s.id}
                          onClick={() => {
                            setDesignStyle(s.id);
                            setStyleMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-start text-xs font-bold transition ${
                            designStyle === s.id
                              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                              : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'
                          }`}
                        >
                          <span className="min-w-0">
                            <span className="block">{isFarsi ? s.fa : s.en}</span>
                            <span className="mt-0.5 block text-[10px] font-medium text-slate-400">
                              {isFarsi ? s.descFa : s.descEn}
                            </span>
                          </span>
                          {designStyle === s.id && <Check className="h-4 w-4 shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Day / night sliding switch */}
              <div className={usesMaterialHeader(designStyle) ? 'flex shrink-0' : 'hidden shrink-0 md:flex'}>
                <ThemeSwitch isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} isFarsi={isFarsi} />
              </div>

              {/* Language Switcher always visible */}
              <button
                onClick={() => setIsFarsi(!isFarsi)}
                className="retro-btn hidden h-11 w-11 items-center justify-center rounded-2xl border-slate-200/80 bg-white/80 text-xs font-black text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 md:flex dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/10 dark:hover:text-white"
                style={{ minHeight: '44px', minWidth: '44px' }}
                aria-label={isFarsi ? 'تغییر زبان' : 'Toggle language'}
              >
                {isFarsi ? 'EN' : 'FA'}
              </button>

              <span className="mx-0.5 hidden h-6 w-px bg-slate-200 md:block dark:bg-slate-700" />

              {userEmail ? (
                /* LOGGED IN VIEW: Profile Avatar + Hamburger Menu Button */
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleItemClick('profile')}
                    className="nav-profile-pill retro-btn flex h-11 items-center justify-center gap-2 rounded-2xl border-slate-200/80 bg-white/80 px-3 font-bold text-slate-800 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/10"
                    title={isFarsi ? 'مشاهده پروفایل' : 'View Profile'}
                  >
                    {profile?.avatar && /^https?:\/\//.test(profile.avatar) ? (
                      <img src={profile.avatar} alt="" className="h-7 w-7 rounded-full object-cover" />
                    ) : profile?.avatar ? (
                      <span className="text-sm font-black">{profile.avatar}</span>
                    ) : (
                      <FantasyAvatar
                        seed={userEmail}
                        name={profile?.username || userEmail.split('@')[0]}
                        className="h-7 w-7"
                      />
                    )}
                    <span className="text-xs font-black hidden sm:inline max-w-[100px] truncate">
                      {profile?.username || userEmail.split('@')[0]}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(true)}
                    className="retro-btn flex h-11 w-11 items-center justify-center rounded-2xl border-slate-200/80 bg-white/80 text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/10 dark:hover:text-white"
                    style={{ minHeight: '44px', minWidth: '44px' }}
                    aria-label={isFarsi ? 'باز کردن منو' : 'Open menu'}
                  >
                    <Menu className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                /* LOGGED OUT VIEW: Login and Register buttons */
                <div className="flex items-center gap-2">
                  <button
                    onClick={onOpenLogin}
                    className="nav-login-btn retro-btn flex min-h-11 items-center gap-1.5 rounded-2xl border-slate-200/80 bg-white/80 px-3.5 text-xs font-black text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/10 dark:hover:text-white"
                  >
                    <LogIn className="h-4 w-4" />
                    <span className="hidden sm:inline">{isFarsi ? 'ورود به حساب' : 'Log In'}</span>
                    <span className="sm:hidden">{isFarsi ? 'ورود' : 'In'}</span>
                  </button>
                  <button
                    onClick={onOpenLogin}
                    className="nav-cta retro-btn hidden min-h-11 items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600 px-4 text-xs font-black text-white shadow-lg shadow-fuchsia-600/30 transition hover:shadow-xl hover:shadow-fuchsia-500/40"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span className="nav-cta-long hidden whitespace-nowrap min-[360px]:inline">
                      {isFarsi ? 'ورود / ثبت‌نام' : 'Log in / Sign up'}
                    </span>
                    <span className="nav-cta-short whitespace-nowrap min-[360px]:hidden">
                      {isFarsi ? 'ورود' : 'In'}
                    </span>
                  </button>
                  <button
                    onClick={onOpenRegister || onOpenLogin}
                    className="nav-register-btn retro-btn flex min-h-11 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-3.5 text-xs font-black text-white shadow-md shadow-indigo-600/25 transition hover:shadow-lg hover:shadow-indigo-600/35"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span className="hidden sm:inline">{isFarsi ? 'ثبت‌نام' : 'Sign Up'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(true)}
                    className="retro-btn flex h-11 w-11 items-center justify-center rounded-2xl border-slate-200/80 bg-white/80 text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-indigo-400/30 dark:hover:bg-indigo-500/10 dark:hover:text-white"
                    style={{ minHeight: '44px', minWidth: '44px' }}
                    aria-label={isFarsi ? 'باز کردن منو' : 'Open menu'}
                  >
                    <Menu className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        dir={isFarsi ? 'rtl' : 'ltr'}
        aria-label={isFarsi ? 'ناوبری موبایل' : 'Mobile'}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/70 bg-white/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-12px_35px_-18px_rgba(15,23,42,0.35)] backdrop-blur-xl dark:border-white/10 dark:bg-[#0b1118]/92 lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {primaryNav.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            const isContact = item.id === 'support';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`retro-btn flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[10px] font-bold transition-all duration-200 ${
                  active
                    ? isContact
                      ? 'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/30'
                      : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${active && !isContact ? 'text-indigo-600 dark:text-indigo-300' : ''}`}
                />
                <span className="w-full truncate text-center">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* GLASSMORPHIC DRAWER MENU (Dark Theme, Blur, Animation, Categories) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[999] flex justify-end animate-fade-in">
          {/* Glass background overlay click handler */}
          <div onClick={() => setIsDrawerOpen(false)} className="absolute inset-0 bg-slate-950/50 transition-opacity" />

          {/* Drawer Panel content */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isFarsi ? 'منوی سایت' : 'Site menu'}
            className="site-drawer relative flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-s border-slate-200 bg-white p-6 text-slate-800 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            dir={isFarsi ? 'rtl' : 'ltr'}
          >
            <div className="space-y-6">
              {/* Drawer Title & Close Button */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <SiteLogo size="sm" showText={true} />
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label={isFarsi ? 'بستن منو' : 'Close menu'}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Advanced Categorized Search Input */}
              <div className="flex gap-2">
                <div className="flex min-h-11 flex-1 items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 dark:border-slate-700">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                    {isDarkMode ? (
                      <Moon className="h-4 w-4 text-indigo-400" />
                    ) : (
                      <Sun className="h-4 w-4 text-amber-500" />
                    )}
                    {isFarsi ? (isDarkMode ? 'شب' : 'روز') : isDarkMode ? 'Night' : 'Day'}
                  </span>
                  <ThemeSwitch isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} isFarsi={isFarsi} />
                </div>
                <button
                  type="button"
                  onClick={() => setIsFarsi(!isFarsi)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold dark:border-slate-700"
                >
                  <Globe className="h-4 w-4" />
                  {isFarsi ? 'English' : 'فارسی'}
                </button>
              </div>

              <div>
                <p className="mb-2 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {isFarsi ? 'سبک ظاهر سایت' : 'Site style'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DESIGN_STYLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setDesignStyle(s.id)}
                      aria-pressed={designStyle === s.id}
                      className={`flex min-h-11 flex-col items-start justify-center gap-0.5 rounded-xl border px-3 py-2 text-start text-xs font-bold transition ${
                        designStyle === s.id
                          ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-400/40 dark:bg-indigo-500/15 dark:text-indigo-200'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-white/5'
                      }`}
                    >
                      <span>{isFarsi ? s.fa : s.en}</span>
                      <span className="text-[10px] font-medium leading-4 text-slate-400">
                        {isFarsi ? s.descFa : s.descEn}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className={`absolute ${isFarsi ? 'right-3' : 'left-3'} top-3 h-4 w-4 text-slate-400`} />
                <input
                  type="text"
                  placeholder={isFarsi ? 'دنبال چه هستید؟' : 'What are you looking for?'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white ${isFarsi ? 'pr-10 pl-4' : 'pl-10 pr-4'}`}
                />
              </div>

              {/* Categorized Menu Items */}
              <div className="space-y-6 flex-1">
                {filteredCategories.map((cat, idx) => (
                  <div key={idx} className="space-y-2">
                    <p className="border-b border-slate-100 pb-1 text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:border-slate-800">
                      {cat.title}
                    </p>
                    <div className="flex flex-col gap-1">
                      {cat.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => handleItemClick(item.id)}
                            className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-start text-xs font-black transition ${
                              isActive
                                ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200'
                                : 'border-transparent text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-900'
                            }`}
                            style={{ minHeight: '44px' }}
                          >
                            <Icon
                              className={`h-4.5 w-4.5 ${isActive ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-400'}`}
                            />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Drawer Footer with logout */}
            {userEmail && (
              <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  onClick={() => {
                    onLogout();
                    setIsDrawerOpen(false);
                  }}
                  className="flex items-center justify-center gap-2.5 w-full rounded-xl border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 py-3 text-xs font-black text-red-400 transition cursor-pointer"
                  style={{ minHeight: '44px' }}
                >
                  <Lock className="h-4 w-4 text-red-400" />
                  <span>{isFarsi ? 'خروج از حساب کاربری' : 'Logout Session'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
