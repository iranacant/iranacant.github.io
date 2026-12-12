import React, { useState, useEffect } from 'react';
import { 
  Menu, X, User, LogIn, UserPlus, Search, Home, Calculator, ShieldCheck, 
  MessageSquare, HelpCircle, Activity, Bell, Sliders, Globe, Moon, Sun, Lock
} from 'lucide-react';
import SiteLogo from './SiteLogo';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isFarsi: boolean;
  setIsFarsi: (val: boolean) => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  userEmail: string | null;
  onLogout: () => void;
  onOpenLogin: () => void;
  onOpenRegister?: () => void; // Extra prop for register direct click
}

export default function Navbar({
  currentTab,
  setCurrentTab,
  isFarsi,
  setIsFarsi,
  isDarkMode,
  setIsDarkMode,
  userEmail,
  onLogout,
  onOpenLogin,
  onOpenRegister
}: NavbarProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profile, setProfile] = useState<any>(null);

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
      ]
    },
    {
      title: isFarsi ? 'راهنما و پشتیبانی' : 'Help',
      items: [
        { id: 'status', label: isFarsi ? 'سایت بالا هست؟' : 'Is the site up?', icon: Activity },
        { id: 'support', label: isFarsi ? 'حرف بزنیم' : 'Talk to us', icon: HelpCircle },
        { id: 'faq', label: isFarsi ? 'سؤال‌های رایج' : 'Common questions', icon: HelpCircle },
        { id: 'rules', label: isFarsi ? 'قانون کار' : 'House rules', icon: HelpCircle },
      ]
    },
    {
      title: isFarsi ? 'حساب من' : 'My account',
      items: [
        { id: 'profile', label: isFarsi ? 'حساب من' : 'My account', icon: Sliders },
        { id: 'notifications', label: isFarsi ? 'خبرها' : 'News', icon: Bell },
      ]
    }
  ];

  const primaryNav = [
    { id: 'home', label: isFarsi ? 'خانه' : 'Home' },
    { id: 'valuation', label: isFarsi ? 'قیمت' : 'Price' },
    { id: 'escrow', label: isFarsi ? 'واسطه' : 'Middleman' },
    { id: 'support', label: isFarsi ? 'پشتیبانی' : 'Support' },
  ];

  const handleItemClick = (tabId: string) => {
    setCurrentTab(tabId);
    setIsDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter items in the drawer based on search query
  const filteredCategories = categories.map(cat => ({
    ...cat,
    items: cat.items.filter(item => 
      item.label.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0);

  return (
    <>
      <header dir={isFarsi ? 'rtl' : 'ltr'} className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 text-slate-800 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95 dark:text-slate-100">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 relative z-50">
          
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex min-w-0 cursor-pointer items-center gap-2" onClick={() => handleItemClick('home')}>
              <SiteLogo size="md" showText={true} />
            </div>
          </div>

          <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label={isFarsi ? 'ناوبری اصلی' : 'Primary'}>
            {primaryNav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleItemClick(item.id)}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                  currentTab === item.id
                    ? 'bg-slate-100 text-slate-950 dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            
            {/* Dark/Light mode toggler always visible */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="hidden h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 md:flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              style={{ minHeight: '44px', minWidth: '44px' }}
              aria-label={isFarsi ? 'تغییر پوسته' : 'Toggle theme'}
            >
              {isDarkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-indigo-400" />}
            </button>

            {/* Language Switcher always visible */}
            <button
              onClick={() => setIsFarsi(!isFarsi)}
              className="hidden h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-xs font-black text-slate-700 transition hover:bg-slate-50 md:flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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
                  className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 font-bold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  title={isFarsi ? 'مشاهده پروفایل' : 'View Profile'}
                >
                  <span className="text-lg">{profile?.avatar || '👨‍💻'}</span>
                  <span className="text-xs font-black hidden sm:inline max-w-[100px] truncate">{profile?.username || userEmail.split('@')[0]}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
                  className="flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-black text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <LogIn className="h-4 w-4" />
                  <span className="hidden sm:inline">{isFarsi ? 'ورود به حساب' : 'Log In'}</span>
                  <span className="sm:hidden">{isFarsi ? 'ورود' : 'In'}</span>
                </button>
                <button
                  onClick={onOpenRegister || onOpenLogin}
                  className="flex min-h-11 items-center gap-1.5 rounded-xl bg-indigo-700 px-3 text-xs font-black text-white transition hover:bg-indigo-800"
                >
                  <UserPlus className="h-4 w-4" />
                  <span className="hidden sm:inline">{isFarsi ? 'ثبت‌نام' : 'Sign Up'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(true)}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  style={{ minHeight: '44px', minWidth: '44px' }}
                  aria-label={isFarsi ? 'باز کردن منو' : 'Open menu'}
                >
                  <Menu className="h-5 w-5" />
                </button>
              </div>
            )}

          </div>
        </div>
      </header>

      {/* GLASSMORPHIC DRAWER MENU (Dark Theme, Blur, Animation, Categories) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[999] flex justify-end animate-fade-in">
          {/* Glass background overlay click handler */}
          <div 
            onClick={() => setIsDrawerOpen(false)} 
            className="absolute inset-0 bg-slate-950/50 transition-opacity" 
          />

          {/* Drawer Panel content */}
          <div 
            className="relative flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-s border-slate-200 bg-white p-6 text-slate-800 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            dir={isFarsi ? 'rtl' : 'ltr'}
          >
            <div className="space-y-6">
              {/* Drawer Title & Close Button */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <SiteLogo size="sm" showText={true} />
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Advanced Categorized Search Input */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold dark:border-slate-700"
                >
                  {isDarkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4" />}
                  {isFarsi ? (isDarkMode ? 'روشن' : 'تیره') : (isDarkMode ? 'Light' : 'Dark')}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFarsi(!isFarsi)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold dark:border-slate-700"
                >
                  <Globe className="h-4 w-4" />
                  {isFarsi ? 'English' : 'فارسی'}
                </button>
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
                            <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-400'}`} />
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
