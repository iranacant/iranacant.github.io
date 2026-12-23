import React, { useState, useEffect, useRef } from 'react';
import Messenger from './Messenger';
import FantasyAvatar from './FantasyAvatar';
import PaymentsPanel from './PaymentsPanel';
import {
  User,
  Shield,
  Key,
  Bell,
  Sliders,
  Lock,
  Mail,
  Phone,
  Clock,
  Monitor,
  ChevronRight,
  ArrowLeft,
  Camera,
  FileText,
  HelpCircle,
  CheckCircle,
  Trash2,
  Eye,
  EyeOff,
  Save,
  Globe,
  Moon,
  Sun,
  MessageSquare,
  Send,
  Upload,
  Paperclip,
  Heart,
  Star,
  CreditCard,
} from 'lucide-react';

interface UserProfileProps {
  userEmail: string;
  isFarsi: boolean;
  onLogout: () => void;
  isDarkMode: boolean;
  setIsDarkMode: (val: boolean) => void;
  isFarsiGlobal: boolean;
  setIsFarsiGlobal: (val: boolean) => void;
  onClose: () => void;
  /** Tells the app when the support chat tab is open, so floating buttons can hide. */
  onChatTabChange?: (open: boolean) => void;
}

export default function UserProfile({
  userEmail,
  isFarsi,
  onLogout,
  isDarkMode,
  setIsDarkMode,
  isFarsiGlobal,
  setIsFarsiGlobal,
  onClose,
  onChatTabChange,
}: UserProfileProps) {
  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'info'
    | 'edit'
    | 'security'
    | 'valuations'
    | 'tickets'
    | 'chat'
    | 'notifications'
    | 'settings'
    | 'privacy'
    | 'favorites'
    | 'payments'
  >('dashboard');
  const navListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onChatTabChange?.(activeTab === 'chat');
    return () => onChatTabChange?.(false);
  }, [activeTab, onChatTabChange]);

  // Local state for saved favorites
  const [favoritesList, setFavoritesList] = useState<any[]>(() => {
    const saved = localStorage.getItem(`favorites_${userEmail}`);
    return saved
      ? JSON.parse(saved)
      : [
          {
            id: 'fav-1',
            title: 'اکانت کلش آف کلنز - تالار ۱۵ فول',
            category: 'Clash of Clans',
            date: '۱۴۰۵/۰۴/۱۰',
            price: '۸,۲۰۰,۰۰۰ تومان',
            note: 'بررسی شده با ضریب طلایی',
          },
          {
            id: 'fav-2',
            title: 'اکانت کال آف دیوتی موبایل - فول کریدیت',
            category: 'Call of Duty',
            date: '۱۴۰۵/۰۴/۱۴',
            price: '۵,۴۰۰,۰۰۰ تومان',
            note: 'دارای اسکین متیک',
          },
        ];
  });

  const handleRemoveFavorite = (id: string) => {
    const updated = favoritesList.filter((item) => item.id !== id);
    setFavoritesList(updated);
    localStorage.setItem(`favorites_${userEmail}`, JSON.stringify(updated));
  };

  const handleAddCustomFavorite = (title: string, category: string, price: string, note: string) => {
    if (!title.trim()) return;
    const newItem = {
      id: `fav-${Date.now()}`,
      title,
      category,
      date: new Date().toLocaleDateString('fa-IR'),
      price: price || 'توافقی',
      note,
    };
    const updated = [newItem, ...favoritesList];
    setFavoritesList(updated);
    localStorage.setItem(`favorites_${userEmail}`, JSON.stringify(updated));
  };

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [mobile, setMobile] = useState('');
  const [avatar, setAvatar] = useState('');

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Support ticket creation states
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketGame, setTicketGame] = useState('Call of Duty');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketsList, setTicketsList] = useState<any[]>([]);

  // Messages / Support Chat states
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [newChatMessage, setNewChatMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Settings states
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [siteAlerts, setSiteAlerts] = useState(true);

  // Privacy states
  const [hideEmail, setHideEmail] = useState(false);
  const [hideMobile, setHideMobile] = useState(false);

  // Fetch complete profile from real API
  const fetchProfile = async () => {
    try {
      const res = await fetch(`/api/users/${userEmail}/profile`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        setUsername(data.username || '');
        setMobile(data.mobile || '');
        setAvatar(data.avatar || '');
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
        setHideEmail(!!data.hideEmail);
        setHideMobile(!!data.hideMobile);
        setEmailAlerts(data.emailAlerts !== false);
        setSmsAlerts(data.smsAlerts !== false);
        setSiteAlerts(data.siteAlerts !== false);
      } else {
        setError(isFarsi ? 'خطا در بارگذاری اطلاعات کاربری.' : 'Failed to fetch user profile.');
      }
    } catch (err) {
      setError(isFarsi ? 'ارتباط با سرور برقرار نشد.' : 'Server connection failed.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch User Tickets
  const fetchTickets = async () => {
    try {
      const res = await fetch('/api/tickets');
      if (res.ok) {
        const allTickets = await res.json();
        const userTickets = allTickets.filter((t: any) => t.userEmail?.toLowerCase() === userEmail.toLowerCase());
        setTicketsList(userTickets);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch Support Chat messages
  const fetchChat = async () => {
    try {
      setChatLoading(true);
      const res = await fetch(`/api/admin/chat/messages?email=${encodeURIComponent(userEmail)}`);
      if (res.ok) {
        const data = await res.json();
        // filter messages for this user
        setChatMessages(
          data.filter(
            (msg: any) =>
              msg.userEmail?.toLowerCase() === userEmail.toLowerCase() ||
              msg.email?.toLowerCase() === userEmail.toLowerCase(),
          ),
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchTickets();
    fetchChat();

    // Setup polling for chat and notifications
    const interval = setInterval(() => {
      fetchTickets();
      if (activeTab === 'chat') {
        fetchChat();
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [userEmail, activeTab]);

  // Handle Edit Profile Form
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch(`/api/users/${userEmail}/profile/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          mobile,
          avatar,
          firstName,
          lastName,
          hideEmail,
          hideMobile,
          emailAlerts,
          smsAlerts,
          siteAlerts,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(isFarsi ? 'پروفایل شما با موفقیت بروزرسانی شد.' : 'Profile updated successfully.');
        setProfile(data.user);
      } else {
        setError(data.error || (isFarsi ? 'بروزرسانی با خطا مواجه شد.' : 'Update failed.'));
      }
    } catch (err) {
      setError(isFarsi ? 'خطا در اتصال به سرور.' : 'Server connection error.');
    }
  };

  // Handle Password Change Form
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (newPassword !== confirmPassword) {
      setError(isFarsi ? 'کلمه عبور جدید با تایید آن مطابقت ندارد.' : 'New password confirmation mismatch.');
      return;
    }

    try {
      const res = await fetch(`/api/users/${userEmail}/profile/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(isFarsi ? 'کلمه عبور شما با موفقیت تغییر کرد.' : 'Password updated successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        fetchProfile();
      } else {
        setError(data.error || (isFarsi ? 'تغییر رمز عبور ناموفق بود.' : 'Password change failed.'));
      }
    } catch (err) {
      setError(isFarsi ? 'خطا در اتصال به سرور.' : 'Server connection error.');
    }
  };

  // Handle Toggle 2FA
  const handleToggle2FA = async () => {
    setError('');
    setSuccessMsg('');
    try {
      const res = await fetch(`/api/users/${userEmail}/profile/2fa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(
          data.is2FAEnabled
            ? isFarsi
              ? 'امنیت دو مرحله‌ای فعال شد.'
              : 'Two-Factor Authentication enabled.'
            : isFarsi
              ? 'امنیت دو مرحله‌ای غیرفعال شد.'
              : 'Two-Factor Authentication disabled.',
        );
        fetchProfile();
      } else {
        setError(isFarsi ? 'خطایی رخ داد.' : 'An error occurred.');
      }
    } catch (err) {
      setError(isFarsi ? 'ارتباط با سرور قطع است.' : 'Server connection error.');
    }
  };

  // Submit a new ticket
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      setError(isFarsi ? 'لطفا تمامی فیلدها را پر کنید.' : 'Please fill all fields.');
      return;
    }

    const newTicket = {
      id: `T-${Math.floor(Math.random() * 9000 + 1000)}`,
      userEmail,
      game: ticketGame,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      details: {},
      messages: [
        {
          id: `m-${Math.random()}`,
          sender: 'user',
          text: ticketMessage,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket }),
      });
      if (res.ok) {
        setSuccessMsg(isFarsi ? 'تیکت شما با موفقیت ثبت گردید.' : 'Ticket submitted successfully.');
        setTicketSubject('');
        setTicketMessage('');
        fetchTickets();
      } else {
        setError(isFarsi ? 'خطا در ثبت تیکت.' : 'Failed to submit ticket.');
      }
    } catch (err) {
      setError(isFarsi ? 'خطا در برقراری ارتباط.' : 'Connection error.');
    }
  };

  // Close a ticket
  const handleCloseTicket = async (ticketId: string) => {
    try {
      const res = await fetch(`/api/tickets/${ticketId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Closed' }),
      });
      if (res.ok) {
        fetchTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add message inside an existing ticket
  const [replyMessageText, setReplyMessageText] = useState<{ [key: string]: string }>({});
  const handleAddMessageToTicket = async (ticketId: string) => {
    const text = replyMessageText[ticketId];
    if (!text || !text.trim()) return;

    try {
      const res = await fetch(`/api/tickets/${ticketId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, sender: 'user' }),
      });
      if (res.ok) {
        setReplyMessageText((prev) => ({ ...prev, [ticketId]: '' }));
        fetchTickets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Support Chat Message Send
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatMessage.trim()) return;

    try {
      const res = await fetch('/api/admin/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail,
          sender: 'user',
          text: newChatMessage,
        }),
      });
      if (res.ok) {
        setNewChatMessage('');
        fetchChat();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Mark Notifications as Read
  const handleMarkNotificationsRead = async () => {
    try {
      await fetch(`/api/users/${userEmail}/notifications/read-all`, { method: 'POST' });
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  // On small screens the tabs are one horizontal row: keep the active chip visible.
  const scrollActiveTabIntoView = () => {
    const list = navListRef.current;
    const active = list?.querySelector<HTMLElement>('.up-nav.is-active');
    if (!list || !active || list.scrollWidth <= list.clientWidth + 4) return;
    const listRect = list.getBoundingClientRect();
    const itemRect = active.getBoundingClientRect();
    const delta = itemRect.left - listRect.left - (listRect.width - itemRect.width) / 2;
    if (Math.abs(delta) < 4) return;
    list.scrollBy({
      left: delta,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  useEffect(() => {
    scrollActiveTabIntoView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  if (loading) {
    return (
      <div
        className="up-root max-w-7xl mx-auto my-6 px-4 py-6"
        dir={isFarsi ? 'rtl' : 'ltr'}
        aria-busy="true"
        aria-label={isFarsi ? 'در حال بارگذاری پنل کاربری' : 'Loading your panel'}
      >
        <div className="up-skeleton h-[150px] sm:h-[132px] rounded-[1.75rem]" />
        <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 lg:grid-cols-4">
          <div className="up-skeleton hidden h-[440px] rounded-3xl lg:block lg:col-span-1" />
          <div className="min-w-0 lg:col-span-3">
            <div className="up-skeleton h-[62px] rounded-3xl lg:hidden" />
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-0 xl:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="up-skeleton h-[140px] rounded-3xl" />
              ))}
            </div>
            <div className="up-skeleton mt-5 h-56 rounded-3xl sm:mt-6" />
          </div>
        </div>
        <span className="sr-only">{isFarsi ? 'صبر کنید…' : 'Please wait…'}</span>
      </div>
    );
  }

  // Count metrics for User Dashboard
  const valuationTickets = ticketsList.filter((t) => t.game !== 'نوبت معامله (چت‌بات)' && t.game !== 'واسطه آنلاین');
  const pendingValuations = valuationTickets.filter((t) => t.status === 'Pending_Review').length;
  const activeTickets = ticketsList.filter((t) => t.status !== 'Closed').length;
  const notificationsCount = profile?.notifications?.filter((n: any) => !n.read).length || 0;
  const displayName = profile?.firstName
    ? `${profile.firstName} ${profile.lastName || ''}`.trim()
    : profile?.username || userEmail.split('@')[0];


  return (
    <div className="up-root max-w-7xl mx-auto my-6 px-4 py-6" dir={isFarsi ? 'rtl' : 'ltr'}>
      {/* Profile hero header */}
      <header className="up-hero mb-6 sm:mb-8">
        <span aria-hidden="true" className="up-hero-orb up-hero-orb--one" />
        <span aria-hidden="true" className="up-hero-orb up-hero-orb--two" />
        <div className="relative flex flex-wrap items-center gap-4 sm:gap-5">
          <button onClick={onClose} aria-label={isFarsi ? 'بازگشت' : 'Back'} className="up-back">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="up-hero-avatar">
            {profile?.avatar && /^https?:\/\//.test(profile.avatar) ? (
              <img src={profile.avatar} alt="" className="h-full w-full rounded-full object-cover" />
            ) : profile?.avatar ? (
              <span className="text-2xl font-black">{profile.avatar}</span>
            ) : (
              <FantasyAvatar seed={userEmail} name={displayName} className="h-full w-full" />
            )}
          </span>
          <div className="min-w-0 flex-1 basis-52">
            <p className="up-hero-kicker">{isFarsi ? 'پورتال کاربری ایران کالیبر' : 'Iran Caliber User Portal'}</p>
            <h1 className="up-hero-name truncate">{displayName}</h1>
            <p className="up-hero-mail font-mono">{userEmail}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="up-chip font-mono uppercase">{profile?.role || 'USER'}</span>
            <span className="up-chip">
              <Clock className="h-3.5 w-3.5" />
              {profile?.securityLogs?.[0]?.timestamp || (isFarsi ? 'امروز' : 'Today')}
            </span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Profile Sidebar Tabs */}
        <aside
          aria-label={isFarsi ? 'بخش‌های پنل کاربری' : 'User panel sections'}
          className="up-sidebar lg:col-span-1 self-start lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto premium-scrollbar glass-liquid flex flex-col gap-1 p-3 sm:p-4 rounded-3xl"
        >
          <div className="up-side-profile">
            <span className="up-side-avatar">
              {profile?.avatar && /^https?:\/\//.test(profile.avatar) ? (
                <img src={profile.avatar} alt="" className="h-full w-full rounded-full object-cover" />
              ) : profile?.avatar ? (
                <span className="text-lg font-black">{profile.avatar}</span>
              ) : (
                <FantasyAvatar seed={userEmail} name={displayName} className="h-full w-full" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-black text-slate-900 dark:text-white truncate">{displayName}</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-mono mt-0.5">{userEmail}</p>
            </div>
          </div>

          <div ref={navListRef} className="up-nav-list no-scrollbar">
          {[
            { id: 'dashboard', label: isFarsi ? 'داشبورد کاربری' : 'Dashboard', icon: Sliders },
            { id: 'info', label: isFarsi ? 'مشخصات حساب' : 'Personal Info', icon: User },
            { id: 'edit', label: isFarsi ? 'ویرایش پروفایل' : 'Edit Profile', icon: Camera },
            { id: 'security', label: isFarsi ? 'امنیت و دستگاه‌ها' : 'Security Settings', icon: Shield },
            { id: 'valuations', label: isFarsi ? 'درخواست‌های تخمین' : 'Valuations', icon: FileText },
            { id: 'favorites', label: isFarsi ? 'علاقه‌مندی‌ها' : 'Favorites & Saved', icon: Heart },
            { id: 'tickets', label: isFarsi ? 'تیکت‌های پشتیبانی' : 'Support Tickets', icon: HelpCircle },
            { id: 'chat', label: isFarsi ? 'چت با پشتیبانی' : 'Secure Chat', icon: MessageSquare },
            { id: 'payments', label: isFarsi ? 'مدیریت پرداخت‌ها' : 'Payments', icon: CreditCard },
            {
              id: 'notifications',
              label: `${isFarsi ? 'اعلان‌ها' : 'Notifications'} (${notificationsCount})`,
              icon: Bell,
            },
            { id: 'settings', label: isFarsi ? 'تنظیمات سامانه' : 'System Settings', icon: Sliders },
            { id: 'privacy', label: isFarsi ? 'حریم خصوصی' : 'Privacy & Data', icon: Lock },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setError('');
                  setSuccessMsg('');
                }}
                className={`up-nav ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}

          {(profile?.role === 'ADMIN' || profile?.role === 'Super Admin') && (
            <button
              onClick={() => {
                window.history.pushState(null, '', '/admin');
                window.dispatchEvent(new Event('popstate'));
              }}
              className="up-nav up-nav--admin"
            >
              <Shield className="h-4.5 w-4.5" />
              <span>{isFarsi ? ' ورود به پنل مدیریت' : ' Enter Admin Panel'}</span>
            </button>
          )}

          <div className="up-side-divider" />
          <button onClick={onLogout} className="up-nav up-nav--danger">
            <Lock className="h-4.5 w-4.5" />
            <span>{isFarsi ? 'خروج از حساب' : 'Logout'}</span>
          </button>
          </div>
        </aside>

        {/* Dynamic Detail Content Panel */}
        <div className="up-content lg:col-span-3 flex flex-col gap-5 sm:gap-6 min-w-0">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl text-xs font-bold shadow-md">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold shadow-md">
              {successMsg}
            </div>
          )}

          {/* Tab Content: Dashboard */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats bento layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="up-stat glass-liquid relative overflow-hidden rounded-3xl">
                  <span aria-hidden="true" className="up-stat-bar bg-gradient-to-r from-violet-500 to-fuchsia-500" />
                  <span className="up-stat-icon bg-gradient-to-br from-violet-600 to-fuchsia-600">
                    <FileText className="h-4 w-4" />
                  </span>
                  <p className="up-stat-label">
                    {isFarsi ? 'درخواست‌های فعال' : 'Active Valuations'}
                  </p>
                  <p className="up-stat-value">{valuationTickets.length}</p>
                  <p className="up-stat-sub">
                    {pendingValuations} {isFarsi ? 'در انتظار بررسی' : 'pending review'}
                  </p>
                </div>
                <div className="up-stat glass-liquid relative overflow-hidden rounded-3xl">
                  <span aria-hidden="true" className="up-stat-bar bg-gradient-to-r from-indigo-500 to-sky-400" />
                  <span className="up-stat-icon bg-gradient-to-br from-indigo-600 to-sky-500">
                    <HelpCircle className="h-4 w-4" />
                  </span>
                  <p className="up-stat-label">
                    {isFarsi ? 'تیکت‌های باز پشتیبانی' : 'Open Support Tickets'}
                  </p>
                  <p className="up-stat-value">{activeTickets}</p>
                  <p className="up-stat-sub">
                    {ticketsList.length} {isFarsi ? 'تیکت در کل' : 'tickets total'}
                  </p>
                </div>
                <div className="up-stat glass-liquid relative overflow-hidden rounded-3xl">
                  <span aria-hidden="true" className="up-stat-bar bg-gradient-to-r from-cyan-400 to-blue-500" />
                  <span className="up-stat-icon bg-gradient-to-br from-cyan-500 to-blue-600">
                    <MessageSquare className="h-4 w-4" />
                  </span>
                  <p className="up-stat-label">
                    {isFarsi ? 'پیام‌های پشتیبانی' : 'Support Messages'}
                  </p>
                  <p className="up-stat-value">{chatMessages.length}</p>
                  <p className="up-stat-sub">
                    {isFarsi ? 'چت امن با کارشناسان' : 'Secure coordination messages'}
                  </p>
                </div>
                <div className="up-stat glass-liquid relative overflow-hidden rounded-3xl">
                  <span aria-hidden="true" className="up-stat-bar bg-gradient-to-r from-amber-400 to-pink-500" />
                  <span className="up-stat-icon bg-gradient-to-br from-amber-500 to-pink-600">
                    <Bell className="h-4 w-4" />
                  </span>
                  <p className="up-stat-label">
                    {isFarsi ? 'اعلان‌های سیستمی' : 'New Notifications'}
                  </p>
                  <p className="up-stat-value">{notificationsCount}</p>
                  <p className="up-stat-sub">{isFarsi ? 'خوانده نشده' : 'unread events'}</p>
                </div>
              </div>

              {/* Welcome card */}
              <div className="up-welcome relative overflow-hidden rounded-3xl p-5 sm:p-6">
                <span aria-hidden="true" className="up-welcome-orb" />
                <div className="relative flex items-start gap-3.5">
                  <span className="up-welcome-icon">
                    <FantasyAvatar seed={userEmail} name={displayName} className="h-full w-full" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="up-welcome-title text-base font-black">
                      {isFarsi ? `سلام ${displayName}، خوش آمدید!` : `Welcome back, ${displayName}!`}
                    </h2>
                    <p className="up-welcome-text text-xs mt-1.5 leading-relaxed">
                      {isFarsi
                        ? 'از این پنل مجهز و یکپارچه می‌توانید تاریخچه تخمین اکانت‌های خود را بررسی کرده، گواهی کارشناسی دانلود نمایید، تیکت پشتیبانی ایجاد کنید یا به صورت مستقیم و آنی با متخصصان ما چت کنید.'
                        : 'Use this workspace to monitor your valuation statuses, print certificates, submit tickets, and talk to game specialists directly.'}
                    </p>
                  </div>
                </div>
                <div className="relative flex flex-wrap gap-2 mt-4">
                  <span className="up-welcome-chip">
                    <Clock className="h-3.5 w-3.5" />
                    {isFarsi ? 'آخرین ورود:' : 'Last Login:'} {profile?.securityLogs?.[0]?.timestamp || (isFarsi ? 'امروز' : 'Today')}
                  </span>
                  <span className="up-welcome-chip font-mono">IP: {profile?.securityLogs?.[0]?.ip || '185.120.44.11'}</span>
                </div>
              </div>

              {/* Recent Activity Timeline */}
              <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
                <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-purple-500 animate-pulse" />
                  <span>{isFarsi ? 'آخرین فعالیت‌های حساب شما' : 'Recent Account Activities'}</span>
                </h3>
                <div className="space-y-4">
                  {profile?.securityLogs &&
                    profile.securityLogs.slice(0, 4).map((log: any, idx: number) => (
                      <div
                        key={idx}
                        className="up-log text-right"
                      >
                        <span aria-hidden="true" className="up-log-dot" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{log.action}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {log.timestamp} • {log.ip} • {log.device}
                          </p>
                        </div>
                        <span className="up-pill">
                          {log.status || (isFarsi ? 'موفق' : 'Success')}
                        </span>
                      </div>
                    ))}
                  {(!profile?.securityLogs || profile.securityLogs.length === 0) && (
                    <p className="text-center py-6 text-xs text-slate-500">
                      {isFarsi ? 'هیچ فعالیتی ثبت نشده است.' : 'No recent activities recorded.'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab Content: Personal Info */}
          {activeTab === 'info' && (
            <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6 space-y-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                {isFarsi ? 'اطلاعات کامل شناسنامه کاربری' : 'Personal Identification File'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="up-tile">
                  <span className="up-tile-label">
                    {isFarsi ? 'نام و نام خانوادگی:' : 'First and Last Name'}
                  </span>
                  <p className="up-tile-value">
                    {profile?.firstName
                      ? `${profile.firstName} ${profile.lastName || ''}`
                      : isFarsi
                        ? 'مشخص نشده'
                        : 'Not Configured'}
                  </p>
                </div>
                <div className="up-tile">
                  <span className="up-tile-label">{isFarsi ? 'نام کاربری سامانه:' : 'Username'}</span>
                  <p className="up-tile-value font-mono">
                    {profile?.username || 'Reza_Clash'}
                  </p>
                </div>
                <div className="up-tile">
                  <span className="up-tile-label">
                    {isFarsi ? 'آدرس ایمیل متصل:' : 'Primary Email'}
                  </span>
                  <p className="up-tile-value font-mono">{userEmail}</p>
                </div>
                <div className="up-tile">
                  <span className="up-tile-label">
                    {isFarsi ? 'شماره موبایل کاربری:' : 'Mobile Number'}
                  </span>
                  <p className="up-tile-value font-mono">
                    {profile?.mobile || '09123456789'}
                  </p>
                </div>
                <div className="up-tile">
                  <span className="up-tile-label">
                    {isFarsi ? 'تاریخ عضویت در سیستم:' : 'Date Joined'}
                  </span>
                  <p className="up-tile-value font-mono">
                    {profile?.createdAt || '2026-06-15 11:22'}
                  </p>
                </div>
                <div className="up-tile">
                  <span className="up-tile-label">
                    {isFarsi ? 'آخرین فعالیت سیستمی:' : 'Last Site Interaction'}
                  </span>
                  <p className="up-tile-value font-mono">
                    {profile?.securityLogs?.[0]?.timestamp || '2026-07-16 14:02'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content: Edit Profile */}
          {activeTab === 'edit' && (
            <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white mb-6">
                {isFarsi ? 'تغییر و ویرایش فیلدهای پروفایل' : 'Customize & Update Profile Information'}
              </h2>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'نام:' : 'First Name:'}
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'نام خانوادگی:' : 'Last Name:'}
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'نام کاربری:' : 'Username:'}
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'شماره موبایل:' : 'Mobile Number:'}
                    </label>
                    <input
                      type="text"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="retro-btn inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 text-xs font-black text-white shadow-lg shadow-indigo-600/25 cursor-pointer"
                  style={{ minHeight: '44px' }}
                >
                  <Save className="h-4 w-4 inline-block mr-1" />
                  <span>{isFarsi ? 'ذخیره تنظیمات پروفایل' : 'Save Profile Badges'}</span>
                </button>
              </form>
            </div>
          )}

          {/* Tab Content: Security */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {/* Change Password Panel */}
              <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
                <h2 className="text-base font-black text-slate-900 dark:text-white mb-6">
                  {isFarsi ? 'تغییر رمز عبور حساب کاربری' : 'Change Password Session'}
                </h2>
                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'رمز عبور فعلی:' : 'Current Password:'}
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'رمز عبور جدید:' : 'New Password:'}
                    </label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'تکرار رمز عبور جدید:' : 'Confirm New Password:'}
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="retro-btn inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 text-xs font-black text-white shadow-lg shadow-indigo-600/25 cursor-pointer mt-2"
                    style={{ minHeight: '44px' }}
                  >
                    <span>{isFarsi ? 'بروزرسانی کلمه عبور' : 'Update Password'}</span>
                  </button>
                </form>
              </div>

              {/* Two-Factor Authentication (2FA) */}
              <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">
                      {isFarsi ? 'احراز هویت دو مرحله‌ای (2FA)' : 'Two-Factor Authentication (2FA)'}
                    </h3>
                    <p className="text-3xs text-slate-500 mt-1 leading-relaxed">
                      {isFarsi
                        ? 'با فعال‌سازی این قابلیت، ورود به حساب نیاز به تایید پیامکی یا نرم‌افزار گوگل خواهد داشت.'
                        : 'Enforce maximum account shielding by requesting validation OTP on login.'}
                    </p>
                  </div>
                  <button
                    onClick={handleToggle2FA}
                    className={`rounded-xl px-4 py-2.5 text-xs font-black transition cursor-pointer active:scale-95 ${
                      profile?.is2FAEnabled
                        ? 'bg-rose-500/15 border border-rose-500/30 text-rose-500'
                        : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-500'
                    }`}
                    style={{ minHeight: '44px' }}
                  >
                    {profile?.is2FAEnabled
                      ? isFarsi
                        ? 'غیرفعال‌سازی ۲مرحله‌ای'
                        : 'Disable 2FA'
                      : isFarsi
                        ? 'فعال‌سازی رمز دومرحله‌ای'
                        : 'Enable 2FA'}
                  </button>
                </div>
              </div>

              {/* Connected Devices & Active Sessions */}
              <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
                <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4">
                  {isFarsi ? 'مدیریت دستگاه‌ها و نشست‌های فعال' : 'Active Hardware Sessions'}
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50/50 dark:bg-white/2 border border-slate-100 dark:border-white/5">
                    <div className="flex items-center gap-3">
                      <Monitor className="h-5 w-5 text-purple-400" />
                      <div>
                        <p className="text-xs font-black text-slate-800 dark:text-slate-200">
                          Chrome / Windows 11 (دستگاه فعلی)
                        </p>
                        <p className="text-3xs text-slate-400 font-mono mt-0.5">IP: 185.120.44.11 • تهران، ایران</p>
                      </div>
                    </div>
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-2.5 py-1 rounded-md font-black uppercase">
                      ACTIVE NOW
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50/50 dark:bg-white/2 border border-slate-100 dark:border-white/5 opacity-60">
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-slate-400" />
                      <div>
                        <p className="text-xs font-black text-slate-800 dark:text-slate-200">Safari / iPhone 13 Pro</p>
                        <p className="text-3xs text-slate-400 font-mono mt-0.5">IP: 5.112.48.92 • کرج، ایران</p>
                      </div>
                    </div>
                    <button className="text-[10px] text-red-400 font-bold hover:underline cursor-pointer">
                      {isFarsi ? 'پایان نشست' : 'Terminate'}
                    </button>
                  </div>
                </div>
                <button className="text-[10px] text-red-500 font-black mt-4 hover:underline block cursor-pointer">
                  {isFarsi ? 'خروج و ابطال تمامی نشست‌های دیگر' : 'Force sign out of all other terminals'}
                </button>
              </div>
            </div>
          )}

          {/* Tab Content: Valuations */}
          {activeTab === 'valuations' && (
            <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white mb-6">
                {isFarsi ? 'درخواست‌های تخمین قیمت شما' : 'Your Digital Account Valuations'}
              </h2>
              <div className="space-y-4">
                {valuationTickets.length === 0 ? (
                  <p className="text-center py-12 text-slate-500 text-xs">
                    {isFarsi ? 'هیچ درخواست تخمینی ثبت نکرده‌اید.' : 'You have no account appraisals requested yet.'}
                  </p>
                ) : (
                  valuationTickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="up-item p-4 rounded-2xl border border-slate-200/60 bg-white/70 dark:border-white/10 dark:bg-white/5"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-3xs font-mono bg-purple-500/10 text-purple-400 px-2 py-1 rounded-md">
                          {ticket.id}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            ticket.status === 'Reviewed'
                              ? 'bg-emerald-500/10 text-emerald-500'
                              : 'bg-amber-500/10 text-amber-500'
                          }`}
                        >
                          {ticket.status === 'Reviewed'
                            ? isFarsi
                              ? 'پاسخ داده شده'
                              : 'Reviewed'
                            : isFarsi
                              ? 'در حال بررسی دستی'
                              : 'Pending Review'}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-800 dark:text-white mt-2">{ticket.game}</h4>

                      {ticket.assessedValueUsd ? (
                        <div className="mt-3 p-3 bg-purple-500/5 border border-purple-500/10 rounded-xl">
                          <span className="text-3xs text-purple-400 block">
                            {isFarsi ? 'قیمت تعیین شده توسط کارشناس:' : 'Certified appraisal valuation:'}
                          </span>
                          <p className="text-lg font-black text-purple-400 mt-1">${ticket.assessedValueUsd} USD</p>
                          {ticket.adminComment && (
                            <p className="text-3xs text-slate-400 mt-2 leading-relaxed font-semibold">
                              <strong>{isFarsi ? 'توضیحات کارشناس ارشد:' : 'Specialist remark:'}</strong>{' '}
                              {ticket.adminComment}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-3xs text-slate-500 mt-3 leading-relaxed">
                          {isFarsi
                            ? 'مدیر کلش آو کلنز / فیفا در حال مطالعه اسکرین شات ارسالی شما است. میانگین مدت زمان کارشناسی ۱ الی ۳ ساعت است.'
                            : 'Speciaists are reviewing your manual screenshot file. Estimated resolution time is 1-3 hours.'}
                        </p>
                      )}

                      <div className="mt-4 flex gap-2 justify-end">
                        <button className="text-[10px] bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-xl font-bold cursor-pointer hover:bg-slate-200 dark:hover:bg-white/10">
                          {isFarsi ? 'دانلود گزارش کارشناسی (PDF)' : 'Print Certificate'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab Content: Support Tickets */}
          {activeTab === 'tickets' && (
            <div className="space-y-6">
              {/* Create New Ticket Form */}
              <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
                <h2 className="text-base font-black text-slate-900 dark:text-white mb-6">
                  {isFarsi ? 'ثبت و ارسال تیکت پشتیبانی جدید' : 'Open a Support Ticket'}
                </h2>
                <form onSubmit={handleCreateTicket} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                        {isFarsi ? 'موضوع تیکت:' : 'Subject:'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={isFarsi ? 'مثال: سوال در مورد معامله واسطه' : 'e.g., Question about escrow'}
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                        {isFarsi ? 'دسته بندی بازی / بخش:' : 'Category / Department:'}
                      </label>
                      <select
                        value={ticketGame}
                        onChange={(e) => setTicketGame(e.target.value)}
                        className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                      >
                        <option value="Call of Duty">Call of Duty: Mobile</option>
                        <option value="Clash of Clans">Clash of Clans</option>
                        <option value="eFootball">eFootball Pro</option>
                        <option value="واسطه آنلاین">{isFarsi ? 'واسطه‌گری آنلاین' : 'Online Escrow'}</option>
                        <option value="بخش مالی">{isFarsi ? 'بخش حسابداری و تسویه' : 'Finance & Accounting'}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'شرح تیکت:' : 'Detailed Message:'}
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder={
                        isFarsi
                          ? 'لطفا جزئیات سوال یا مشکل خود را کامل بنویسید...'
                          : 'Explain your issue or question...'
                      }
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>

                  {/* File Attachment Upload emulator */}
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'پیوست فایل یا تصویر کمکی (اختیاری):' : 'Attachment (Optional):'}
                    </label>
                    <div className="border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl p-4 text-center cursor-pointer hover:border-purple-500 transition">
                      <Upload className="h-5 w-5 text-slate-400 mx-auto mb-2" />
                      <span className="text-3xs text-slate-500">
                        {isFarsi ? 'فایل خود را اینجا رها کنید یا کلیک نمایید' : 'Click to select or drop files here'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="retro-btn inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 text-xs font-black text-white shadow-lg shadow-indigo-600/25 cursor-pointer mt-2"
                    style={{ minHeight: '44px' }}
                  >
                    <span>{isFarsi ? 'ارسال تیکت پشتیبانی' : 'Dispatch Ticket'}</span>
                  </button>
                </form>
              </div>

              {/* Tickets List */}
              <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
                <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4">
                  {isFarsi ? 'تاریخچه تیکت‌های پشتیبانی شما' : 'Your Ticket Archive'}
                </h3>
                <div className="space-y-4">
                  {ticketsList.length === 0 ? (
                    <p className="text-center py-6 text-slate-500 text-xs">
                      {isFarsi ? 'تیکت پشتیبانی فعالی یافت نشد.' : 'No active tickets registered.'}
                    </p>
                  ) : (
                    ticketsList.map((ticket) => (
                      <div
                        key={ticket.id}
                        className="up-item p-4 rounded-2xl border border-slate-200/60 bg-white/70 dark:border-white/10 dark:bg-white/5"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-3xs font-mono font-bold text-purple-400">
                            {ticket.id} • {ticket.game}
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              ticket.status === 'Closed'
                                ? 'bg-slate-100 dark:bg-white/5 text-slate-500'
                                : 'bg-emerald-500/10 text-emerald-500 animate-pulse'
                            }`}
                          >
                            {ticket.status}
                          </span>
                        </div>

                        {/* Messages Inside Ticket */}
                        <div className="space-y-2.5 max-h-48 overflow-y-auto mb-3 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                          {ticket.messages &&
                            ticket.messages.map((m: any, idx: number) => (
                              <div
                                key={idx}
                                className={`p-2 rounded-xl text-xs text-right max-w-[85%] ${
                                  m.sender === 'user'
                                    ? 'bg-purple-500/15 border border-purple-500/20 mr-auto text-left'
                                    : 'bg-slate-100 dark:bg-white/10 ml-auto'
                                }`}
                                dir="rtl"
                              >
                                <p className="text-3xs font-bold text-slate-400 mb-1">
                                  {m.sender === 'user'
                                    ? isFarsi
                                      ? 'شما'
                                      : 'You'
                                    : isFarsi
                                      ? 'پشتیبان ایران کالیبر'
                                      : 'Iran Caliber Support'}
                                </p>
                                <p className="text-3xs text-slate-800 dark:text-slate-200 font-semibold whitespace-pre-line">
                                  {m.text}
                                </p>
                                <span className="text-[8px] text-slate-500 block mt-1 text-left font-mono">
                                  {m.createdAt}
                                </span>
                              </div>
                            ))}
                        </div>

                        {/* Escrow Case Tracker button */}
                        {(ticket.game === 'واسطه آنلاین' || ticket.caseId) && (
                          <div className="mb-3">
                            <button
                              onClick={() => {
                                const id = ticket.caseId || `IRA-2026-${ticket.id.replace(/\D/g, '') || '123456'}`;
                                window.history.pushState({}, '', `/cases/${id}`);
                              }}
                              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl py-2.5 text-xs font-black transition-all cursor-pointer shadow-lg shadow-purple-500/10"
                            >
                              <span>
                                {' '}
                                {isFarsi ? 'پیگیری پرونده اختصاصی واسطه‌گری' : 'Track Dedicated Escrow Case'}
                              </span>
                            </button>
                          </div>
                        )}

                        {/* Reply to this ticket form */}
                        {ticket.status !== 'Closed' && (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={replyMessageText[ticket.id] || ''}
                              onChange={(e) =>
                                setReplyMessageText((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                              }
                              placeholder={isFarsi ? 'پاسخ خود را اینجا بنویسید...' : 'Type message detail...'}
                              className="flex-1 rounded-xl glass-input px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                            <button
                              onClick={() => handleAddMessageToTicket(ticket.id)}
                              className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl px-4 text-xs font-bold transition-all cursor-pointer"
                            >
                              {isFarsi ? 'ارسال' : 'Send'}
                            </button>
                            <button
                              onClick={() => handleCloseTicket(ticket.id)}
                              className="border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-xl px-3 text-xs font-bold transition-all cursor-pointer"
                              title={isFarsi ? 'بستن تیکت' : 'Close Ticket'}
                            >
                              {isFarsi ? 'بستن' : 'Close'}
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payments' && <PaymentsPanel userEmail={userEmail} isFarsi={isFarsi} />}

          {/* Tab Content: Secure Support Chat */}
          {activeTab === 'chat' && <Messenger userEmail={userEmail} isFarsi={isFarsi} mode="user" />}

          {/* Tab Content: Notifications */}
          {activeTab === 'notifications' && (
            <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6">
              <div className="flex justify-between items-center mb-6 pb-2 border-b border-slate-200 dark:border-white/5">
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  {isFarsi ? 'اعلان‌های حساب شما' : 'Your Notifications Archive'}
                </h2>
                <button
                  onClick={handleMarkNotificationsRead}
                  className="text-xs text-purple-400 hover:text-purple-300 font-bold underline cursor-pointer"
                >
                  {isFarsi ? 'علامت‌گذاری همه به عنوان خوانده شده' : 'Mark all events as read'}
                </button>
              </div>

              <div className="space-y-3">
                {!profile?.notifications || profile.notifications.length === 0 ? (
                  <p className="text-center py-12 text-slate-500 text-xs">
                    {isFarsi ? 'هیچ اعلانی در حال حاضر وجود ندارد.' : 'You have no system notifications.'}
                  </p>
                ) : (
                  profile.notifications.map((n: any) => (
                    <div
                      key={n.id}
                      className={`p-4 rounded-2xl border transition ${
                        n.read
                          ? 'bg-slate-50/50 dark:bg-white/2 border-transparent opacity-65'
                          : 'bg-purple-500/5 border-purple-500/15'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${
                            n.type === 'success'
                              ? 'bg-emerald-500'
                              : n.type === 'warn'
                                ? 'bg-amber-500'
                                : 'bg-indigo-400'
                          }`}
                        />
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-normal">
                            {n.text}
                          </p>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block font-mono">
                            {n.date}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab Content: Settings */}
          {activeTab === 'settings' && (
            <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6 space-y-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                {isFarsi ? 'تنظیمات شخصی‌سازی سامانه' : 'Platform Preferences'}
              </h2>

              <div className="space-y-4">
                {/* Theme setting toggler */}
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">
                      {isFarsi ? 'حالت شب / تاریک (Dark Mode):' : 'System Theme:'}
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5">
                      {isFarsi ? 'رنگ مشکی عمیق برای سلامت چشم' : 'Deep coal slate background'}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                  >
                    {isDarkMode ? (
                      <Sun className="h-4 w-4 text-amber-500" />
                    ) : (
                      <Moon className="h-4 w-4 text-purple-400" />
                    )}
                  </button>
                </div>

                {/* Language preference setting */}
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">
                      {isFarsi ? 'زبان پیش‌فرض سامانه:' : 'System Language:'}
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5">
                      {isFarsi ? 'پشتیبانی کامل از زبان‌های فارسی و انگلیسی' : 'Bi-directional LTR/RTL support'}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsFarsiGlobal(!isFarsiGlobal)}
                    className="rounded-xl px-4 py-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-bold"
                  >
                    {isFarsiGlobal ? 'ENGLISH' : 'فارسی'}
                  </button>
                </div>

                {/* Email notification toggle */}
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">
                      {isFarsi ? 'اعلان‌های ایمیلی:' : 'Email Notifications:'}
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5">
                      {isFarsi
                        ? 'ارسال فاکتور کارشناسی و تیکت‌ها به ایمیل شما'
                        : 'Receive certificates and updates directly'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                    className="h-5 w-5 accent-purple-500"
                  />
                </div>

                {/* SMS notification toggle */}
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">
                      {isFarsi ? 'پیامک وضعیت معامله واسطه:' : 'SMS Status Alerts:'}
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5">
                      {isFarsi
                        ? 'ارسال وضعیت واریز مبالغ توسط سامانه پیام کوتاه'
                        : 'Receive automated text message reminders'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={smsAlerts}
                    onChange={(e) => setSmsAlerts(e.target.checked)}
                    className="h-5 w-5 accent-purple-500"
                  />
                </div>
              </div>

              <button
                onClick={handleUpdateProfile}
                className="retro-btn inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 text-xs font-black text-white shadow-lg shadow-indigo-600/25 cursor-pointer"
              >
                <span>{isFarsi ? 'ذخیره تنظیمات اعلان' : 'Save Alerts Setting'}</span>
              </button>
            </div>
          )}

          {/* Tab Content: Privacy */}
          {activeTab === 'privacy' && (
            <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6 space-y-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white">
                {isFarsi ? 'تنظیمات حریم خصوصی و داده‌ها' : 'Privacy & Data Protection Settings'}
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">
                      {isFarsi ? 'مخفی کردن آدرس ایمیل:' : 'Hide Email in Transactions:'}
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5">
                      {isFarsi
                        ? 'جلوگیری از نمایش ایمیل به خریداران/فروشندگان معامله واسطه'
                        : 'Protect email from other traders'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hideEmail}
                    onChange={(e) => setHideEmail(e.target.checked)}
                    className="h-5 w-5 accent-purple-500"
                  />
                </div>

                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">
                      {isFarsi ? 'مخفی کردن شماره تلفن همراه:' : 'Hide Phone Number:'}
                    </p>
                    <p className="text-3xs text-slate-500 mt-0.5">
                      {isFarsi
                        ? 'فقط ادمین واسط بتواند شماره موبایل شما را مشاهده کند'
                        : 'Restricted phone validation access'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hideMobile}
                    onChange={(e) => setHideMobile(e.target.checked)}
                    className="h-5 w-5 accent-purple-500"
                  />
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                  <h3 className="text-sm font-black text-red-500 mb-2">
                    {isFarsi ? 'منطقه قرمز (حذف دائمی حساب کاربری)' : 'Permanent Account Deletion'}
                  </h3>
                  <p className="text-3xs text-slate-500 mb-4 leading-relaxed">
                    {isFarsi
                      ? 'با حذف حساب کاربری، تمامی گزارش‌های کارشناسی صادر شده، تیکت‌ها و تاریخچه گفتگوهای شما از سرورهای امن ایران کالیبر پاک خواهد شد.'
                      : 'Irreversibly delete your account together with associated transaction history and support archives.'}
                  </p>
                  <button className="rounded-xl border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 px-4 py-2.5 text-xs font-black text-red-500 cursor-pointer transition">
                    {isFarsi ? 'درخواست حذف دائمی حساب' : 'Request Permanent Erasure'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content: Favorites */}
          {activeTab === 'favorites' && (
            <div className="up-card glass-liquid rounded-3xl p-5 sm:p-6 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-200 dark:border-white/5 pb-4">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                    <span>{isFarsi ? 'آرشیو علاقه‌مندی‌ها و اکانت‌های نشان‌شده' : 'Saved Favorites & Watchlist'}</span>
                  </h2>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {isFarsi
                      ? 'لیست اکانت‌ها و دسته‌بندی‌های مهمی که برای پیگیری‌های بعدی ذخیره کرده‌اید.'
                      : 'Your customized watchlist of game accounts and references.'}
                  </p>
                </div>
              </div>

              {/* Add Custom Favorite form */}
              <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10">
                <p className="text-xs font-black text-slate-800 dark:text-slate-300 mb-3">
                  {isFarsi ? ' نشان کردن آیتم جدید' : ' Bookmark New Account Reference'}
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const title = (form.elements.namedItem('favTitle') as HTMLInputElement).value;
                    const category = (form.elements.namedItem('favCategory') as HTMLSelectElement).value;
                    const price = (form.elements.namedItem('favPrice') as HTMLInputElement).value;
                    const note = (form.elements.namedItem('favNote') as HTMLInputElement).value;
                    handleAddCustomFavorite(title, category, price, note);
                    form.reset();
                  }}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    name="favTitle"
                    type="text"
                    required
                    placeholder={isFarsi ? 'عنوان اکانت (مثال: تیکت T-445)' : 'Account title/ref'}
                    className="rounded-xl glass-input px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-none"
                  />
                  <select
                    name="favCategory"
                    className="rounded-xl glass-input px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-none bg-slate-100 dark:bg-slate-900"
                  >
                    <option value="Clash of Clans">Clash of Clans</option>
                    <option value="Call of Duty">Call of Duty Mobile</option>
                    <option value="eFootball">eFootball (PES)</option>
                    <option value="Other">سایر موارد</option>
                  </select>
                  <input
                    name="favPrice"
                    type="text"
                    placeholder={isFarsi ? 'قیمت تخمینی (اختیاری)' : 'Estimated price (optional)'}
                    className="rounded-xl glass-input px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-none"
                  />
                  <input
                    name="favNote"
                    type="text"
                    placeholder={isFarsi ? 'یادداشت شخصی' : 'Personal note'}
                    className="rounded-xl glass-input px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-none col-span-1 sm:col-span-4"
                  />
                  <button
                    type="submit"
                    className="retro-btn inline-flex min-h-10 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 text-xs font-black text-white shadow-lg shadow-indigo-600/25 cursor-pointer col-span-1 sm:col-span-4 mt-1"
                    style={{ minHeight: '36px' }}
                  >
                    {isFarsi ? 'افزودن به علاقه‌مندی‌ها' : 'Save to Watchlist'}
                  </button>
                </form>
              </div>

              {/* Favorites list display */}
              <div className="space-y-3">
                {favoritesList.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                    <p className="text-xs text-slate-500">
                      {isFarsi ? 'لیست علاقه‌مندی‌های شما خالی است.' : 'Your watchlist is empty.'}
                    </p>
                  </div>
                ) : (
                  favoritesList.map((item) => (
                    <div
                      key={item.id}
                      className="up-item p-4 rounded-2xl border border-slate-200/60 bg-white/70 dark:border-white/10 dark:bg-white/5 flex justify-between items-center gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 rounded-md px-1.5 py-0.5 font-bold">
                            {item.category}
                          </span>
                          <h4 className="text-xs font-black text-slate-800 dark:text-white">{item.title}</h4>
                        </div>
                        {item.note && (
                          <p className="text-3xs text-slate-500 dark:text-slate-400 mt-1.5">
                            {isFarsi ? ' یادداشت:' : ' Note:'} {item.note}
                          </p>
                        )}
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 font-mono">
                          {item.date} • {item.price}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveFavorite(item.id)}
                        className="p-2 text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition cursor-pointer shrink-0"
                        title={isFarsi ? 'حذف از علاقه‌مندی‌ها' : 'Remove from watchlist'}
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
