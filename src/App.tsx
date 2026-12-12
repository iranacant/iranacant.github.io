import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Valuation from './components/Valuation';
import SupportTickets from './components/SupportTickets';
import Dashboards from './components/Dashboards';
import Escrow from './components/Escrow';
import Chatbot from './components/Chatbot';
import StatusPage from './components/StatusPage';
import UserProfile from './components/UserProfile';
import AdminPanel from './components/AdminPanel';
import EscrowCaseView from './components/EscrowCaseView';
import { PricingFormulas } from './types';
import { ValuationTicket } from './data';
import { isAdminPath, isAdminRole, sitePath } from './lib/auth';
import { PAGES_ADMIN } from './lib/static-api';
import GoogleAuthButton from './components/GoogleAuthButton';
import { ShieldCheck, Lock, Compass, Languages, Laptop, Search, Sparkles, X, FileText, Sliders, Activity } from 'lucide-react';

export default function App() {
  // Global View Settings
  const [currentTab, setCurrentTab] = useState<string>('home'); // Now defaults to the stunning new Home Page!
  const [activeCaseId, setActiveCaseId] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/cases\/([A-Za-z0-9-]+)/);
    return match ? match[1] : null;
  });
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return isAdminPath();
  });

  useEffect(() => {
    const handleLocationChange = () => {
      setIsAdminRoute(isAdminPath());
      const match = window.location.pathname.match(/^\/cases\/([A-Za-z0-9-]+)/);
      setActiveCaseId(match ? match[1] : null);
    };
    window.addEventListener('popstate', handleLocationChange);
    const originalPushState = window.history.pushState;
    window.history.pushState = function(...args) {
      const result = originalPushState.apply(this, args);
      handleLocationChange();
      return result;
    };
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.history.pushState = originalPushState;
    };
  }, []);

  const [isFarsi, setIsFarsi] = useState<boolean>(() => {
    const saved = localStorage.getItem('isFarsi');
    return saved !== null ? saved === 'true' : true;
  });
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('isDarkMode');
    return saved !== null ? saved === 'true' : true;
  }); // Elegant deep-slate theme by default

  // Synchronize theme with Tailwind DOM structure and save to localStorage
  useEffect(() => {
    localStorage.setItem('isDarkMode', String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Synchronize language with localStorage
  useEffect(() => {
    localStorage.setItem('isFarsi', String(isFarsi));
  }, [isFarsi]);

  // Authenticated state
  const [userEmail, setUserEmail] = useState<string | null>(() => {
    return localStorage.getItem('userEmail');
  });
  const [userRole, setUserRole] = useState<string | null>(() => {
    return localStorage.getItem('userRole');
  });
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [registerUsername, setRegisterUsername] = useState<string>('');
  const [registerMobile, setRegisterMobile] = useState<string>('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState<string>('');
  const [registerStep, setRegisterStep] = useState<1 | 2>(1);

  // Active tickets state
  const [tickets, setTickets] = useState<ValuationTicket[]>([]);

  // Command Palette & Ctrl+K Hotkey settings
  const [showCommandPalette, setShowCommandPalette] = useState<boolean>(false);
  const [cmdSearch, setCmdSearch] = useState<string>('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (currentTab !== 'faq') return;
    setCurrentTab('home');
    window.setTimeout(() => {
      document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  }, [currentTab]);

  useEffect(() => {
    if ((currentTab === 'profile' || currentTab === 'notifications' || currentTab === 'dashboard') && !userEmail) {
      setLoginError('');
      setShowLoginModal(true);
      setCurrentTab('home');
    }
    if (activeCaseId && !userEmail) {
      setLoginError('');
      setShowLoginModal(true);
    }
  }, [currentTab, userEmail, activeCaseId]);

  // Administrator pricing formula state
  const [formulas, setFormulas] = useState<PricingFormulas>({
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
  });

  // Dynamic live exchange rate (USD to Toman)
  const [usdToTomanRate, setUsdToTomanRate] = useState<number>(68500);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets');
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (e) {
      console.error('Error fetching tickets:', e);
    }
  };

  // Fetch formulas, rates, and tickets on mount and set up polling
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const resFormulas = await fetch('/api/formulas');
        if (resFormulas.ok) {
          const data = await resFormulas.json();
          setFormulas(data);
        }
      } catch (e) {
        console.error('Error fetching formulas:', e);
      }

      try {
        const resRates = await fetch('/api/rates');
        if (resRates.ok) {
          const data = await resRates.json();
          setUsdToTomanRate(data.usdToTomanRate);
        }
      } catch (e) {
        console.error('Error fetching exchange rates:', e);
      }
      
      await fetchTickets();
    };

    loadInitialData();

    // Polling interval every 3 seconds to sync messages/tickets in real time
    const interval = setInterval(fetchTickets, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) return;

    setLoginError('');

    if (isRegisterMode) {
      if (!registerUsername.trim()) {
        setLoginError(isFarsi ? 'لطفا نام کاربری را وارد کنید.' : 'Please enter a username.');
        return;
      }
      if (!registerMobile.trim()) {
        setLoginError(isFarsi ? 'لطفا شماره موبایل را وارد کنید.' : 'Please enter a mobile number.');
        return;
      }
      if (loginPassword !== registerConfirmPassword) {
        setLoginError(isFarsi ? 'کلمه عبور و تکرار آن همخوانی ندارند.' : 'Passwords do not match.');
        return;
      }
    }

    const endpoint = isRegisterMode ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegisterMode 
      ? { email: loginEmail, password: loginPassword, username: registerUsername, mobile: registerMobile }
      : { email: loginEmail, password: loginPassword };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || (isFarsi ? 'خطایی در ورود یا ثبت‌نام رخ داد.' : 'An error occurred.'));
        return;
      }

      setUserEmail(data.email);
      setUserRole(data.role);
      localStorage.setItem('userEmail', data.email);
      localStorage.setItem('userRole', data.role);
      
      const isAdmin = isAdminRole(data.role);
      if (isAdmin) {
        window.history.pushState(null, '', sitePath('/admin'));
        setIsAdminRoute(true);
      } else {
        setCurrentTab('profile');
      }

      setLoginError('');
      setShowLoginModal(false);
      setLoginEmail('');
      setLoginPassword('');
      setRegisterUsername('');
      setRegisterMobile('');
      setRegisterConfirmPassword('');
    } catch (err) {
      setLoginError(isFarsi ? 'خطا در برقراری ارتباط با سرور' : 'Connection failed to auth server.');
    }
  };

  const handleLogout = () => {
    setUserEmail(null);
    setUserRole(null);
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userRole');
    if (isAdminPath()) {
      window.history.pushState(null, '', sitePath('/'));
      setIsAdminRoute(false);
    }
    setCurrentTab('home');
  };

  // Add standard valuation certified ticket
  const handleAddValuationTicket = async (game: string, stats: string, calculatedValue: number) => {
    if (!userEmail) {
      setLoginError(isFarsi ? 'برای ثبت کارشناسی ابتدا وارد شوید.' : 'Please log in to create an appraisal.');
      setShowLoginModal(true);
      return;
    }
    const newTicket: ValuationTicket = {
      id: `T-${Math.floor(Math.random() * 9000 + 1000)}`,
      userEmail,
      game,
      status: 'Reviewed',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      details: {},
      assessedValueUsd: calculatedValue,
      adminComment: isFarsi 
        ? `کارشناسی خودکار بر اساس ضرایب روز صادر گردید. اعتبار این سند از تاریخ صدور ۳۰ روز می‌باشد.`
        : `Auto-appraisal generated based on active multipliers. Document is valid for 30 days.`,
      messages: [
        {
          id: `m-${Math.random()}`,
          sender: 'admin',
          text: isFarsi
            ? `گواهی ارزیابی آنلاین شما با شناسه منحصر به فرد با موفقیت صادر شد. ارزش برآورده شده ${calculatedValue} دلار می‌باشد.`
            : `Your online appraisal certificate has been issued. Estimated valuation is $${calculatedValue}.`,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket })
      });
      fetchTickets();
    } catch (e) {
      console.error(e);
    }
  };

  // Add generic manual review ticket (Handles eFootball, CoD, and CoC manual valuations)
  const handleAddManualValuationTicket = async (payload: {
    id?: string;
    game: string;
    details: any;
    screenshotBase64: string;
    addMessage: string;
  }) => {
    if (!userEmail) {
      setShowLoginModal(true);
      return;
    }
    const newTicket: ValuationTicket = {
      id: payload.id || `T-${Math.floor(Math.random() * 9000 + 1000)}`,
      userEmail,
      game: payload.game,
      status: 'Pending_Review',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      details: payload.details,
      screenshotUrl: payload.screenshotBase64,
      messages: [
        {
          id: `m-${Math.random()}`,
          sender: 'user',
          text: payload.addMessage || (isFarsi 
            ? `من اسکرین‌شات و اطلاعات اکانت ${payload.game} خود را برای کارشناسی دستی ارسال کردم.`
            : `I have submitted my ${payload.game} account screenshot and stats for expert manual review.`),
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket })
      });
      fetchTickets();
    } catch (e) {
      console.error(e);
    }
  };

  // Legacy eFootball backward compatibility wrapper
  const handleAddEFootballTicket = (payload: {
    teamStrength: number;
    epicPlayers: number;
    legendPlayers: number;
    gpPoints: number;
    coins: number;
    screenshotBase64: string;
    addMessage: string;
  }) => {
    handleAddManualValuationTicket({
      game: 'eFootball',
      details: {
        teamStrength: payload.teamStrength,
        epicPlayers: payload.epicPlayers,
        legendPlayers: payload.legendPlayers,
        gpPoints: payload.gpPoints,
        coins: payload.coins
      },
      screenshotBase64: payload.screenshotBase64,
      addMessage: payload.addMessage
    });
  };

  // Add Escrow Ticket handler
  const handleAddEscrowTicket = async (payload: {
    phoneNumber: string;
    platform: 'Telegram' | 'Rubika';
    platformId: string;
    dealDetails: string;
    dealAmount: string;
  }) => {
    if (!userEmail) {
      setShowLoginModal(true);
      return;
    }
    try {
      // 1. Create a real case in the database
      const caseRes = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail,
          details: {
            phoneNumber: payload.phoneNumber,
            platform: payload.platform,
            platformId: payload.platformId,
            dealAmount: payload.dealAmount,
            dealDetails: payload.dealDetails
          }
        })
      });
      const caseData = await caseRes.json();
      const caseId = caseData.success && caseData.case ? caseData.case.id : `IRA-2026-${Math.floor(Math.random() * 900000 + 100000)}`;

      // 2. Create the compatible ticket with caseId included
      const newTicket: any = {
        id: `T-${Math.floor(Math.random() * 9000 + 1000)}`,
        userEmail,
        game: 'واسطه آنلاین',
        caseId: caseId, // Linked case ID!
        status: 'Pending_Review',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        details: {
          phoneNumber: payload.phoneNumber,
          platform: payload.platform,
          platformId: payload.platformId,
          dealAmount: payload.dealAmount,
          caseId: caseId
        },
        messages: [
          {
            id: `m-${Math.random()}`,
            sender: 'user',
            text: isFarsi
              ? `درخواست خدمات واسطه آنلاین ثبت شد.\nشماره پرونده واسطه‌گری: ${caseId}\nپلتفرم: ${payload.platform} (آیدی: @${payload.platformId.replace('@', '')})\nشماره تماس: ${payload.phoneNumber}\nمبلغ معامله: ${payload.dealAmount || 'نامشخص'}\nجزئیات: ${payload.dealDetails}`
              : `Escrow request registered.\nCase ID: ${caseId}\nPlatform: ${payload.platform} (ID: @${payload.platformId.replace('@', '')}).\nPhone: ${payload.phoneNumber}\nAmount: ${payload.dealAmount || 'N/A'}\nDetails: ${payload.dealDetails}`,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]
      };

      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket })
      });
      fetchTickets();
    } catch (e) {
      console.error(e);
    }
  };

  // Add Appointment Ticket handler (Trade Booking Chatbot)
  const handleAddAppointmentTicket = async (payload: {
    game: string;
    platform: 'Telegram' | 'Rubika';
    platformId: string;
    phoneNumber: string;
    preferredTime: string;
    additionalNotes: string;
  }) => {
    if (!userEmail) {
      setShowLoginModal(true);
      return;
    }
    const newTicket: ValuationTicket = {
      id: `T-${Math.floor(Math.random() * 9000 + 1000)}`,
      userEmail,
      game: 'نوبت معامله (چت‌بات)',
      status: 'Pending_Review',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      details: {
        phoneNumber: payload.phoneNumber,
        platform: payload.platform,
        platformId: payload.platformId,
        preferredTime: payload.preferredTime,
        targetGame: payload.game
      },
      messages: [
        {
          id: `m-${Math.random()}`,
          sender: 'user',
          text: isFarsi
            ? `درخواست نوبت معامله بازی ${payload.game} از طریق چت‌بات ثبت شد.\nپلتفرم هماهنگی: ${payload.platform} (آیدی: @${payload.platformId.replace('@', '')})\nشماره تماس: ${payload.phoneNumber}\nزمان پیشنهادی: ${payload.preferredTime}\nیادداشت: ${payload.additionalNotes || 'بدون یادداشت'} \nربات تلگرام و روبیکا: @iranacant_bot\nپشتیبانی تلگرام و روبیکا: @iranacant`
            : `Trade appointment for ${payload.game} registered via chatbot.\nCoordination platform: ${payload.platform} (ID: @${payload.platformId.replace('@', '')})\nPhone: ${payload.phoneNumber}\nPreferred Slot: ${payload.preferredTime}\nNotes: ${payload.additionalNotes || 'None'} \nTelegram and Rubika bot: @iranacant_bot\nTelegram and Rubika support: @iranacant`,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket })
      });
      fetchTickets();
    } catch (e) {
      console.error(e);
    }
  };

  // Add ticket from Contact page
  const handleAddContactTicket = async (subject: string, game: string, text: string) => {
    if (!userEmail) {
      setShowLoginModal(true);
      return;
    }
    const newTicket: ValuationTicket = {
      id: `T-${Math.floor(Math.random() * 9000 + 1000)}`,
      userEmail,
      game,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      details: {},
      messages: [
        {
          id: `m-${Math.random()}`,
          sender: 'user',
          text,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket })
      });
      fetchTickets();
    } catch (e) {
      console.error(e);
      setTickets((prev) => [newTicket, ...prev]);
    }
  };

  const handleAddMessageToTicket = async (ticketId: string, text: string, sender: 'user' | 'admin') => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, sender })
      });
      if (res.ok) {
        fetchTickets();
      }
    } catch (e) {
      console.error(e);
      // Local fallback
      setTickets((prev) =>
        prev.map((t) => {
          if (t.id === ticketId) {
            return {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m-${Math.random()}`,
                  sender,
                  text,
                  createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }
              ]
            };
          }
          return t;
        })
      );
    }
  };

  const handleUpdateTicketStatus = async (
    ticketId: string,
    status: 'Open' | 'Pending_Review' | 'Reviewed' | 'Closed',
    assessedValueUsd?: number,
    adminComment?: string
  ) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, assessedValueUsd, adminComment })
      });
      if (res.ok) {
        fetchTickets();
      }
    } catch (e) {
      console.error(e);
      // Local fallback
      setTickets((prev) =>
        prev.map((t) => {
          if (t.id === ticketId) {
            return {
              ...t,
              status,
              ...(assessedValueUsd !== undefined ? { assessedValueUsd } : {}),
              ...(adminComment !== undefined ? { adminComment } : {})
            };
          }
          return t;
        })
      );
    }
  };

  const handleUpdateFormulas = async (newFormulas: PricingFormulas) => {
    try {
      const res = await fetch('/api/formulas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formulas: newFormulas })
      });
      if (res.ok) {
        setFormulas(newFormulas);
      }
    } catch (e) {
      console.error(e);
      setFormulas(newFormulas);
    }
  };

  if (isAdminRoute) {
    const isAdmin = userEmail && isAdminRole(userRole);
    if (!isAdmin) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/10 via-slate-950 to-slate-950 pointer-events-none" />
          
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 relative z-10 shadow-2xl text-right animate-fade-in" dir="rtl">
            <div className="text-center mb-6">
              <span className="h-12 w-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto text-xl mb-3">
                🔒
              </span>
              <h2 className="text-sm font-black text-white">درگاه ورود اختصاصی مدیران و کارشناسان</h2>
              <p className="text-[10px] text-slate-400 mt-1">سامانه متمرکز نظارتی ایران اکانت | ایران کالیبر</p>
            </div>

            {loginError && (
              <p className="p-3 bg-red-500/15 border border-red-500/20 text-red-400 rounded-xl text-3xs font-semibold mb-4">{loginError}</p>
            )}

            <form onSubmit={async (e) => {
              e.preventDefault();
              setLoginError('');
              try {
                const res = await fetch('/api/auth/login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email: loginEmail, password: loginPassword })
                });
                const data = await res.json();
                if (!res.ok) {
                  setLoginError(data.error || 'دسترسی نامعتبر است.');
                  return;
                }
                const isAdmin = isAdminRole(data.role);
                if (!isAdmin) {
                  setLoginError('کد دسترسی شما مجاز به ورود به هسته مدیریت سامانه نیست.');
                  return;
                }
                setUserEmail(data.email);
                setUserRole(data.role || 'ADMIN');
                localStorage.setItem('userEmail', data.email);
                localStorage.setItem('userRole', data.role || 'ADMIN');
                setLoginEmail('');
                setLoginPassword('');
              } catch (err) {
                setLoginError('ارتباط با سرور برقرار نشد.');
              }
            }} className="space-y-4">
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">ایمیل سازمانی (Email):</label>
                <input
                  type="email"
                  required
                  placeholder="admin@irancaliber.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white focus:outline-none"
                  style={{ minHeight: '44px' }}
                />
              </div>

              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">کلمه عبور امنیتی (Password):</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left focus:outline-none"
                  style={{ minHeight: '44px' }}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black transition cursor-pointer"
                style={{ minHeight: '44px' }}
              >
                تایید هویت و ورود به هسته سیستم
              </button>
            </form>
            <div className="mt-4">
              <GoogleAuthButton
                isFarsi={isFarsi}
                onError={setLoginError}
                onSuccess={(data) => {
                  if (!isAdminRole(data.role)) {
                    setLoginError(isFarsi ? 'این حساب دسترسی مدیریت ندارد.' : 'This account is not an administrator.');
                    return;
                  }
                  setUserEmail(data.email);
                  setUserRole(data.role);
                  localStorage.setItem('userEmail', data.email);
                  localStorage.setItem('userRole', data.role);
                  setIsAdminRoute(true);
                }}
              />
            </div>
          </div>
        </div>
      );
    }

    return (
      <AdminPanel
        userEmail={userEmail}
        isFarsi={isFarsi}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
      />
    );
  }

  return (
    <div className={`min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#10161C] dark:text-slate-100 font-sans relative overflow-hidden lg:pb-0 ${isDarkMode ? 'dark' : ''} ${isFarsi ? 'rtl' : 'ltr'}`}>
      
      {currentTab !== 'home' && (
        <>
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />
          <div className="absolute top-[40%] right-[20%] w-[35%] h-[35%] rounded-full bg-blue-600/5 blur-[100px] pointer-events-none animate-float" />
        </>
      )}

      {/* Navigation menu */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        isFarsi={isFarsi}
        setIsFarsi={setIsFarsi}
        isDarkMode={isDarkMode}
        setIsDarkMode={setIsDarkMode}
        userEmail={userEmail}
        onLogout={handleLogout}
        onOpenLogin={() => {
          setLoginError('');
          setIsRegisterMode(false);
          setShowLoginModal(true);
        }}
        onOpenRegister={() => {
          setLoginError('');
          setIsRegisterMode(true);
          setShowLoginModal(true);
        }}
      />

      {/* Main Viewport */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 relative z-10">
        
        {activeCaseId ? (
          <EscrowCaseView
            caseId={activeCaseId}
            userEmail={userEmail}
            isFarsi={isFarsi}
            onBack={() => {
              window.history.pushState({}, '', sitePath('/'));
            }}
          />
        ) : (
          <>
            {currentTab === 'home' && (
              <Home
                isFarsi={isFarsi}
                setCurrentTab={setCurrentTab}
                usdToTomanRate={usdToTomanRate}
                userEmail={userEmail}
                onOpenLogin={() => {
                  setLoginError('');
                  setShowLoginModal(true);
                }}
              />
            )}

            {currentTab === 'valuation' && (
              <Valuation
                isFarsi={isFarsi}
                formulas={formulas}
                onAddEFootballTicket={handleAddEFootballTicket}
                onAddValuationTicket={handleAddValuationTicket}
                onAddManualValuationTicket={handleAddManualValuationTicket}
              />
            )}

            {currentTab === 'escrow' && (
              <Escrow
                isFarsi={isFarsi}
                onAddEscrowTicket={handleAddEscrowTicket}
              />
            )}

            {currentTab === 'chatbot' && (
              <Chatbot
                isFarsi={isFarsi}
                onAddAppointmentTicket={handleAddAppointmentTicket}
              />
            )}

            {currentTab === 'support' && (
              <SupportTickets
                isFarsi={isFarsi}
                onAddContactTicket={handleAddContactTicket}
              />
            )}

            {currentTab === 'status' && (
              <StatusPage isFarsi={isFarsi} />
            )}

            {(currentTab === 'profile' || currentTab === 'notifications' || currentTab === 'dashboard') && userEmail && (
              <UserProfile
                userEmail={userEmail}
                isFarsi={isFarsi}
                onLogout={handleLogout}
                isDarkMode={isDarkMode}
                setIsDarkMode={setIsDarkMode}
                isFarsiGlobal={isFarsi}
                setIsFarsiGlobal={setIsFarsi}
                onClose={() => setCurrentTab('home')}
              />
            )}
          </>
        )}

      </main>

      <footer dir={isFarsi ? 'rtl' : 'ltr'} className="mt-16 border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-sm font-black text-slate-950 dark:text-white">
              {isFarsi ? 'ایران اکانت' : 'Iran Account'}
            </p>
            <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
              {isFarsi
                ? 'قیمت اکانت بازی را درمی‌آوریم و اگر بخواهید، وسط معامله می‌ایستیم.'
                : 'We price game accounts, and we’ll stand in the middle of a deal if you want.'}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">{isFarsi ? 'خدمات' : 'Services'}</p>
            <div className="mt-3 flex flex-col items-start gap-2 text-xs text-slate-500">
              <button type="button" onClick={() => setCurrentTab('valuation')} className="hover:text-slate-900 dark:hover:text-white">{isFarsi ? 'قیمت اکانت' : 'Account price'}</button>
              <button type="button" onClick={() => setCurrentTab('escrow')} className="hover:text-slate-900 dark:hover:text-white">{isFarsi ? 'واسطه' : 'Middleman'}</button>
              <button type="button" onClick={() => setCurrentTab('chatbot')} className="hover:text-slate-900 dark:hover:text-white">{isFarsi ? 'وقت هماهنگی' : 'Pick a time'}</button>
              <button type="button" onClick={() => setCurrentTab('status')} className="hover:text-slate-900 dark:hover:text-white">{isFarsi ? 'وضعیت سایت' : 'Site status'}</button>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">{isFarsi ? 'ارتباط' : 'Contact'}</p>
            <div className="mt-3 space-y-2 text-xs leading-6 text-slate-500">
              <p>{isFarsi ? 'تهران، پارک فناوری پردیس' : 'Tehran, Pardis Technology Park'}</p>
              <a className="block hover:text-slate-900 dark:hover:text-white" href="mailto:support@iranaccount.ir">support@iranaccount.ir</a>
              <p>{isFarsi ? 'پشتیبانی تلگرام:' : 'Telegram support:'} @iranacant</p>
              <p>{isFarsi ? 'ربات تلگرام:' : 'Telegram bot:'} @iranacant_bot</p>
              <p>{isFarsi ? 'ربات روبیکا:' : 'Rubika bot:'} @iranacant_bot</p>
              <p>{isFarsi ? 'پشتیبانی روبیکا:' : 'Rubika support:'} @iranacant</p>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white">{isFarsi ? 'حرف حساب' : 'The fine print'}</p>
            <div className="mt-3 flex flex-col items-start gap-2 text-xs leading-6 text-slate-500">
              <span>{isFarsi ? 'قانون قیمت‌گذاری' : 'How we price'}</span>
              <span>{isFarsi ? 'اطلاعات اکانت پیش ما' : 'What we keep about an account'}</span>
              <span>{isFarsi ? 'مدرک جعلی قبول نیست' : 'Fake proof isn’t accepted'}</span>
              <button type="button" onClick={() => setCurrentTab('support')} className="hover:text-slate-900 dark:hover:text-white">{isFarsi ? 'تماس با ما' : 'Contact us'}</button>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold text-slate-900 dark:text-white">{isFarsi ? 'نمادهای اعتماد و پرداخت' : 'Trust and payment badges'}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a href="https://blupay.me" target="_blank" rel="noreferrer" className="flex h-16 items-center rounded-xl bg-white px-3 shadow-sm" title="BluPay">
              <img src={`${import.meta.env.BASE_URL}badges/blupay.png`} alt="BluPay" className="h-10 w-auto" />
            </a>
            <a href="https://enamad.ir" target="_blank" rel="noreferrer" className="flex h-16 items-center rounded-xl bg-white px-3 shadow-sm" title="eNAMAD">
              <img src={`${import.meta.env.BASE_URL}badges/enamad.png`} alt="نماد اعتماد الکترونیکی" className="h-14 w-auto" />
            </a>
            <a href="https://samandehi.ir" target="_blank" rel="noreferrer" className="flex h-16 items-center rounded-xl bg-white px-3 shadow-sm" title="ساماندهی">
              <img src={`${import.meta.env.BASE_URL}badges/samandehi.png`} alt="نماد ساماندهی" className="h-14 w-auto" />
            </a>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-7xl px-4 text-xs text-slate-400 sm:px-6">
          {isFarsi
            ? '© ۲۰۲۶ ایران اکانت (ایران کالیبر). تمامی حقوق محفوظ است.'
            : '© 2026 Iran Account (Iran Caliber). All rights reserved.'}
        </p>
      </footer>

      {/* Login modal dialog */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className={`glass-panel-heavy rounded-2xl w-full overflow-hidden shadow-[0_0_50px_rgba(139,92,246,0.25)] relative text-right ${isRegisterMode ? 'max-w-xs p-4' : 'max-w-md p-6'}`}>
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute left-4 top-4 text-slate-400 hover:text-white transition p-3 cursor-pointer text-sm"
              style={{ minWidth: '44px', minHeight: '44px' }}
              aria-label="Close"
            >
              ✕
            </button>

            {/* Toggle Login / Register */}
            <div className={`flex border-b border-white/5 ${isRegisterMode ? 'mb-3 mt-1' : 'mb-6 mt-4'}`}>
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(false);
                  setRegisterStep(1);
                  setLoginError('');
                }}
                className={`flex-1 pb-3 text-xs font-black transition-all ${
                  !isRegisterMode
                    ? 'border-b-2 border-purple-500 text-purple-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                style={{ minHeight: '44px' }}
              >
                {isFarsi ? 'ورود به حساب' : 'Log In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(true);
                  setRegisterStep(1);
                  setLoginError('');
                }}
                className={`flex-1 pb-3 text-xs font-black transition-all ${
                  isRegisterMode
                    ? 'border-b-2 border-purple-500 text-purple-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                style={{ minHeight: '44px' }}
              >
                {isFarsi ? 'ساخت حساب' : 'Create an account'}
              </button>
            </div>

            {!isRegisterMode && (
              <div className="text-center mb-6">
                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-400 mb-3 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                  <Lock className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-black text-white">
                  {isFarsi ? 'وارد شوید' : 'Come on in'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                  {isFarsi
                    ? 'برای دیدن قیمت‌ها و درخواست‌هایتان.'
                    : 'To see your prices and requests.'}
                </p>
              </div>
            )}

            {isRegisterMode && (
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-black text-white">
                  {registerStep === 1
                    ? (isFarsi ? 'اطلاعات ورود' : 'Account details')
                    : (isFarsi ? 'رمز و موبایل' : 'Password and mobile')}
                </p>
                <span className="text-[10px] font-bold text-purple-300">
                  {isFarsi ? `مرحله ${registerStep} از ۲` : `Step ${registerStep} of 2`}
                </span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                if (isRegisterMode && registerStep === 1) {
                  e.preventDefault();
                  if (!loginEmail.trim()) {
                    setLoginError(isFarsi ? 'ایمیل را وارد کنید.' : 'Enter your email.');
                    return;
                  }
                  if (!registerUsername.trim()) {
                    setLoginError(isFarsi ? 'نام کاربری را وارد کنید.' : 'Enter a username.');
                    return;
                  }
                  setLoginError('');
                  setRegisterStep(2);
                  return;
                }
                handleLoginSubmit(e);
              }}
              className={isRegisterMode ? 'space-y-2.5' : 'space-y-4'}
            >
              {loginError && (
                <p className="p-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-[10px] font-semibold">{loginError}</p>
              )}
              {window.location.hostname.endsWith('github.io') && !isRegisterMode && (
                <p className="rounded-lg border border-slate-700 bg-slate-950/60 p-2 text-[10px] leading-5 text-slate-300">
                  {isFarsi ? 'مدیر این نسخه:' : 'Admin on this copy:'} {PAGES_ADMIN.email}
                  <br />
                  {isFarsi ? 'رمز:' : 'Password:'} {PAGES_ADMIN.password}
                </p>
              )}

              {(!isRegisterMode || registerStep === 1) && (
                <div>
                  <label className="text-[10px] font-bold text-slate-400 mb-1 block">
                    {isFarsi ? 'ایمیل' : 'Email'}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full rounded-lg glass-input px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              )}

              {isRegisterMode && registerStep === 1 && (
                <div>
                  <label className="text-[10px] font-bold text-slate-400 mb-1 block">
                    {isFarsi ? 'نام کاربری' : 'Username'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="reza_clash"
                    value={registerUsername}
                    onChange={(e) => setRegisterUsername(e.target.value)}
                    className="w-full rounded-lg glass-input px-3 py-2 text-xs text-white focus:outline-none text-left"
                  />
                </div>
              )}

              {isRegisterMode && registerStep === 2 && (
                <div>
                  <label className="text-[10px] font-bold text-slate-400 mb-1 block">
                    {isFarsi ? 'موبایل' : 'Mobile'}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="09123456789"
                    value={registerMobile}
                    onChange={(e) => setRegisterMobile(e.target.value)}
                    className="w-full rounded-lg glass-input px-3 py-2 text-xs text-white focus:outline-none text-left"
                  />
                </div>
              )}

              {(!isRegisterMode || registerStep === 2) && (
                <div>
                  <label className="text-[10px] font-bold text-slate-400 mb-1 block">
                    {isFarsi ? 'رمز عبور' : 'Password'}
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full rounded-lg glass-input px-3 py-2 text-xs text-white focus:outline-none text-left"
                  />
                </div>
              )}

              {isRegisterMode && registerStep === 2 && (
                <div>
                  <label className="text-[10px] font-bold text-slate-400 mb-1 block">
                    {isFarsi ? 'تکرار رمز' : 'Confirm password'}
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={registerConfirmPassword}
                    onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                    className="w-full rounded-lg glass-input px-3 py-2 text-xs text-white focus:outline-none text-left"
                  />
                </div>
              )}

              <div className={`flex gap-2 ${isRegisterMode ? 'pt-1' : ''}`}>
                {isRegisterMode && registerStep === 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError('');
                      setRegisterStep(1);
                    }}
                    className="rounded-lg border border-white/10 px-3 py-2 text-[11px] font-bold text-slate-300"
                  >
                    {isFarsi ? 'قبلی' : 'Back'}
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 glass-btn glass-btn-primary rounded-lg py-2 text-[11px] font-black transition cursor-pointer"
                >
                  {isRegisterMode
                    ? (registerStep === 1
                      ? (isFarsi ? 'ادامه' : 'Continue')
                      : (isFarsi ? 'ساخت حساب' : 'Create account'))
                    : (isFarsi ? 'ورود' : 'Log in')}
                </button>
              </div>
            </form>
            {(!isRegisterMode || registerStep === 1) && (
            <div className={isRegisterMode ? 'mt-3' : 'mt-4'}>
              <GoogleAuthButton
                isFarsi={isFarsi}
                onError={setLoginError}
                onSuccess={(data) => {
                  setUserEmail(data.email);
                  setUserRole(data.role);
                  localStorage.setItem('userEmail', data.email);
                  localStorage.setItem('userRole', data.role);
                  if (isAdminRole(data.role)) {
                    window.history.pushState(null, '', sitePath('/admin'));
                    setIsAdminRoute(true);
                  } else {
                    setCurrentTab('profile');
                  }
                  setShowLoginModal(false);
                }}
              />
            </div>
            )}
          </div>
        </div>
      )}

      {/* Command Palette Modal (Ctrl + K) */}
      {showCommandPalette && (
        <div className="fixed inset-0 z-[20000] bg-slate-950/80 backdrop-blur-md flex items-start justify-center pt-[10vh] px-4 animate-fade-in">
          <div className="glass-panel-heavy rounded-3xl max-w-lg w-full overflow-hidden shadow-[0_0_80px_rgba(139,92,246,0.3)] border border-purple-500/20 p-5 relative text-right">
            <div className="flex items-center gap-3 border-b border-white/5 pb-3 mb-4">
              <Search className="h-5 w-5 text-purple-400 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder={isFarsi ? 'کجا می‌خواهید بروید؟ (مثال: کارشناسی، پشتیبانی...)' : 'Where do you want to go? (e.g., valuation, support...)'}
                value={cmdSearch}
                onChange={(e) => setCmdSearch(e.target.value)}
                className="w-full bg-transparent text-xs text-white focus:outline-none placeholder-slate-500 text-right"
                style={{ minHeight: '36px' }}
              />
              <button
                onClick={() => setShowCommandPalette(false)}
                className="text-slate-400 hover:text-white transition text-4xs font-bold font-mono px-2 py-1 rounded bg-white/5 shrink-0"
              >
                ESC
              </button>
            </div>

            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider mb-2">{isFarsi ? 'میانبرهای سریع ناوبری' : 'Quick Navigation Shortcuts'}</p>
              
              {[
                { id: 'home', label: 'صفحه اصلی (ایران کالیبر)', icon: Compass },
                { id: 'valuation', label: 'تخمین آنلاین قیمت (سیستم کارشناسی)', icon: FileText },
                { id: 'escrow', label: 'واسطه‌گری آنلاین اکانت (درخواست ادمین واسط)', icon: ShieldCheck },
                { id: 'dashboard', label: 'پیگیری، تیکت‌ها و معامله‌های من', icon: Sliders },
                { id: 'chatbot', label: 'نوبت‌دهی خودکار معاملات', icon: Sparkles },
                { id: 'status', label: 'وضعیت سلامت سیستم (ماشین مانیتورینگ)', icon: Activity },
              ]
                .filter(tab => !cmdSearch || tab.label.toLowerCase().includes(cmdSearch.toLowerCase()))
                .map(tab => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setCurrentTab(tab.id);
                        setShowCommandPalette(false);
                        setCmdSearch('');
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-black text-slate-300 hover:bg-purple-600/10 hover:text-purple-400 border border-transparent hover:border-purple-500/10 transition text-right"
                      style={{ minHeight: '44px' }}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>{tab.label}</span>
                      </div>
                      <span className="text-[9px] font-mono font-bold text-slate-500">TAB</span>
                    </button>
                  );
                })}

              <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider my-3 block">{isFarsi ? 'تغییر تنظیمات سیستم' : 'System Preferences'}</p>
              
              <button
                onClick={() => {
                  setIsFarsi(!isFarsi);
                  setShowCommandPalette(false);
                }}
                className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-black text-slate-300 hover:bg-white/5 transition text-right"
                style={{ minHeight: '44px' }}
              >
                <div className="flex items-center gap-3">
                  <Languages className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>{isFarsi ? 'تغییر زبان به English' : 'Switch Language to Persian'}</span>
                </div>
                <span className="text-[9px] font-mono font-bold text-slate-500">FA/EN</span>
              </button>

              <button
                onClick={() => {
                  setIsDarkMode(!isDarkMode);
                  setShowCommandPalette(false);
                }}
                className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-black text-slate-300 hover:bg-white/5 transition text-right"
                style={{ minHeight: '44px' }}
              >
                <div className="flex items-center gap-3">
                  <Laptop className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>{isFarsi ? 'تغییر پوسته تم (تاریک / روشن)' : 'Toggle Dark/Light Theme'}</span>
                </div>
                <span className="text-[9px] font-mono font-bold text-slate-500">THEME</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom sticky Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[90] flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-1 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/95">
        {[
          { id: 'home', label: 'اصلی', labelEn: 'Home', icon: Compass },
          { id: 'valuation', label: 'قیمت', labelEn: 'Price', icon: FileText },
          { id: 'escrow', label: 'واسطه', labelEn: 'Middleman', icon: ShieldCheck },
          { id: 'dashboard', label: 'پیگیری', labelEn: 'Orders', icon: Sliders },
        ].map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`flex flex-1 flex-col items-center justify-center gap-1 px-2 py-1 transition-colors ${
                isActive ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
              style={{ minHeight: '52px' }}
            >
              <Icon className="h-4.5 w-4.5" />
              <span className="text-[9px] font-black tracking-tight">{isFarsi ? item.label : item.labelEn}</span>
            </button>
          );
        })}
      </div>

    </div>
  );
}
