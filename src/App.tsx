import React, { Suspense, lazy, useCallback, useRef, useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';

// Every other tab lives in its own chunk, so the first paint only loads the home page.
const Valuation = lazy(() => import('./components/Valuation'));
const SupportTickets = lazy(() => import('./components/SupportTickets'));
const RulesPage = lazy(() => import('./components/RulesPage'));
const Escrow = lazy(() => import('./components/Escrow'));
const Chatbot = lazy(() => import('./components/Chatbot'));
const StatusPage = lazy(() => import('./components/StatusPage'));
const UserProfile = lazy(() => import('./components/UserProfile'));
const AdminPanel = lazy(() => import('./components/AdminPanel'));
const AiAssistant = lazy(() => import('./components/AiAssistant'));
const EscrowCaseView = lazy(() => import('./components/EscrowCaseView'));

const tabFallback = (
  <div className="flex min-h-[45vh] items-center justify-center" role="status" aria-live="polite">
    <span className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500/30 border-t-indigo-500" />
  </div>
);
import { PricingFormulas } from './types';
import { ValuationTicket } from './data';
import { isAdminPath, isAdminRole, sitePath } from './lib/auth';
import { DEFAULT_DESIGN_STYLE, isDesignStyle, type DesignStyle } from './lib/designStyles';
import GoogleAuthButton from './components/GoogleAuthButton';
import {
  ShieldCheck,
  Lock,
  Compass,
  Bot,
  Languages,
  Laptop,
  Search,
  Sparkles,
  X,
  FileText,
  Sliders,
  Activity,
  MessageCircle,
  ArrowUp,
} from 'lucide-react';

export default function App() {
  // Global View Settings
  const [currentTab, setCurrentTab] = useState<string>('home'); // Now defaults to the stunning new Home Page!
  const [showBackToTop, setShowBackToTop] = useState(false);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  const lastTicketsJsonRef = useRef('');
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
    window.history.pushState = function (...args) {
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

  // Visual design style: material, faratar (mixed glass/clay/skeuomorphic), fantasy (illustrated), parallax or minimal
  const [designStyle, setDesignStyle] = useState<DesignStyle>(() => {
    const saved = localStorage.getItem('designStyle');
    return isDesignStyle(saved) ? saved : DEFAULT_DESIGN_STYLE;
  });

  useEffect(() => {
    localStorage.setItem('designStyle', designStyle);
    document.documentElement.dataset.style = designStyle;
  }, [designStyle]);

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
        setShowCommandPalette((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close the login dialog and command palette with Escape, and lock page scroll while open
  useEffect(() => {
    if (!showLoginModal && !showCommandPalette) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowLoginModal(false);
        setShowCommandPalette(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [showLoginModal, showCommandPalette]);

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
    cocWallMultiplier: 50,
  });

  // Dynamic live exchange rate (USD to Toman)
  const [usdToTomanRate, setUsdToTomanRate] = useState<number>(68500);

  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets');
      if (res.ok) {
        const data = await res.json();
        const next = JSON.stringify(data);
        // Only update state when the data really changed, so the page does not re-render for nothing.
        if (next !== lastTicketsJsonRef.current) {
          lastTicketsJsonRef.current = next;
          setTickets(data);
        }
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

    // Poll quietly in the background and pause while the tab is hidden.
    const interval = setInterval(() => {
      if (!document.hidden) fetchTickets();
    }, 15000);
    const onVisibility = () => {
      if (!document.hidden) fetchTickets();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Warm up the other tab chunks while the browser is idle, so switching tabs feels instant.
  useEffect(() => {
    const loaders = [
      () => import('./components/Valuation'),
      () => import('./components/Escrow'),
      () => import('./components/SupportTickets'),
      () => import('./components/RulesPage'),
      () => import('./components/Chatbot'),
      () => import('./components/AiAssistant'),
      () => import('./components/StatusPage'),
      () => import('./components/UserProfile'),
      () => import('./components/AdminPanel'),
      () => import('./components/EscrowCaseView'),
    ];
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      loaders.forEach((load) => {
        load().catch(() => {});
      });
    };
    const ric = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => number)
      | undefined;
    const cic = (window as any).cancelIdleCallback as ((id: number) => void) | undefined;
    let timer = 0;
    let idleId = 0;
    if (ric) idleId = ric(run, { timeout: 2500 });
    else timer = window.setTimeout(run, 400);
    return () => {
      cancelled = true;
      if (ric) cic?.(idleId);
      else clearTimeout(timer);
    };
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
        body: JSON.stringify(payload),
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
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket }),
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
          text:
            payload.addMessage ||
            (isFarsi
              ? `من اسکرین‌شات و اطلاعات اکانت ${payload.game} خود را برای کارشناسی دستی ارسال کردم.`
              : `I have submitted my ${payload.game} account screenshot and stats for expert manual review.`),
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket }),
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
        coins: payload.coins,
      },
      screenshotBase64: payload.screenshotBase64,
      addMessage: payload.addMessage,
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
            dealDetails: payload.dealDetails,
          },
        }),
      });
      const caseData = await caseRes.json();
      const caseId =
        caseData.success && caseData.case
          ? caseData.case.id
          : `IRA-2026-${Math.floor(Math.random() * 900000 + 100000)}`;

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
          caseId: caseId,
        },
        messages: [
          {
            id: `m-${Math.random()}`,
            sender: 'user',
            text: isFarsi
              ? `درخواست خدمات واسطه آنلاین ثبت شد.\nشماره پرونده واسطه‌گری: ${caseId}\nپلتفرم: ${payload.platform} (آیدی: @${payload.platformId.replace('@', '')})\nشماره تماس: ${payload.phoneNumber}\nمبلغ معامله: ${payload.dealAmount || 'نامشخص'}\nجزئیات: ${payload.dealDetails}`
              : `Escrow request registered.\nCase ID: ${caseId}\nPlatform: ${payload.platform} (ID: @${payload.platformId.replace('@', '')}).\nPhone: ${payload.phoneNumber}\nAmount: ${payload.dealAmount || 'N/A'}\nDetails: ${payload.dealDetails}`,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      };

      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket }),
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
        targetGame: payload.game,
      },
      messages: [
        {
          id: `m-${Math.random()}`,
          sender: 'user',
          text: isFarsi
            ? `درخواست نوبت معامله بازی ${payload.game} از طریق چت‌بات ثبت شد.\nپلتفرم هماهنگی: ${payload.platform} (آیدی: @${payload.platformId.replace('@', '')})\nشماره تماس: ${payload.phoneNumber}\nزمان پیشنهادی: ${payload.preferredTime}\nیادداشت: ${payload.additionalNotes || 'بدون یادداشت'} \nربات تلگرام و روبیکا: @iranacant_bot\nپشتیبانی تلگرام و روبیکا: @iranacant`
            : `Trade appointment for ${payload.game} registered via chatbot.\nCoordination platform: ${payload.platform} (ID: @${payload.platformId.replace('@', '')})\nPhone: ${payload.phoneNumber}\nPreferred Slot: ${payload.preferredTime}\nNotes: ${payload.additionalNotes || 'None'} \nTelegram and Rubika bot: @iranacant_bot\nTelegram and Rubika support: @iranacant`,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket }),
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
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };

    try {
      await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket }),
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
        body: JSON.stringify({ text, sender }),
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
                  createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ],
            };
          }
          return t;
        }),
      );
    }
  };

  const handleUpdateTicketStatus = async (
    ticketId: string,
    status: 'Open' | 'Pending_Review' | 'Reviewed' | 'Closed',
    assessedValueUsd?: number,
    adminComment?: string,
  ) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, assessedValueUsd, adminComment }),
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
              ...(adminComment !== undefined ? { adminComment } : {}),
            };
          }
          return t;
        }),
      );
    }
  };

  const handleUpdateFormulas = async (newFormulas: PricingFormulas) => {
    try {
      const res = await fetch('/api/formulas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formulas: newFormulas }),
      });
      if (res.ok) {
        setFormulas(newFormulas);
      }
    } catch (e) {
      console.error(e);
      setFormulas(newFormulas);
    }
  };

  // Keep every hook above the admin early return, so the hook order never changes
  // when switching between the public site and the admin panel.
  useEffect(() => {
    const titles: Record<string, string> = {
      home: 'ایران اکانت | قیمت اکانت و واسطه معامله',
      valuation: 'قیمت اکانت | ایران اکانت',
      escrow: 'واسطه معامله | ایران اکانت',
      chatbot: 'وقت هماهنگی | ایران اکانت',
      ai: 'هوش مصنوعی | ایران اکانت',
      support: 'پشتیبانی | ایران اکانت',
      status: 'وضعیت سایت | ایران اکانت',
      rules: 'قوانین معاملات | ایران اکانت',
      profile: 'حساب من | ایران اکانت',
      notifications: 'اعلان‌ها | ایران اکانت',
    };
    document.title = isAdminRoute
      ? isFarsi
        ? 'ایران اکانت | پنل مدیریت'
        : 'Iran Account | Admin Panel'
      : titles[currentTab] || 'ایران اکانت';
    if (!activeCaseId && !isAdminRoute) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab, isAdminRoute, isFarsi]);

  useEffect(() => {
    let raf = 0;
    let lastPct = -1;
    let lastShow = false;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const el = document.documentElement;
        const max = el.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        // Write the progress bar straight to the DOM instead of re-rendering the whole app.
        if (scrollBarRef.current && Math.abs(pct - lastPct) > 0.1) {
          lastPct = pct;
          scrollBarRef.current.style.width = `${pct.toFixed(2)}%`;
        }
        const show = pct > 10;
        if (show !== lastShow) {
          lastShow = show;
          setShowBackToTop(show);
        }
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // The support chat page has its own composer; hide the floating buttons there so they do not cover it.
  const [chatTabOpen, setChatTabOpen] = useState(false);
  const handleChatTabChange = useCallback((open: boolean) => setChatTabOpen(open), []);
  const hideFloatingButtons = currentTab === 'ai' || (currentTab === 'profile' && chatTabOpen);

  if (isAdminRoute) {
    const isAdmin = userEmail && isAdminRole(userRole);
    if (!isAdmin) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/10 via-slate-950 to-slate-950 pointer-events-none" />

          <div
            className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 relative z-10 shadow-2xl text-right animate-fade-in"
            dir="rtl"
          >
            <div className="text-center mb-6">
              <span className="h-12 w-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto text-xl mb-3"></span>
              <h2 className="text-sm font-black text-white">درگاه ورود اختصاصی مدیران و کارشناسان</h2>
              <p className="text-[10px] text-slate-400 mt-1">سامانه متمرکز نظارتی ایران اکانت | ایران کالیبر</p>
            </div>

            {loginError && (
              <p className="p-3 bg-red-500/15 border border-red-500/20 text-red-400 rounded-xl text-3xs font-semibold mb-4">
                {loginError}
              </p>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setLoginError('');
                try {
                  const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: loginEmail, password: loginPassword }),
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
              }}
              className="space-y-4"
            >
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
                {' '}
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
      <Suspense fallback={tabFallback}>
        <AdminPanel userEmail={userEmail} isFarsi={isFarsi} onLogout={handleLogout} isDarkMode={isDarkMode} />
      </Suspense>
    );
  }

  return (
    <div
      className={`retro-page min-h-screen bg-[#f8fafc] pb-24 text-slate-900 dark:bg-[#10161C] dark:text-slate-100 font-sans relative overflow-hidden lg:pb-0 ${isDarkMode ? 'dark' : ''} ${isFarsi ? 'rtl' : 'ltr'}`}
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]">
        <div
          ref={scrollBarRef}
          className="h-full bg-gradient-to-r from-fuchsia-500 via-indigo-500 to-cyan-400 transition-[width] duration-150 ease-out"
        />
      </div>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[80] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-indigo-700 focus:shadow-lg dark:focus:bg-slate-900 dark:focus:text-white"
      >
        {isFarsi ? 'رفتن به محتوای اصلی' : 'Skip to main content'}
      </a>

      {currentTab !== 'home' && (
        <>
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />
          <div className="absolute top-[40%] right-[20%] w-[35%] h-[35%] rounded-full bg-blue-600/5 blur-[100px] pointer-events-none" />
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
        designStyle={designStyle}
        setDesignStyle={setDesignStyle}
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
      <main id="main-content" className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 relative z-10">
        <Suspense fallback={tabFallback}>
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
                designStyle={designStyle}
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

            {currentTab === 'escrow' && <Escrow isFarsi={isFarsi} onAddEscrowTicket={handleAddEscrowTicket} />}

            {currentTab === 'chatbot' && (
              <Chatbot isFarsi={isFarsi} onAddAppointmentTicket={handleAddAppointmentTicket} />
            )}

            {currentTab === 'ai' && (
              <AiAssistant
                isFarsi={isFarsi}
                usdToTomanRate={usdToTomanRate}
                onNavigate={(tab) => {
                  setCurrentTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {currentTab === 'support' && (
              <SupportTickets isFarsi={isFarsi} onAddContactTicket={handleAddContactTicket} />
            )}

            {currentTab === 'rules' && (
              <RulesPage
                isFarsi={isFarsi}
                onNavigate={(tab) => {
                  setCurrentTab(tab);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {currentTab === 'status' && <StatusPage isFarsi={isFarsi} />}

            {(currentTab === 'profile' || currentTab === 'notifications' || currentTab === 'dashboard') &&
              userEmail && (
                <UserProfile
                  userEmail={userEmail}
                  isFarsi={isFarsi}
                  onLogout={handleLogout}
                  isDarkMode={isDarkMode}
                  setIsDarkMode={setIsDarkMode}
                  isFarsiGlobal={isFarsi}
                  setIsFarsiGlobal={setIsFarsi}
                  onClose={() => setCurrentTab('home')}
                  onChatTabChange={handleChatTabChange}
                />
              )}
          </>
        )}
        </Suspense>
      </main>

      {/* Floating quick support (hidden on the AI page and on the support chat tab: they have their own chat) */}
      {!hideFloatingButtons && (
        <button
          type="button"
          onClick={() => {
            setCurrentTab('support');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="floating-support retro-btn fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-xl shadow-indigo-700/30 transition hover:scale-105 lg:bottom-6 lg:right-6"
          aria-label={isFarsi ? 'پشتیبانی سریع' : 'Quick support'}
          title={isFarsi ? 'پشتیبانی سریع' : 'Quick support'}
        >
          <MessageCircle className="h-6 w-6 shrink-0" />
          <span className="floating-support-label hidden text-xs font-black">
            {isFarsi ? 'چت پشتیبانی' : 'Support chat'}
          </span>
          <span className="pointer-events-none absolute -left-1 -top-1 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-cyan-300" />
          </span>
        </button>
      )}

      {/* Back to top, shows after the first scroll */}
      {showBackToTop && !hideFloatingButtons && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="back-to-top retro-btn fixed bottom-24 left-4 z-40 flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200/80 bg-white/90 text-slate-700 shadow-lg shadow-slate-900/10 backdrop-blur transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700 dark:border-white/10 dark:bg-slate-900/90 dark:text-slate-100 dark:hover:border-indigo-400/30 dark:hover:text-white lg:bottom-6 lg:left-6"
          aria-label={isFarsi ? 'برگشت به بالا' : 'Back to top'}
          title={isFarsi ? 'برگشت به بالا' : 'Back to top'}
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}

      <footer
        dir={isFarsi ? 'rtl' : 'ltr'}
        className="site-footer relative z-10 mt-20 overflow-hidden border-t border-white/10 bg-gradient-to-b from-slate-950 via-[#0b1020] to-slate-950 text-slate-300"
      >
        <div className="h-1.5 w-full retro-stripes" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-fuchsia-600/15 blur-3xl"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 retro-scanlines-light opacity-50" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-10 h-36 w-36 retro-dots opacity-20 [mask-image:linear-gradient(to_bottom_left,black,transparent)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14">
          <div className="grid grid-cols-1 gap-9 min-[420px]:grid-cols-2 sm:gap-10 lg:grid-cols-[1.3fr_0.8fr_1fr_0.9fr]">
            <div className="min-[420px]:col-span-2 lg:col-span-1">
              <div className="inline-flex rounded-2xl bg-white p-2.5 shadow-lg shadow-indigo-950/40">
                <img
                  src={`${import.meta.env.BASE_URL}logo.png`}
                  alt={isFarsi ? 'ایران اکانت' : 'Iran Account'}
                  className="h-14 w-auto object-contain sm:h-16"
                />
              </div>
              <p className="mt-4 max-w-sm text-sm leading-8 text-slate-400">
                {isFarsi
                  ? 'قیمت اکانت بازی را درمی‌آوریم و اگر بخواهید، وسط معامله می‌ایستیم.'
                  : 'We price game accounts, and we’ll stand in the middle of a deal if you want.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-slate-300">
                  @iranacant
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-slate-300">
                  @iranacant_bot
                </span>
              </div>
            </div>
            <div>
              <p className="text-sm font-black text-white">{isFarsi ? 'خدمات' : 'Services'}</p>
              <span className="retro-stripes mt-3 block h-1 w-10 rounded-none" />
              <div className="mt-4 flex flex-col items-start gap-3 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={() => setCurrentTab('valuation')}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'قیمت اکانت' : 'Account price'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('escrow')}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'واسطه' : 'Middleman'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('chatbot')}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'وقت هماهنگی' : 'Pick a time'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('ai')}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'هوش مصنوعی' : 'AI assistant'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('status')}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'وضعیت سایت' : 'Site status'}
                </button>
              </div>
            </div>
            <div>
              <p className="text-sm font-black text-white">{isFarsi ? 'ارتباط' : 'Contact'}</p>
              <span className="retro-stripes mt-3 block h-1 w-10 rounded-none" />
              <div className="mt-4 space-y-2.5 text-xs leading-6 text-slate-400">
                <p>{isFarsi ? 'تهران، پارک فناوری پردیس' : 'Tehran, Pardis Technology Park'}</p>
                <a className="block transition hover:text-white" href="mailto:support@iranaccount.ir">
                  support@iranaccount.ir
                </a>
                <p>
                  {isFarsi ? 'پشتیبانی تلگرام:' : 'Telegram support:'}{' '}
                  <span className="text-slate-200">@iranacant</span>
                </p>
                <p>
                  {isFarsi ? 'ربات تلگرام:' : 'Telegram bot:'} <span className="text-slate-200">@iranacant_bot</span>
                </p>
                <p>
                  {isFarsi ? 'ربات روبیکا:' : 'Rubika bot:'} <span className="text-slate-200">@iranacant_bot</span>
                </p>
                <p>
                  {isFarsi ? 'پشتیبانی روبیکا:' : 'Rubika support:'} <span className="text-slate-200">@iranacant</span>
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm font-black text-white">{isFarsi ? 'حرف حساب' : 'The fine print'}</p>
              <span className="retro-stripes mt-3 block h-1 w-10 rounded-none" />
              <div className="mt-4 flex flex-col items-start gap-3 text-xs leading-6 text-slate-400">
                <button
                  type="button"
                  onClick={() => setCurrentTab('rules')}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'قانون قیمت‌گذاری' : 'How we price'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('rules')}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'اطلاعات اکانت پیش ما' : 'What we keep about an account'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('rules')}
                  className="inline-flex items-center gap-2 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'مدرک جعلی قبول نیست' : 'Fake proof isn’t accepted'}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('support')}
                  className="inline-flex items-center gap-2 font-bold text-indigo-300 transition hover:text-white"
                >
                  <span className="h-1 w-1 rounded-full bg-indigo-400" />
                  {isFarsi ? 'تماس با ما' : 'Contact us'}
                </button>
              </div>
            </div>
          </div>

          <div className="site-footer-badges mt-8 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 px-4 py-4 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-5">
            <p className="text-center text-xs font-black text-white sm:text-start">
              {isFarsi ? 'نمادهای اعتماد و پرداخت' : 'Trust and payment badges'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start sm:gap-3">
              <a
                href="https://blupay.me"
                target="_blank"
                rel="noreferrer"
                className="flex h-14 items-center rounded-2xl bg-white px-2.5 shadow-lg shadow-indigo-950/30 transition hover:-translate-y-0.5 hover:ring-2 hover:ring-indigo-400/50 sm:h-16 sm:px-3"
                title="BluPay"
              >
                <img src={`${import.meta.env.BASE_URL}badges/blupay.png`} alt="BluPay" className="h-9 w-auto sm:h-10" />
              </a>
              <a
                href="https://enamad-cnwdtv-preview.freebuff.site/"
                target="_blank"
                rel="noreferrer"
                className="flex h-14 items-center rounded-2xl bg-white px-2.5 shadow-lg shadow-indigo-950/30 transition hover:-translate-y-0.5 hover:ring-2 hover:ring-indigo-400/50 sm:h-16 sm:px-3"
                title="eNAMAD"
              >
                <img
                  src={`${import.meta.env.BASE_URL}badges/enamad.png`}
                  alt="نماد اعتماد الکترونیکی"
                  className="h-11 w-auto sm:h-14"
                />
              </a>
              <a
                href="https://samandehi.ir"
                target="_blank"
                rel="noreferrer"
                className="flex h-14 items-center rounded-2xl bg-white px-2.5 shadow-lg shadow-indigo-950/30 transition hover:-translate-y-0.5 hover:ring-2 hover:ring-indigo-400/50 sm:h-16 sm:px-3"
                title="ساماندهی"
              >
                <img
                  src={`${import.meta.env.BASE_URL}badges/samandehi.png`}
                  alt="نماد ساماندهی"
                  className="h-11 w-auto sm:h-14"
                />
              </a>
            </div>
          </div>

          <div className="site-footer-bottom mt-6 flex flex-col items-center justify-between gap-2.5 border-t border-white/10 py-5 text-center text-xs text-slate-500 sm:flex-row sm:py-6 sm:text-start">
            <p>
              {isFarsi
                ? '© ۲۰۲۶ ایران اکانت (ایران کالیبر). تمامی حقوق محفوظ است.'
                : '© 2026 Iran Account (Iran Caliber). All rights reserved.'}
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="retro-btn inline-flex min-h-9 items-center gap-1.5 rounded-xl border-white/20 bg-white/5 px-3 text-[11px] font-bold text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                {isFarsi ? 'برگشت به بالا' : 'Back to top'}
              </button>
              <p className="font-black text-slate-400">{isFarsi ? 'ایران اکانت' : 'Iran Account'}</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Login modal dialog */}
      {showLoginModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isFarsi ? 'ورود یا ساخت حساب' : 'Log in or create an account'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-fade-in"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowLoginModal(false);
          }}
        >
          <div
            dir={isFarsi ? 'rtl' : 'ltr'}
            className={`glass-panel-heavy rounded-2xl w-full overflow-hidden shadow-[0_0_50px_rgba(139,92,246,0.25)] relative text-start ${isRegisterMode ? 'max-w-xs p-4' : 'max-w-md p-6'}`}
          >
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label={isFarsi ? 'بستن' : 'Close'}
            >
              <X className="h-4 w-4" />
            </button>

            {/* Toggle Login / Register */}
            <div className={`flex border-b border-white/5 pe-11 ${isRegisterMode ? 'mb-3 mt-1' : 'mb-6 mt-4'}`}>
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
                <h4 className="text-sm font-black text-white">{isFarsi ? 'وارد شوید' : 'Come on in'}</h4>
                <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                  {isFarsi ? 'برای دیدن قیمت‌ها و درخواست‌هایتان.' : 'To see your prices and requests.'}
                </p>
              </div>
            )}

            {isRegisterMode && (
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-black text-white">
                  {registerStep === 1
                    ? isFarsi
                      ? 'اطلاعات ورود'
                      : 'Account details'
                    : isFarsi
                      ? 'رمز و موبایل'
                      : 'Password and mobile'}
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
                <p className="p-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-[10px] font-semibold">
                  {loginError}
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
                    ? registerStep === 1
                      ? isFarsi
                        ? 'ادامه'
                        : 'Continue'
                      : isFarsi
                        ? 'ساخت حساب'
                        : 'Create account'
                    : isFarsi
                      ? 'ورود'
                      : 'Log in'}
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
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isFarsi ? 'رفتن سریع به بخش‌ها' : 'Quick navigation'}
          className="fixed inset-0 z-[20000] flex items-start justify-center bg-slate-950/80 px-4 pt-[10vh] backdrop-blur-md animate-fade-in"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowCommandPalette(false);
          }}
        >
          <div
            dir={isFarsi ? 'rtl' : 'ltr'}
            className="glass-panel-heavy relative w-full max-w-lg overflow-hidden rounded-3xl border border-purple-500/20 p-5 text-start shadow-[0_0_80px_rgba(139,92,246,0.3)]"
          >
            <div className="mb-4 flex items-center gap-3 border-b border-white/5 pb-3">
              <Search className="h-5 w-5 shrink-0 text-purple-400" />
              <input
                type="text"
                autoFocus
                placeholder={
                  isFarsi
                    ? 'کجا می‌خواهید بروید؟ (مثال: کارشناسی، پشتیبانی...)'
                    : 'Where do you want to go? (e.g., valuation, support...)'
                }
                value={cmdSearch}
                onChange={(e) => setCmdSearch(e.target.value)}
                className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none"
                style={{ minHeight: '36px' }}
              />
              <button
                type="button"
                onClick={() => setShowCommandPalette(false)}
                aria-label={isFarsi ? 'بستن' : 'Close'}
                className="shrink-0 rounded-lg bg-white/5 px-2 py-1 font-mono text-[10px] font-bold text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[60vh] space-y-1.5 overflow-y-auto">
              <p className="mb-2 text-[9px] font-black uppercase tracking-wider text-slate-500">
                {isFarsi ? 'میانبرهای سریع ناوبری' : 'Quick Navigation Shortcuts'}
              </p>

              {[
                { id: 'home', fa: 'صفحه اصلی (ایران کالیبر)', en: 'Home', icon: Compass },
                { id: 'valuation', fa: 'تخمین آنلاین قیمت (سیستم کارشناسی)', en: 'Online price estimate', icon: FileText },
                { id: 'escrow', fa: 'واسطه‌گری آنلاین اکانت (درخواست ادمین واسط)', en: 'Online middleman request', icon: ShieldCheck },
                { id: 'dashboard', fa: 'پیگیری، تیکت‌ها و معامله‌های من', en: 'My requests, tickets and deals', icon: Sliders },
                { id: 'chatbot', fa: 'نوبت‌دهی خودکار معاملات', en: 'Book a trade time', icon: Sparkles },
                { id: 'ai', fa: 'دستیار هوش مصنوعی (پرسش و پاسخ)', en: 'AI assistant', icon: Bot },
                { id: 'support', fa: 'پشتیبانی و تماس با ما', en: 'Support and contact', icon: MessageCircle },
                { id: 'rules', fa: 'قوانین معاملات', en: 'Trade rules', icon: Activity },
                { id: 'status', fa: 'وضعیت سلامت سیستم (ماشین مانیتورینگ)', en: 'Site status', icon: Activity },
              ]
                .map((tab) => ({ ...tab, label: isFarsi ? tab.fa : tab.en }))
                .filter((tab) => !cmdSearch || tab.label.toLowerCase().includes(cmdSearch.toLowerCase()))
                .map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setCurrentTab(tab.id);
                        setShowCommandPalette(false);
                        setCmdSearch('');
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-transparent px-3.5 py-2.5 text-start text-xs font-black text-slate-300 transition hover:border-purple-500/10 hover:bg-purple-600/10 hover:text-purple-400"
                      style={{ minHeight: '44px' }}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                        <span>{tab.label}</span>
                      </div>
                      <span className="font-mono text-[9px] font-bold text-slate-500">TAB</span>
                    </button>
                  );
                })}

              <p className="my-3 block text-[9px] font-black uppercase tracking-wider text-slate-500">
                {isFarsi ? 'تغییر تنظیمات سیستم' : 'System Preferences'}
              </p>

              <button
                type="button"
                onClick={() => {
                  setIsFarsi(!isFarsi);
                  setShowCommandPalette(false);
                }}
                className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-start text-xs font-black text-slate-300 transition hover:bg-white/5"
                style={{ minHeight: '44px' }}
              >
                <div className="flex items-center gap-3">
                  <Languages className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{isFarsi ? 'تغییر زبان به English' : 'Switch Language to Persian'}</span>
                </div>
                <span className="font-mono text-[9px] font-bold text-slate-500">FA/EN</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsDarkMode(!isDarkMode);
                  setShowCommandPalette(false);
                }}
                className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-start text-xs font-black text-slate-300 transition hover:bg-white/5"
                style={{ minHeight: '44px' }}
              >
                <div className="flex items-center gap-3">
                  <Laptop className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>{isFarsi ? 'تغییر پوسته تم (تاریک / روشن)' : 'Toggle Dark/Light Theme'}</span>
                </div>
                <span className="font-mono text-[9px] font-bold text-slate-500">THEME</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
