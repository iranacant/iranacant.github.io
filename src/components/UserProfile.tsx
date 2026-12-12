import React, { useState, useEffect } from 'react';
import Messenger from './Messenger';
import PaymentsPanel from './PaymentsPanel';
import { 
  User, Shield, Key, Bell, Sliders, Lock, Mail, Phone, Clock, Monitor, 
  ChevronRight, ArrowLeft, Camera, FileText, HelpCircle, CheckCircle, 
  Trash2, Eye, EyeOff, Save, Globe, Moon, Sun, MessageSquare, Send, Upload, Paperclip,
  Heart, Star, CreditCard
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
}

export default function UserProfile({
  userEmail,
  isFarsi,
  onLogout,
  isDarkMode,
  setIsDarkMode,
  isFarsiGlobal,
  setIsFarsiGlobal,
  onClose
}: UserProfileProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'info' | 'edit' | 'security' | 'valuations' | 'tickets' | 'chat' | 'notifications' | 'settings' | 'privacy' | 'favorites' | 'payments'>('dashboard');
  
  // Local state for saved favorites
  const [favoritesList, setFavoritesList] = useState<any[]>(() => {
    const saved = localStorage.getItem(`favorites_${userEmail}`);
    return saved ? JSON.parse(saved) : [
      { id: 'fav-1', title: 'اکانت کلش آف کلنز - تالار ۱۵ فول', category: 'Clash of Clans', date: '۱۴۰۵/۰۴/۱۰', price: '۸,۲۰۰,۰۰۰ تومان', note: 'بررسی شده با ضریب طلایی' },
      { id: 'fav-2', title: 'اکانت کال آف دیوتی موبایل - فول کریدیت', category: 'Call of Duty', date: '۱۴۰۵/۰۴/۱۴', price: '۵,۴۰۰,۰۰۰ تومان', note: 'دارای اسکین متیک' }
    ];
  });

  const handleRemoveFavorite = (id: string) => {
    const updated = favoritesList.filter(item => item.id !== id);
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
      note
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
        setChatMessages(data.filter((msg: any) => msg.userEmail?.toLowerCase() === userEmail.toLowerCase() || msg.email?.toLowerCase() === userEmail.toLowerCase()));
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
          siteAlerts
        })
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
        body: JSON.stringify({ currentPassword, newPassword })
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
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(
          data.is2FAEnabled 
            ? (isFarsi ? 'امنیت دو مرحله‌ای فعال شد.' : 'Two-Factor Authentication enabled.')
            : (isFarsi ? 'امنیت دو مرحله‌ای غیرفعال شد.' : 'Two-Factor Authentication disabled.')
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
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]
    };

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticket: newTicket })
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
        body: JSON.stringify({ status: 'Closed' })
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
        body: JSON.stringify({ text, sender: 'user' })
      });
      if (res.ok) {
        setReplyMessageText(prev => ({ ...prev, [ticketId]: '' }));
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
          text: newChatMessage
        })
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

  // Custom base64 avatar upload emulator
  const handleAvatarSelect = (emoji: string) => {
    setAvatar(emoji);
  };

  const avatarsList = ['👨‍💻', '👩‍💻', '🎮', '⚔️', '🏆', '🔥', '💎', '👑', '⚡', '🤖', '👾', '🌟'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  // Count metrics for User Dashboard
  const valuationTickets = ticketsList.filter(t => t.game !== 'نوبت معامله (چت‌بات)' && t.game !== 'واسطه آنلاین');
  const pendingValuations = valuationTickets.filter(t => t.status === 'Pending_Review').length;
  const activeTickets = ticketsList.filter(t => t.status !== 'Closed').length;
  const notificationsCount = profile?.notifications?.filter((n: any) => !n.read).length || 0;

  return (
    <div className="max-w-6xl mx-auto my-6 px-4 py-6" dir={isFarsi ? 'rtl' : 'ltr'}>
      {/* Upper navigation toolbar */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition text-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">
              {isFarsi ? 'پورتال کاربری ایران کالیبر' : 'Iran Caliber User Portal'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">{userEmail}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 rounded-md px-2 py-1 font-mono font-bold uppercase">
            {profile?.role || 'USER'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Profile Sidebar Tabs */}
        <div className="lg:col-span-1 flex flex-col gap-1.5 glass-panel-heavy p-4 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/30 backdrop-blur-xl">
          <div className="flex items-center gap-3 p-2 mb-4 border-b border-slate-200/50 dark:border-white/5">
            <span className="h-10 w-10 flex items-center justify-center text-2xl rounded-xl bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
              {profile?.avatar || '👨‍💻'}
            </span>
            <div className="truncate">
              <p className="text-xs font-black text-slate-900 dark:text-white truncate">
                {profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}` : (profile?.username || userEmail.split('@')[0])}
              </p>
              <p className="text-[10px] text-slate-500 truncate font-mono mt-0.5">{userEmail}</p>
            </div>
          </div>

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
            { id: 'notifications', label: `${isFarsi ? 'اعلان‌ها' : 'Notifications'} (${notificationsCount})`, icon: Bell },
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
                className={`flex items-center gap-3 w-full rounded-2xl px-4 py-3 text-xs font-black text-right transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-purple-500/15 border border-purple-500/30 text-purple-600 dark:text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                }`}
                style={{ minHeight: '44px' }}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-purple-500' : 'text-slate-500'}`} />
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
              className="flex items-center gap-3 w-full rounded-2xl px-4 py-3 text-xs font-black text-right text-purple-500 hover:bg-purple-500/10 border border-transparent transition cursor-pointer mt-4"
              style={{ minHeight: '44px' }}
            >
              <Shield className="h-4.5 w-4.5 text-purple-500" />
              <span>{isFarsi ? '🔐 ورود به پنل مدیریت' : '🔐 Enter Admin Panel'}</span>
            </button>
          )}

          <button
            onClick={onLogout}
            className="flex items-center gap-3 w-full rounded-2xl px-4 py-3 text-xs font-black text-right text-red-500 hover:bg-red-500/10 border border-transparent transition cursor-pointer mt-6"
            style={{ minHeight: '44px' }}
          >
            <Lock className="h-4.5 w-4.5 text-red-500" />
            <span>{isFarsi ? 'خروج از حساب' : 'Logout'}</span>
          </button>
        </div>

        {/* Dynamic Detail Content Panel */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl text-xs font-bold shadow-md">
              ⚠️ {error}
            </div>
          )}

          {successMsg && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold shadow-md">
              ✓ {successMsg}
            </div>
          )}

          {/* Tab Content: Dashboard */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats bento layout */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-5 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white dark:bg-slate-950/20">
                  <span className="text-3xs font-black text-slate-400 uppercase tracking-widest">{isFarsi ? 'درخواست‌های فعال' : 'Active Valuations'}</span>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{valuationTickets.length}</p>
                  <span className="text-[10px] text-slate-500">{pendingValuations} {isFarsi ? 'در انتظار بررسی' : 'pending review'}</span>
                </div>
                <div className="p-5 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white dark:bg-slate-950/20">
                  <span className="text-3xs font-black text-slate-400 uppercase tracking-widest">{isFarsi ? 'تیکت‌های باز پشتیبانی' : 'Open Support Tickets'}</span>
                  <p className="text-2xl font-black text-purple-500 mt-1">{activeTickets}</p>
                  <span className="text-[10px] text-slate-500">{ticketsList.length} {isFarsi ? 'تیکت در کل' : 'tickets total'}</span>
                </div>
                <div className="p-5 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white dark:bg-slate-950/20">
                  <span className="text-3xs font-black text-slate-400 uppercase tracking-widest">{isFarsi ? 'پیام‌های پشتیبانی' : 'Support Messages'}</span>
                  <p className="text-2xl font-black text-indigo-500 mt-1">{chatMessages.length}</p>
                  <span className="text-[10px] text-slate-500">{isFarsi ? 'چت امن با کارشناسان' : 'Secure coordination messages'}</span>
                </div>
                <div className="p-5 rounded-3xl border border-slate-200/50 dark:border-white/5 bg-white dark:bg-slate-950/20">
                  <span className="text-3xs font-black text-slate-400 uppercase tracking-widest">{isFarsi ? 'اعلان‌های سیستمی' : 'New Notifications'}</span>
                  <p className="text-2xl font-black text-amber-500 mt-1">{notificationsCount}</p>
                  <span className="text-[10px] text-slate-500">{isFarsi ? 'خوانده نشده' : 'unread events'}</span>
                </div>
              </div>

              {/* Welcome card */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-900/40 to-indigo-900/40 border border-purple-500/20">
                <h2 className="text-base font-black text-white">{isFarsi ? `سلام، به پورتال ایران کالیبر خوش آمدید!` : `Welcome back, User!`}</h2>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  {isFarsi 
                    ? 'از این پنل مجهز و یکپارچه می‌توانید تاریخچه تخمین اکانت‌های خود را بررسی کرده، گواهی کارشناسی دانلود نمایید، تیکت پشتیبانی ایجاد کنید یا به صورت مستقیم و آنی با متخصصان ما چت کنید.'
                    : 'Use this workspace to monitor your valuation statuses, print certificates, submit tickets, and talk to game specialists directly.'}
                </p>
                <div className="flex gap-4 mt-4 font-mono text-[10px] text-slate-400">
                  <span>{isFarsi ? 'آخرین ورود:' : 'Last Login:'} {profile?.securityLogs?.[0]?.timestamp || 'امروز'}</span>
                  <span>IP: {profile?.securityLogs?.[0]?.ip || '185.120.44.11'}</span>
                </div>
              </div>

              {/* Recent Activity Timeline */}
              <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
                <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-purple-500 animate-pulse" />
                  <span>{isFarsi ? 'آخرین فعالیت‌های حساب شما' : 'Recent Account Activities'}</span>
                </h3>
                <div className="space-y-4">
                  {profile?.securityLogs && profile.securityLogs.slice(0, 4).map((log: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-white/5 last:border-0 text-right">
                      <div>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-300">{log.action}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{log.timestamp} • {log.ip} • {log.device}</p>
                      </div>
                      <span className="text-[10px] bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 px-2 py-1 rounded-md font-bold">
                        {log.status || (isFarsi ? 'موفق' : 'Success')}
                      </span>
                    </div>
                  ))}
                  {(!profile?.securityLogs || profile.securityLogs.length === 0) && (
                    <p className="text-center py-6 text-xs text-slate-500">{isFarsi ? 'هیچ فعالیتی ثبت نشده است.' : 'No recent activities recorded.'}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab Content: Personal Info */}
          {activeTab === 'info' && (
            <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20 space-y-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white">{isFarsi ? 'اطلاعات کامل شناسنامه کاربری' : 'Personal Identification File'}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <span className="text-3xs text-slate-400 block">{isFarsi ? 'نام و نام خانوادگی:' : 'First and Last Name'}</span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200 mt-1">
                    {profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}` : (isFarsi ? 'مشخص نشده' : 'Not Configured')}
                  </p>
                </div>
                <div>
                  <span className="text-3xs text-slate-400 block">{isFarsi ? 'نام کاربری سامانه:' : 'Username'}</span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">{profile?.username || 'Reza_Clash'}</p>
                </div>
                <div>
                  <span className="text-3xs text-slate-400 block">{isFarsi ? 'آدرس ایمیل متصل:' : 'Primary Email'}</span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">{userEmail}</p>
                </div>
                <div>
                  <span className="text-3xs text-slate-400 block">{isFarsi ? 'شماره موبایل کاربری:' : 'Mobile Number'}</span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">{profile?.mobile || '09123456789'}</p>
                </div>
                <div>
                  <span className="text-3xs text-slate-400 block">{isFarsi ? 'تاریخ عضویت در سیستم:' : 'Date Joined'}</span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">{profile?.createdAt || '2026-06-15 11:22'}</p>
                </div>
                <div>
                  <span className="text-3xs text-slate-400 block">{isFarsi ? 'آخرین فعالیت سیستمی:' : 'Last Site Interaction'}</span>
                  <p className="text-sm font-black text-slate-800 dark:text-slate-200 mt-1 font-mono">
                    {profile?.securityLogs?.[0]?.timestamp || '2026-07-16 14:02'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content: Edit Profile */}
          {activeTab === 'edit' && (
            <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
              <h2 className="text-base font-black text-slate-900 dark:text-white mb-6">{isFarsi ? 'تغییر و ویرایش فیلدهای پروفایل' : 'Customize & Update Profile Information'}</h2>
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                
                {/* Avatar select emoji style */}
                <div>
                  <label className="text-3xs font-bold text-slate-400 mb-2 block">{isFarsi ? 'آواتار کاربری (نماد درون سامانه):' : 'Profile Avatar Badge:'}</label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {avatarsList.map((emoji) => (
                      <button
                        type="button"
                        key={emoji}
                        onClick={() => handleAvatarSelect(emoji)}
                        className={`h-11 w-11 flex items-center justify-center text-xl rounded-xl transition ${
                          avatar === emoji 
                            ? 'bg-purple-500/20 border-2 border-purple-500 shadow-md scale-110' 
                            : 'bg-slate-100 dark:bg-white/5 border border-transparent hover:bg-slate-200 dark:hover:bg-white/10'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'نام:' : 'First Name:'}</label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'نام خانوادگی:' : 'Last Name:'}</label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'نام کاربری:' : 'Username:'}</label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'شماره موبایل:' : 'Mobile Number:'}</label>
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
                  className="glass-btn glass-btn-primary rounded-xl px-6 py-3 text-xs font-black transition cursor-pointer"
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
              <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
                <h2 className="text-base font-black text-slate-900 dark:text-white mb-6">{isFarsi ? 'تغییر رمز عبور حساب کاربری' : 'Change Password Session'}</h2>
                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'رمز عبور فعلی:' : 'Current Password:'}</label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'رمز عبور جدید:' : 'New Password:'}</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'تکرار رمز عبور جدید:' : 'Confirm New Password:'}</label>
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
                    className="glass-btn glass-btn-primary rounded-xl px-6 py-3 text-xs font-black transition cursor-pointer mt-2"
                    style={{ minHeight: '44px' }}
                  >
                    <span>{isFarsi ? 'بروزرسانی کلمه عبور' : 'Update Password'}</span>
                  </button>
                </form>
              </div>

              {/* Two-Factor Authentication (2FA) */}
              <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">{isFarsi ? 'احراز هویت دو مرحله‌ای (2FA)' : 'Two-Factor Authentication (2FA)'}</h3>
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
                    {profile?.is2FAEnabled ? (isFarsi ? 'غیرفعال‌سازی ۲مرحله‌ای' : 'Disable 2FA') : (isFarsi ? 'فعال‌سازی رمز دومرحله‌ای' : 'Enable 2FA')}
                  </button>
                </div>
              </div>

              {/* Connected Devices & Active Sessions */}
              <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
                <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4">{isFarsi ? 'مدیریت دستگاه‌ها و نشست‌های فعال' : 'Active Hardware Sessions'}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50/50 dark:bg-white/2 border border-slate-100 dark:border-white/5">
                    <div className="flex items-center gap-3">
                      <Monitor className="h-5 w-5 text-purple-400" />
                      <div>
                        <p className="text-xs font-black text-slate-800 dark:text-slate-200">Chrome / Windows 11 (دستگاه فعلی)</p>
                        <p className="text-3xs text-slate-400 font-mono mt-0.5">IP: 185.120.44.11 • تهران، ایران</p>
                      </div>
                    </div>
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-500 px-2.5 py-1 rounded-md font-black uppercase">ACTIVE NOW</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded-2xl bg-slate-50/50 dark:bg-white/2 border border-slate-100 dark:border-white/5 opacity-60">
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-slate-400" />
                      <div>
                        <p className="text-xs font-black text-slate-800 dark:text-slate-200">Safari / iPhone 13 Pro</p>
                        <p className="text-3xs text-slate-400 font-mono mt-0.5">IP: 5.112.48.92 • کرج، ایران</p>
                      </div>
                    </div>
                    <button className="text-[10px] text-red-400 font-bold hover:underline cursor-pointer">{isFarsi ? 'پایان نشست' : 'Terminate'}</button>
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
            <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
              <h2 className="text-base font-black text-slate-900 dark:text-white mb-6">{isFarsi ? 'درخواست‌های تخمین قیمت شما' : 'Your Digital Account Valuations'}</h2>
              <div className="space-y-4">
                {valuationTickets.length === 0 ? (
                  <p className="text-center py-12 text-slate-500 text-xs">{isFarsi ? 'هیچ درخواست تخمینی ثبت نکرده‌اید.' : 'You have no account appraisals requested yet.'}</p>
                ) : (
                  valuationTickets.map((ticket) => (
                    <div key={ticket.id} className="p-4 rounded-2xl border border-slate-200/60 dark:border-white/5 bg-white dark:bg-slate-950/10">
                      <div className="flex justify-between items-center">
                        <span className="text-3xs font-mono bg-purple-500/10 text-purple-400 px-2 py-1 rounded-md">{ticket.id}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          ticket.status === 'Reviewed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                        }`}>
                          {ticket.status === 'Reviewed' ? (isFarsi ? 'پاسخ داده شده' : 'Reviewed') : (isFarsi ? 'در حال بررسی دستی' : 'Pending Review')}
                        </span>
                      </div>
                      <h4 className="text-sm font-black text-slate-800 dark:text-white mt-2">{ticket.game}</h4>
                      
                      {ticket.assessedValueUsd ? (
                        <div className="mt-3 p-3 bg-purple-500/5 border border-purple-500/10 rounded-xl">
                          <span className="text-3xs text-purple-400 block">{isFarsi ? 'قیمت تعیین شده توسط کارشناس:' : 'Certified appraisal valuation:'}</span>
                          <p className="text-lg font-black text-purple-400 mt-1">${ticket.assessedValueUsd} USD</p>
                          {ticket.adminComment && (
                            <p className="text-3xs text-slate-400 mt-2 leading-relaxed font-semibold">
                              💡 <strong>{isFarsi ? 'توضیحات کارشناس ارشد:' : 'Specialist remark:'}</strong> {ticket.adminComment}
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
              <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
                <h2 className="text-base font-black text-slate-900 dark:text-white mb-6">{isFarsi ? 'ثبت و ارسال تیکت پشتیبانی جدید' : 'Open a Support Ticket'}</h2>
                <form onSubmit={handleCreateTicket} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'موضوع تیکت:' : 'Subject:'}</label>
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
                      <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'دسته بندی بازی / بخش:' : 'Category / Department:'}</label>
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
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'شرح تیکت:' : 'Detailed Message:'}</label>
                    <textarea
                      rows={4}
                      required
                      placeholder={isFarsi ? 'لطفا جزئیات سوال یا مشکل خود را کامل بنویسید...' : 'Explain your issue or question...'}
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      className="w-full rounded-xl glass-input px-3.5 py-3 text-xs text-slate-800 dark:text-white focus:outline-none"
                    />
                  </div>

                  {/* File Attachment Upload emulator */}
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">{isFarsi ? 'پیوست فایل یا تصویر کمکی (اختیاری):' : 'Attachment (Optional):'}</label>
                    <div className="border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl p-4 text-center cursor-pointer hover:border-purple-500 transition">
                      <Upload className="h-5 w-5 text-slate-400 mx-auto mb-2" />
                      <span className="text-3xs text-slate-500">{isFarsi ? 'فایل خود را اینجا رها کنید یا کلیک نمایید' : 'Click to select or drop files here'}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="glass-btn glass-btn-primary rounded-xl px-6 py-3 text-xs font-black transition cursor-pointer mt-2"
                    style={{ minHeight: '44px' }}
                  >
                    <span>{isFarsi ? 'ارسال تیکت پشتیبانی' : 'Dispatch Ticket'}</span>
                  </button>
                </form>
              </div>

              {/* Tickets List */}
              <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
                <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4">{isFarsi ? 'تاریخچه تیکت‌های پشتیبانی شما' : 'Your Ticket Archive'}</h3>
                <div className="space-y-4">
                  {ticketsList.length === 0 ? (
                    <p className="text-center py-6 text-slate-500 text-xs">{isFarsi ? 'تیکت پشتیبانی فعالی یافت نشد.' : 'No active tickets registered.'}</p>
                  ) : (
                    ticketsList.map((ticket) => (
                      <div key={ticket.id} className="p-4 rounded-2xl border border-slate-200/60 dark:border-white/5 bg-white dark:bg-slate-950/10">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-3xs font-mono font-bold text-purple-400">{ticket.id} • {ticket.game}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            ticket.status === 'Closed' ? 'bg-slate-100 dark:bg-white/5 text-slate-500' : 'bg-emerald-500/10 text-emerald-500 animate-pulse'
                          }`}>
                            {ticket.status}
                          </span>
                        </div>

                        {/* Messages Inside Ticket */}
                        <div className="space-y-2.5 max-h-48 overflow-y-auto mb-3 bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                          {ticket.messages && ticket.messages.map((m: any, idx: number) => (
                            <div key={idx} className={`p-2 rounded-xl text-xs text-right max-w-[85%] ${
                              m.sender === 'user' 
                                ? 'bg-purple-500/15 border border-purple-500/20 mr-auto text-left' 
                                : 'bg-slate-100 dark:bg-white/10 ml-auto'
                            }`} dir="rtl">
                              <p className="text-3xs font-bold text-slate-400 mb-1">{m.sender === 'user' ? (isFarsi ? 'شما' : 'You') : (isFarsi ? 'پشتیبان ایران کالیبر' : 'Iran Caliber Support')}</p>
                              <p className="text-3xs text-slate-800 dark:text-slate-200 font-semibold whitespace-pre-line">{m.text}</p>
                              <span className="text-[8px] text-slate-500 block mt-1 text-left font-mono">{m.createdAt}</span>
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
                              <span>🔍 {isFarsi ? 'پیگیری پرونده اختصاصی واسطه‌گری' : 'Track Dedicated Escrow Case'}</span>
                            </button>
                          </div>
                        )}

                        {/* Reply to this ticket form */}
                        {ticket.status !== 'Closed' && (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={replyMessageText[ticket.id] || ''}
                              onChange={(e) => setReplyMessageText(prev => ({ ...prev, [ticket.id]: e.target.value }))}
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

          {activeTab === 'payments' && (
            <PaymentsPanel userEmail={userEmail} isFarsi={isFarsi} />
          )}

          {/* Tab Content: Secure Support Chat */}
          {activeTab === 'chat' && (
            <Messenger userEmail={userEmail} isFarsi={isFarsi} mode="user" />
          )}

          {/* Tab Content: Notifications */}
          {activeTab === 'notifications' && (
            <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20">
              <div className="flex justify-between items-center mb-6 pb-2 border-b border-slate-200 dark:border-white/5">
                <h2 className="text-base font-black text-slate-900 dark:text-white">{isFarsi ? 'اعلان‌های حساب شما' : 'Your Notifications Archive'}</h2>
                <button
                  onClick={handleMarkNotificationsRead}
                  className="text-xs text-purple-400 hover:text-purple-300 font-bold underline cursor-pointer"
                >
                  {isFarsi ? 'علامت‌گذاری همه به عنوان خوانده شده' : 'Mark all events as read'}
                </button>
              </div>

              <div className="space-y-3">
                {!profile?.notifications || profile.notifications.length === 0 ? (
                  <p className="text-center py-12 text-slate-500 text-xs">{isFarsi ? 'هیچ اعلانی در حال حاضر وجود ندارد.' : 'You have no system notifications.'}</p>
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
                        <span className={`h-2 w-2 rounded-full mt-1.5 shrink-0 ${
                          n.type === 'success' ? 'bg-emerald-500' : n.type === 'warn' ? 'bg-amber-500' : 'bg-indigo-400'
                        }`} />
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-normal">{n.text}</p>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 block font-mono">{n.date}</span>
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
            <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20 space-y-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white">{isFarsi ? 'تنظیمات شخصی‌سازی سامانه' : 'Platform Preferences'}</h2>
              
              <div className="space-y-4">
                {/* Theme setting toggler */}
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">{isFarsi ? 'حالت شب / تاریک (Dark Mode):' : 'System Theme:'}</p>
                    <p className="text-3xs text-slate-500 mt-0.5">{isFarsi ? 'رنگ مشکی عمیق برای سلامت چشم' : 'Deep coal slate background'}</p>
                  </div>
                  <button
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10"
                  >
                    {isDarkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-purple-400" />}
                  </button>
                </div>

                {/* Language preference setting */}
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">{isFarsi ? 'زبان پیش‌فرض سامانه:' : 'System Language:'}</p>
                    <p className="text-3xs text-slate-500 mt-0.5">{isFarsi ? 'پشتیبانی کامل از زبان‌های فارسی و انگلیسی' : 'Bi-directional LTR/RTL support'}</p>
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
                    <p className="text-xs font-black text-slate-800 dark:text-white">{isFarsi ? 'اعلان‌های ایمیلی:' : 'Email Notifications:'}</p>
                    <p className="text-3xs text-slate-500 mt-0.5">{isFarsi ? 'ارسال فاکتور کارشناسی و تیکت‌ها به ایمیل شما' : 'Receive certificates and updates directly'}</p>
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
                    <p className="text-xs font-black text-slate-800 dark:text-white">{isFarsi ? 'پیامک وضعیت معامله واسطه:' : 'SMS Status Alerts:'}</p>
                    <p className="text-3xs text-slate-500 mt-0.5">{isFarsi ? 'ارسال وضعیت واریز مبالغ توسط سامانه پیام کوتاه' : 'Receive automated text message reminders'}</p>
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
                className="glass-btn glass-btn-primary rounded-xl px-5 py-2.5 text-xs font-black transition cursor-pointer"
              >
                <span>{isFarsi ? 'ذخیره تنظیمات اعلان' : 'Save Alerts Setting'}</span>
              </button>
            </div>
          )}

          {/* Tab Content: Privacy */}
          {activeTab === 'privacy' && (
            <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20 space-y-6">
              <h2 className="text-base font-black text-slate-900 dark:text-white">{isFarsi ? 'تنظیمات حریم خصوصی و داده‌ها' : 'Privacy & Data Protection Settings'}</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-white/5">
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">{isFarsi ? 'مخفی کردن آدرس ایمیل:' : 'Hide Email in Transactions:'}</p>
                    <p className="text-3xs text-slate-500 mt-0.5">{isFarsi ? 'جلوگیری از نمایش ایمیل به خریداران/فروشندگان معامله واسطه' : 'Protect email from other traders'}</p>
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
                    <p className="text-xs font-black text-slate-800 dark:text-white">{isFarsi ? 'مخفی کردن شماره تلفن همراه:' : 'Hide Phone Number:'}</p>
                    <p className="text-3xs text-slate-500 mt-0.5">{isFarsi ? 'فقط ادمین واسط بتواند شماره موبایل شما را مشاهده کند' : 'Restricted phone validation access'}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hideMobile}
                    onChange={(e) => setHideMobile(e.target.checked)}
                    className="h-5 w-5 accent-purple-500"
                  />
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                  <h3 className="text-sm font-black text-red-500 mb-2">{isFarsi ? 'منطقه قرمز (حذف دائمی حساب کاربری)' : 'Permanent Account Deletion'}</h3>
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
            <div className="glass-panel-heavy rounded-3xl p-6 border border-slate-200/50 dark:border-white/5 bg-white/70 dark:bg-slate-950/20 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-200 dark:border-white/5 pb-4">
                <div>
                  <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                    <span>{isFarsi ? 'آرشیو علاقه‌مندی‌ها و اکانت‌های نشان‌شده' : 'Saved Favorites & Watchlist'}</span>
                  </h2>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {isFarsi ? 'لیست اکانت‌ها و دسته‌بندی‌های مهمی که برای پیگیری‌های بعدی ذخیره کرده‌اید.' : 'Your customized watchlist of game accounts and references.'}
                  </p>
                </div>
              </div>

              {/* Add Custom Favorite form */}
              <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10">
                <p className="text-xs font-black text-slate-800 dark:text-slate-300 mb-3">{isFarsi ? '➕ نشان کردن آیتم جدید' : '➕ Bookmark New Account Reference'}</p>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const title = (form.elements.namedItem('favTitle') as HTMLInputElement).value;
                  const category = (form.elements.namedItem('favCategory') as HTMLSelectElement).value;
                  const price = (form.elements.namedItem('favPrice') as HTMLInputElement).value;
                  const note = (form.elements.namedItem('favNote') as HTMLInputElement).value;
                  handleAddCustomFavorite(title, category, price, note);
                  form.reset();
                }} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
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
                    className="glass-btn glass-btn-primary rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer col-span-1 sm:col-span-4 mt-1"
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
                    <p className="text-xs text-slate-500">{isFarsi ? 'لیست علاقه‌مندی‌های شما خالی است.' : 'Your watchlist is empty.'}</p>
                  </div>
                ) : (
                  favoritesList.map((item) => (
                    <div key={item.id} className="p-4 rounded-2xl border border-slate-200/60 dark:border-white/5 bg-slate-50/40 dark:bg-slate-950/40 flex justify-between items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 rounded-md px-1.5 py-0.5 font-bold">
                            {item.category}
                          </span>
                          <h4 className="text-xs font-black text-slate-800 dark:text-white">{item.title}</h4>
                        </div>
                        {item.note && <p className="text-3xs text-slate-500 dark:text-slate-400 mt-1.5">{isFarsi ? '📝 یادداشت:' : '📝 Note:'} {item.note}</p>}
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 font-mono">{item.date} • {item.price}</p>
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
