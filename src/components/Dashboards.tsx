import React, { useState, useEffect } from 'react';
import { TicketMessage, PricingFormulas } from '../types';
import { ValuationTicket } from '../data';
import {
  ShieldCheck,
  Check,
  X,
  ShieldAlert,
  Award,
  TrendingUp,
  BarChart3,
  Mail,
  RefreshCw,
  Layers,
  Edit,
  Eye,
  Settings,
  Database,
  Terminal,
  Lock,
  Globe,
  Filter,
  ExternalLink,
  Calendar,
  Search,
  ArrowRight,
  UserCheck,
  Printer,
  Sparkle,
  Plus,
  Trash2,
  UserPlus,
  Gamepad,
  CheckCircle,
  MessageSquare,
  Paperclip,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { isAdminRole } from '../lib/auth';

interface DashboardsProps {
  tickets: ValuationTicket[];
  isFarsi: boolean;
  userEmail: string | null;
  onLogin: (email: string) => void;
  formulas: PricingFormulas;
  onUpdateFormulas: (newFormulas: PricingFormulas) => void;
  onAddMessageToTicket: (ticketId: string, text: string, sender: 'user' | 'admin') => void;
  onUpdateTicketStatus: (
    ticketId: string,
    status: 'Open' | 'Pending_Review' | 'Reviewed' | 'Closed',
    assessedValueUsd?: number,
    adminComment?: string,
  ) => void;
  onOpenLogin?: () => void;
}

export default function Dashboards({
  tickets,
  isFarsi,
  userEmail,
  onLogin,
  formulas,
  onUpdateFormulas,
  onAddMessageToTicket,
  onUpdateTicketStatus,
  onOpenLogin,
}: DashboardsProps) {
  const [activeTab, setActiveTab] = useState<'user' | 'admin'>('user');
  const [adminSubTab, setAdminSubTab] = useState<
    'analytics' | 'efootball' | 'tickets' | 'formulas' | 'database' | 'logs' | 'users'
  >('analytics');

  // User Tab interactive states
  const [userSubTab, setUserSubTab] = useState<'tickets' | 'profile' | 'wallet' | 'orders' | 'notifications'>(
    'tickets',
  );
  const [selectedCertificate, setSelectedCertificate] = useState<ValuationTicket | null>(null);
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(false);

  // Profile edit forms
  const [editUsername, setEditUsername] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('');
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');

  // Wallet transaction forms
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawCard, setWithdrawCard] = useState('');
  const [showPaymentGateway, setShowPaymentGateway] = useState(false);
  const [gatewayCardNum, setGatewayCardNum] = useState('');
  const [gatewayCvv2, setGatewayCvv2] = useState('');
  const [gatewayExpiry, setGatewayExpiry] = useState('');

  // Trading orders forms
  const [newOrderType, setNewOrderType] = useState('خرید اکانت');
  const [newOrderTitle, setNewOrderTitle] = useState('اکانت مکس کلش تاون ۱۵');
  const [newOrderAmount, setNewOrderAmount] = useState('');

  // Security Verification forms
  const [showOtpInput, setShowOtpInput] = useState<'email' | 'mobile' | null>(null);
  const [otpCode, setOtpCode] = useState('');

  // Simulated admin credentials inputs
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Active manual review focus
  const [reviewingTicket, setReviewingTicket] = useState<ValuationTicket | null>(null);
  const [manualPriceUsd, setManualPriceUsd] = useState<number>(150);
  const [manualComment, setManualComment] = useState<string>('');

  // Zoomed image modal
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  // Success feedback message state
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Active ticket messages being responded to
  const [activeChatTicket, setActiveChatTicket] = useState<ValuationTicket | null>(null);
  const [chatReply, setChatReply] = useState<string>('');

  // Local formula modification states
  const [editedFormulas, setEditedFormulas] = useState<PricingFormulas>({ ...formulas });

  // Database Tab interactive states
  const [selectedDbTable, setSelectedDbTable] = useState<
    'Users' | 'Games' | 'Platforms' | 'PriceEstimations' | 'EscrowTransactions'
  >('PriceEstimations');
  const [dbUsers, setDbUsers] = useState<any[]>([]);
  const [sqlQuery, setSqlQuery] = useState<string>('SELECT * FROM PriceEstimations;');
  const [queryResults, setQueryResults] = useState<any[]>([]);
  const [sqlError, setSqlError] = useState<string | null>(null);

  // Admin Broadcast & status update states
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastType, setBroadcastType] = useState<'info' | 'success' | 'warn'>('info');
  const [adminTimelineTitleFa, setAdminTimelineTitleFa] = useState('');
  const [adminTimelineTitleEn, setAdminTimelineTitleEn] = useState('');

  // ==================== ADVANCED ADMIN STATES ====================
  // User Management tab states
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [selectedUserEmail, setSelectedUserEmail] = useState<string | null>(null);
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [userFormUsername, setUserFormUsername] = useState('');
  const [userFormMobile, setUserFormMobile] = useState('');
  const [userFormRole, setUserFormRole] = useState('USER');
  const [userFormWallet, setUserFormWallet] = useState<number>(0);
  const [userFormStatus, setUserFormStatus] = useState('Active');
  const [userFormKyc, setUserFormKyc] = useState('Not_Started');
  const [userFormPassword, setUserFormPassword] = useState('');
  const [userActionType, setUserActionType] = useState<'edit' | 'wallet' | 'password' | 'notify' | 'msg' | null>(null);
  const [userActionPayload, setUserActionPayload] = useState('');
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);

  // Managers tab states
  const [adminManagers, setAdminManagers] = useState<any[]>([]);
  const [managerFormEmail, setManagerFormEmail] = useState('');
  const [managerFormPassword, setManagerFormPassword] = useState('');
  const [managerFormUsername, setManagerFormUsername] = useState('');
  const [managerFormMobile, setManagerFormMobile] = useState('');
  const [managerFormRole, setManagerFormRole] = useState('SUPPORT');
  const [selectedManager, setSelectedManager] = useState<any | null>(null);
  const [showManagerModal, setShowManagerModal] = useState(false);

  // Games Catalog tab states
  const [adminGames, setAdminGames] = useState<any[]>([]);
  const [gameFormId, setGameFormId] = useState<string | null>(null);
  const [gameFormName, setGameFormName] = useState('');
  const [gameFormNameFa, setGameFormNameFa] = useState('');
  const [gameFormLogo, setGameFormLogo] = useState('');
  const [gameFormCategory, setGameFormCategory] = useState('Action');
  const [gameFormPlatforms, setGameFormPlatforms] = useState<string[]>(['Android', 'iOS']);
  const [gameFormFeatures, setGameFormFeatures] = useState<string[]>([]);
  const [newFeatureInput, setNewFeatureInput] = useState('');
  const [showGameModal, setShowGameModal] = useState(false);

  // Site Settings tab states
  const [siteSettings, setSiteSettings] = useState<any>({
    siteName: 'ایران اکانت',
    commissionRate: 5,
    contactTelegram: '@iranacant',
    banners: [],
    faqs: [],
    isUnderMaintenance: false,
  });
  const [newBannerUrl, setNewBannerUrl] = useState('');
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  // Chat tab states
  const [chatConversations, setChatConversations] = useState<any[]>([]);
  const [activeChatUser, setActiveChatUser] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [adminChatMessageText, setAdminChatMessageText] = useState('');
  const [chatAttachment, setChatAttachment] = useState<string | null>(null);

  // Live Rates States
  const [liveCurrencyData, setLiveCurrencyData] = useState<any>(null);
  const [liveCurrencyError, setLiveCurrencyError] = useState<string | null>(null);
  const [isLoadingRates, setIsLoadingRates] = useState(false);

  // Advanced data fetching methods
  const fetchAdminUsers = async () => {
    try {
      const res = await fetch('/api/auth/users');
      if (res.ok) {
        const data = await res.json();
        setAdminUsers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAdminManagers = async () => {
    try {
      const res = await fetch('/api/admin/managers');
      if (res.ok) {
        const data = await res.json();
        setAdminManagers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAdminGames = async () => {
    try {
      const res = await fetch('/api/admin/games');
      if (res.ok) {
        const data = await res.json();
        setAdminGames(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSiteSettings = async () => {
    try {
      const res = await fetch('/api/admin/settings');
      if (res.ok) {
        const data = await res.json();
        setSiteSettings(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChatConversations = async () => {
    try {
      const res = await fetch('/api/admin/chat/conversations');
      if (res.ok) {
        const data = await res.json();
        setChatConversations(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchChatMessages = async (receiverEmail: string) => {
    if (!userEmail) return;
    try {
      const res = await fetch(
        `/api/admin/chat/messages?sender=${encodeURIComponent(userEmail)}&receiver=${encodeURIComponent(receiverEmail)}`,
      );
      if (res.ok) {
        const data = await res.json();
        setChatMessages(data);
        await fetch('/api/admin/chat/mark-read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sender: receiverEmail, receiver: userEmail }),
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLiveRates = async () => {
    try {
      setIsLoadingRates(true);
      setLiveCurrencyError(null);
      const res = await fetch('/api/online-rates');
      if (res.ok) {
        const data = await res.json();
        setLiveCurrencyData(data);
      } else {
        const errData = await res.json();
        setLiveCurrencyError(errData.error || 'اطلاعات در دسترس نیست.');
      }
    } catch (err) {
      setLiveCurrencyError('عدم برقراری ارتباط با سرور نرخ آنلاین.');
    } finally {
      setIsLoadingRates(false);
    }
  };

  // Trigger loads on admin tab activation
  useEffect(() => {
    if (activeTab === 'admin') {
      fetchAdminUsers();
      fetchAdminManagers();
      fetchAdminGames();
      fetchSiteSettings();
      fetchChatConversations();
      fetchLiveRates();
    }
  }, [activeTab, adminSubTab]);

  // Messages poll for active chat user
  useEffect(() => {
    let interval: any;
    if (activeTab === 'admin' && adminSubTab === 'chat' && activeChatUser) {
      fetchChatMessages(activeChatUser);
      interval = setInterval(() => {
        fetchChatMessages(activeChatUser);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [activeTab, adminSubTab, activeChatUser]);

  // Operations handlers
  const handleUserActionSubmit = async (email: string, action: string) => {
    try {
      let payloadObj: any = null;
      if (action === 'edit') {
        payloadObj = { username: userFormUsername, mobile: userFormMobile, role: userFormRole };
      } else if (action === 'change_password') {
        payloadObj = { password: userFormPassword };
      } else if (action === 'change_wallet') {
        payloadObj = { walletBalance: userFormWallet };
      } else if (action === 'send_notification') {
        payloadObj = { text: userActionPayload, type: 'info' };
      } else if (action === 'send_site_message') {
        payloadObj = { text: userActionPayload };
      }

      const res = await fetch(`/api/admin/users/${email}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload: payloadObj }),
      });
      if (res.ok) {
        triggerFeedback(isFarsi ? 'عملیات با موفقیت انجام شد.' : 'Action completed successfully.');
        fetchAdminUsers();
        setSelectedUserEmail(null);
        setUserActionType(null);
        setUserActionPayload('');
        setUserFormPassword('');
      } else {
        const err = await res.json();
        triggerFeedback(err.error || 'خطا در انجام عملیات.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserEmail || !userFormPassword) {
      triggerFeedback(isFarsi ? 'ایمیل و رمز عبور الزامی است.' : 'Email and Password are required.');
      return;
    }
    try {
      const res = await fetch('/api/admin/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: selectedUserEmail,
          password: userFormPassword,
          username: userFormUsername,
          mobile: userFormMobile,
          role: userFormRole,
          walletBalance: userFormWallet,
          status: userFormStatus,
          kycStatus: userFormKyc,
        }),
      });
      if (res.ok) {
        triggerFeedback(isFarsi ? 'کاربر جدید با موفقیت ایجاد شد.' : 'User created successfully.');
        fetchAdminUsers();
        setShowCreateUserModal(false);
        setUserFormPassword('');
        setUserFormUsername('');
        setUserFormMobile('');
        setSelectedUserEmail(null);
      } else {
        const err = await res.json();
        triggerFeedback(err.error || 'خطا در ثبت کاربر.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleManagerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = selectedManager
        ? `/api/admin/managers/${selectedManager.email}/update`
        : '/api/admin/managers/create';
      const bodyObj = selectedManager
        ? { username: managerFormUsername, mobile: managerFormMobile, role: managerFormRole }
        : {
            email: managerFormEmail,
            password: managerFormPassword,
            username: managerFormUsername,
            mobile: managerFormMobile,
            role: managerFormRole,
          };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyObj),
      });
      if (res.ok) {
        triggerFeedback(isFarsi ? 'اطلاعات مدیر ثبت شد.' : 'Manager info updated.');
        fetchAdminManagers();
        setShowManagerModal(false);
        setSelectedManager(null);
        setManagerFormEmail('');
        setManagerFormPassword('');
        setManagerFormUsername('');
        setManagerFormMobile('');
      } else {
        const err = await res.json();
        triggerFeedback(err.error || 'خطا در ثبت اطلاعات.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = gameFormId ? `/api/admin/games/${gameFormId}/update` : '/api/admin/games/create';

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: gameFormName,
          nameFa: gameFormNameFa,
          logo: gameFormLogo,
          category: gameFormCategory,
          platforms: gameFormPlatforms,
          features: gameFormFeatures,
        }),
      });
      if (res.ok) {
        triggerFeedback(isFarsi ? 'بازی ثبت شد.' : 'Game record updated.');
        fetchAdminGames();
        setShowGameModal(false);
        setGameFormId(null);
        setGameFormName('');
        setGameFormNameFa('');
        setGameFormLogo('');
        setGameFormCategory('Action');
        setGameFormPlatforms(['Android', 'iOS']);
        setGameFormFeatures([]);
      } else {
        const err = await res.json();
        triggerFeedback(err.error || 'خطا در ثبت بازی.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSettingsUpdate = async (updatedObj: any) => {
    try {
      const res = await fetch('/api/admin/settings/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedObj),
      });
      if (res.ok) {
        triggerFeedback(isFarsi ? 'تنظیمات سایت با موفقیت ذخیره شد.' : 'Site settings updated successfully.');
        fetchSiteSettings();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendAdminChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatUser || (!adminChatMessageText.trim() && !chatAttachment)) return;
    try {
      const res = await fetch('/api/admin/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: userEmail,
          receiver: activeChatUser,
          text: adminChatMessageText,
          fileUrl: chatAttachment,
        }),
      });
      if (res.ok) {
        setAdminChatMessageText('');
        setChatAttachment(null);
        fetchChatMessages(activeChatUser);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditAdminChatMessage = async (id: string, currentText: string) => {
    const newText = window.prompt(isFarsi ? 'متن جدید پیام:' : 'New message text:', currentText);
    if (newText === null || newText.trim() === '') return;
    try {
      const res = await fetch(`/api/admin/chat/edit/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newText }),
      });
      if (res.ok && activeChatUser) {
        fetchChatMessages(activeChatUser);
        triggerFeedback(isFarsi ? 'پیام با موفقیت ویرایش شد.' : 'Message edited successfully.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAdminChatMessage = async (id: string) => {
    if (!window.confirm(isFarsi ? 'آیا از حذف این پیام مطمئن هستید؟' : 'Are you sure you want to delete this message?'))
      return;
    try {
      const res = await fetch(`/api/admin/chat/delete/${id}`, { method: 'POST' });
      if (res.ok && activeChatUser) {
        fetchChatMessages(activeChatUser);
        triggerFeedback(isFarsi ? 'پیام با موفقیت حذف شد.' : 'Message deleted successfully.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteManager = async (email: string) => {
    if (!window.confirm(isFarsi ? 'آیا از حذف این مدیر مطمئن هستید؟' : 'Are you sure you want to delete this manager?'))
      return;
    try {
      const res = await fetch(`/api/admin/managers/${email}/delete`, { method: 'POST' });
      if (res.ok) {
        triggerFeedback(isFarsi ? 'مدیر با موفقیت حذف شد.' : 'Manager deleted successfully.');
        fetchAdminManagers();
      } else {
        const err = await res.json();
        triggerFeedback(err.error || 'خطا در حذف مدیر.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteGame = async (id: string) => {
    if (!window.confirm(isFarsi ? 'آیا از حذف این بازی مطمئن هستید؟' : 'Are you sure you want to delete this game?'))
      return;
    try {
      const res = await fetch(`/api/admin/games/${id}/delete`, { method: 'POST' });
      if (res.ok) {
        triggerFeedback(isFarsi ? 'بازی با موفقیت حذف شد.' : 'Game deleted successfully.');
        fetchAdminGames();
      } else {
        const err = await res.json();
        triggerFeedback(err.error || 'خطا در حذف بازی.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUploadBase64 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setChatAttachment(reader.result as string);
      triggerFeedback(isFarsi ? 'فایل با موفقیت ضمیمه شد.' : 'File attached successfully.');
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const fetchDbUsers = async () => {
      try {
        const res = await fetch('/api/auth/users');
        if (res.ok) {
          const data = await res.json();
          setDbUsers(data);
        }
      } catch (err) {
        console.error('Error loading db users:', err);
      }
    };
    if (selectedDbTable === 'Users' || sqlQuery.toLowerCase().includes('users')) {
      fetchDbUsers();
    }
  }, [selectedDbTable, sqlQuery]);

  const fetchUserProfile = async () => {
    if (!userEmail) return;
    try {
      setIsLoadingProfile(true);
      const res = await fetch(`/api/users/${userEmail}/profile`);
      if (res.ok) {
        const data = await res.json();
        setUserProfile(data);
        setEditUsername(data.username || '');
        setEditMobile(data.mobile || '');
        setProfileAvatar(data.avatar || '');
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, [userEmail, tickets]);

  // Active trade deals state & Real-Time poller
  const [deals, setDeals] = useState<any[]>([]);
  const [activeDealId, setActiveDealId] = useState<string | null>(null);
  const [dealChatText, setDealChatText] = useState('');
  const [offerAmountInput, setOfferAmountInput] = useState('');

  const fetchDeals = async () => {
    if (!userEmail) return;
    try {
      const res = await fetch(`/api/deals?email=${userEmail}`);
      if (res.ok) {
        const data = await res.json();
        setDeals(data);
      }
    } catch (err) {
      console.error('Error fetching deals:', err);
    }
  };

  useEffect(() => {
    fetchDeals();
    const interval = setInterval(fetchDeals, 3000);
    return () => clearInterval(interval);
  }, [userEmail]);

  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;
    try {
      const res = await fetch(`/api/users/${userEmail}/profile/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: editUsername, mobile: editMobile, avatar: profileAvatar }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserProfile(data.user);
        triggerFeedback(isFarsi ? 'پروفایل شما با موفقیت بروزرسانی شد!' : 'Profile updated successfully!');
      } else {
        triggerFeedback(data.error || 'خطایی رخ داد.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;
    if (!currentPasswordInput || !newPasswordInput) {
      triggerFeedback(isFarsi ? 'لطفا تمام فیلدها را پر کنید.' : 'Please fill out all fields.');
      return;
    }
    try {
      const res = await fetch(`/api/users/${userEmail}/profile/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: currentPasswordInput, newPassword: newPasswordInput }),
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentPasswordInput('');
        setNewPasswordInput('');
        triggerFeedback(isFarsi ? 'رمز عبور شما با موفقیت تعویض شد!' : 'Password changed successfully!');
      } else {
        triggerFeedback(data.error || 'خطایی رخ داد.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestOtp = async (type: 'email' | 'mobile') => {
    if (!userEmail) return;
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, type }),
      });
      if (res.ok) {
        setShowOtpInput(type);
        setOtpCode('');
        triggerFeedback(isFarsi ? 'کد تایید ارسال شد. لاگ ادمین را چک کنید.' : 'OTP sent. Check admin security logs.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyOtp = async (action: 'verify-email' | 'verify-mobile') => {
    if (!userEmail || !otpCode) return;
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, otp: otpCode, action }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserProfile(data.user);
        setShowOtpInput(null);
        setOtpCode('');
        triggerFeedback(isFarsi ? 'هویت شما با موفقیت تایید شد!' : 'Identity verified successfully!');
      } else {
        triggerFeedback(data.error || 'کد تایید اشتباه است.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleWalletDepositSubmit = async (amount: number) => {
    if (!userEmail || amount <= 0) return;
    try {
      const res = await fetch(`/api/users/${userEmail}/wallet/deposit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserProfile(data.user);
        setDepositAmount('');
        triggerFeedback(isFarsi ? 'موجودی حساب شما با موفقیت شارژ شد!' : 'Wallet balance credited!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleWalletWithdrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;
    const amount = Number(withdrawAmount);
    if (!amount || amount <= 0 || !withdrawCard.trim()) {
      triggerFeedback(isFarsi ? 'لطفا مبلغ معتبر و شماره کارت را وارد کنید.' : 'Enter valid amount and card.');
      return;
    }
    try {
      const res = await fetch(`/api/users/${userEmail}/wallet/withdraw`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, cardNumber: withdrawCard }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserProfile(data.user);
        setWithdrawAmount('');
        setWithdrawCard('');
        triggerFeedback(isFarsi ? 'درخواست برداشت شما با موفقیت ثبت شد.' : 'Withdraw request registered.');
      } else {
        triggerFeedback(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;
    const amount = Number(newOrderAmount);
    if (!amount || amount <= 0) {
      triggerFeedback(isFarsi ? 'لطفا مبلغ معتبر وارد کنید.' : 'Please enter a valid amount.');
      return;
    }
    try {
      const res = await fetch(`/api/users/${userEmail}/orders/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: newOrderType, title: newOrderTitle, amount }),
      });
      const data = await res.json();
      if (res.ok) {
        setUserProfile(data.user);
        setNewOrderAmount('');
        triggerFeedback(isFarsi ? 'سفارش شما با موفقیت ثبت گردید!' : 'Order submitted successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendDealMessage = async (dealId: string) => {
    if (!dealChatText.trim()) return;
    try {
      const res = await fetch(`/api/deals/${dealId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: userEmail, text: dealChatText.trim() }),
      });
      if (res.ok) {
        setDealChatText('');
        fetchDeals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleProposeOffer = async (dealId: string) => {
    const amount = Number(offerAmountInput);
    if (!amount || amount <= 0) {
      triggerFeedback(isFarsi ? 'لطفا مبلغ معتبری برای پیشنهاد قیمت بنویسید.' : 'Please enter a valid offer amount.');
      return;
    }
    try {
      const res = await fetch(`/api/deals/${dealId}/offer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposedBy: userEmail, amount }),
      });
      if (res.ok) {
        setOfferAmountInput('');
        triggerFeedback(
          isFarsi ? 'پیشنهاد قیمت شما با موفقیت به فروشنده ارسال شد!' : 'Price offer successfully proposed to seller!',
        );
        fetchDeals();
      } else {
        const data = await res.json();
        triggerFeedback(data.error || 'Error proposing offer');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleActionOffer = async (dealId: string, action: 'accept' | 'reject') => {
    try {
      const res = await fetch(`/api/deals/${dealId}/offer/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        triggerFeedback(
          isFarsi
            ? action === 'accept'
              ? 'پیشنهاد قیمت پذیرفته شد و معامله با قیمت جدید بروزرسانی گردید.'
              : 'پیشنهاد قیمت رد شد.'
            : action === 'accept'
              ? 'Offer accepted! Deal price updated.'
              : 'Offer rejected.',
        );
        fetchDeals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkNotificationsRead = async () => {
    if (!userEmail) return;
    try {
      const res = await fetch(`/api/users/${userEmail}/notifications/read`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setUserProfile((prev) => ({ ...prev, notifications: data.notifications }));
        triggerFeedback(isFarsi ? 'تمامی اعلان‌ها خوانده شد.' : 'All notifications marked as read.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggle2FA = async () => {
    if (!userEmail) return;
    try {
      const res = await fetch(`/api/users/${userEmail}/profile/2fa`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok) {
        setUserProfile((prev) => ({ ...prev, is2FAEnabled: data.is2FAEnabled, securityLogs: data.securityLogs }));
        triggerFeedback(
          isFarsi
            ? data.is2FAEnabled
              ? 'کد دومرحله‌ای (2FA) با موفقیت فعال شد.'
              : 'کد دومرحله‌ای با موفقیت غیرفعال شد.'
            : data.is2FAEnabled
              ? 'Two-factor Authentication enabled.'
              : 'Two-factor Authentication disabled.',
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePublishBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;
    try {
      const res = await fetch('/api/admin/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: broadcastText, type: broadcastType }),
      });
      const data = await res.json();
      if (res.ok) {
        setBroadcastText('');
        triggerFeedback(
          isFarsi
            ? 'اعلان سراسری با موفقیت منتشر و به کاربران ابلاغ شد.'
            : 'Broadcast published successfully to all clients.',
        );
      } else {
        triggerFeedback(data.error || 'خطایی رخ داد.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminUpdateDealStatus = async (dealId: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/deals/${dealId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          titleFa: adminTimelineTitleFa,
          titleEn: adminTimelineTitleEn,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAdminTimelineTitleFa('');
        setAdminTimelineTitleEn('');
        triggerFeedback(
          isFarsi
            ? 'وضعیت معامله و تایم‌لاین با موفقیت بروزرسانی شد.'
            : 'Deal status and timeline updated successfully.',
        );
        fetchDeals(); // Refresh deals state
      } else {
        triggerFeedback(data.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Logs state
  const [terminalLogs, setTerminalLogs] = useState<
    { id: string; msg: string; type: 'info' | 'success' | 'warn' | 'sec'; time: string }[]
  >([]);

  const userRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') : null;
  const isAdmin = isAdminRole(userRole);

  const triggerFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3500);
  };

  // Load audit logs for admin terminal from API
  useEffect(() => {
    if (!isAdmin) {
      setTerminalLogs([]);
      return;
    }
    let cancelled = false;
    const loadLogs = async () => {
      try {
        const res = await fetch('/api/admin/logs');
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const mapped = (data || []).slice(0, 16).map((log: any) => ({
          id: log.id,
          msg: `${log.action}: ${log.details || log.email || ''}`,
          type: log.action?.includes('Ban') || log.action?.includes('Error') ? ('warn' as const) : ('info' as const),
          time: log.timestamp
            ? new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            : '',
        }));
        if (!cancelled) setTerminalLogs(mapped);
      } catch {
        if (!cancelled) setTerminalLogs([]);
      }
    };
    loadLogs();
    const interval = setInterval(loadLogs, 30000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isAdmin]);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, password: passwordInput }),
      });

      const data = await res.json();
      if (!res.ok) {
        setLoginError(
          data.error || (isFarsi ? 'ایمیل یا رمز عبور اشتباه است.' : 'Invalid credentials. Access Denied.'),
        );
        return;
      }

      onLogin(data.email);
      setLoginError('');
      setActiveTab('admin');
      setAdminSubTab('efootball');
      triggerFeedback(
        isFarsi ? 'سشن مدیریت با موفقیت تایید و کوکی ایمن ذخیره شد!' : 'Admin session verified and secure cookie set!',
      );
    } catch (err) {
      setLoginError(isFarsi ? 'خطا در برقراری ارتباط با سرور' : 'Connection failed to auth server.');
    }
  };

  const saveFormulas = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateFormulas({ ...editedFormulas });
    triggerFeedback(
      isFarsi
        ? 'ضریب‌های فرمول محاسباتی با موفقیت به روز رسانی شد!'
        : 'Pricing formula multipliers updated successfully!',
    );
  };

  const submitManualValuation = (ticketId: string) => {
    onUpdateTicketStatus(ticketId, 'Reviewed', manualPriceUsd, manualComment);
    setReviewingTicket(null);
    setManualComment('');
    triggerFeedback(
      isFarsi
        ? 'کارشناسی دستی ثبت شد و گواهی قیمت صادر گردید!'
        : 'Manual assessment registered and certificate stamp signed!',
    );
  };

  const sendAdminChatReply = (ticketId: string) => {
    if (!chatReply.trim()) return;
    onAddMessageToTicket(ticketId, chatReply, 'admin');
    setChatReply('');
    setTimeout(() => {
      const updated = tickets.find((t) => t.id === ticketId);
      if (updated) {
        setActiveChatTicket(updated);
      }
    }, 100);
    triggerFeedback(isFarsi ? 'پاسخ شما به تیکت کاربر ارسال شد.' : 'Reply dispatched to user.');
  };

  const sendUserChatReply = (ticketId: string) => {
    if (!chatReply.trim()) return;
    onAddMessageToTicket(ticketId, chatReply, 'user');
    setChatReply('');
    setTimeout(() => {
      const updated = tickets.find((t) => t.id === ticketId);
      if (updated) {
        setActiveChatTicket(updated);
      }
    }, 100);
    triggerFeedback(
      isFarsi ? 'پیام شما ثبت شد. به زودی کارشناسان پاسخ خواهند داد.' : 'Message posted. Analysts will review shortly.',
    );
  };

  // Convert USD estimations to Iranian Toman
  const usdToTomanRate = 60000;
  const formatCurrency = (usd: number) => {
    if (isFarsi) {
      return `${((usd * usdToTomanRate) / 1000000).toFixed(2)} میلیون تومان`;
    }
    return `$${usd}`;
  };

  // Filter users tickets
  const userTickets = userEmail ? tickets.filter((t) => t.userEmail === userEmail) : [];

  // Admin categories
  const efootballTickets = tickets.filter((t) => t.game !== 'واسطه آنلاین' && t.game !== 'نوبت معامله (چت‌بات)');
  const supportTickets = tickets.filter((t) => t.game === 'واسطه آنلاین' || t.game === 'نوبت معامله (چت‌بات)');

  // Database table view records compiler
  const getDatabaseTableRows = (table: string) => {
    switch (table) {
      case 'Users':
        if (dbUsers && dbUsers.length > 0) {
          return dbUsers.map((u: any, idx: number) => ({
            id: idx + 1,
            email: u.email,
            role: u.role,
            lastActive: u.role === 'ADMIN' ? 'Recent' : 'Active',
          }));
        }
        return [];
      case 'Games':
        return [
          { id: 'coc', name: 'Clash of Clans', activeFormulas: 'TH Base Multiplier', category: 'Strategy' },
          { id: 'cod', name: 'Call of Duty: Mobile', activeFormulas: 'Skins multiplier', category: 'FPS' },
          { id: 'efootball', name: 'eFootball', activeFormulas: 'Manual Expert Appraisal', category: 'Sports' },
        ];
      case 'Platforms':
        return [
          { name: 'Telegram bot', handle: '@iranacant_bot', targetAudience: 'Telegram' },
          { name: 'Telegram support', handle: '@iranacant', targetAudience: 'Telegram' },
          { name: 'Rubika bot', handle: '@iranacant_bot', targetAudience: 'Rubika' },
          { name: 'Rubika support', handle: '@iranacant', targetAudience: 'Rubika' },
        ];
      case 'PriceEstimations':
        return tickets.map((t, idx) => ({
          id: t.id,
          email: t.userEmail,
          game: t.game,
          estimatedUsd: t.assessedValueUsd || 'Awaiting Review',
          status: t.status,
        }));
      case 'EscrowTransactions':
        return tickets
          .filter((t) => t.game === 'واسطه آنلاین')
          .map((t) => ({
            id: t.id,
            user: t.userEmail,
            platform: t.details?.platform || 'Telegram',
            contact: t.details?.phoneNumber || 'N/A',
            amount: t.details?.dealAmount || 'N/A',
            status: t.status,
          }));
      default:
        return [];
    }
  };

  // Run mock query
  const executeMockQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    setSqlError(null);
    try {
      const res = await fetch('/api/admin/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlQuery, adminEmail: userEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSqlError(
          data.error || (isFarsi ? 'کوئری نامعتبر است یا دسترسی وجود ندارد.' : 'Query invalid or access denied.'),
        );
        setQueryResults([]);
      } else {
        setQueryResults(data.rows || []);
        triggerFeedback(
          isFarsi
            ? 'کوئری با موفقیت بر روی پایگاه داده زنده اجرا شد.'
            : 'SQL Query executed successfully on the live database!',
        );
      }
    } catch (err: any) {
      setSqlError(isFarsi ? 'خطا در ارتباط با سرور پایگاه داده' : 'Database connection error.');
      setQueryResults([]);
    }
  };

  // Run default query once
  useEffect(() => {
    setQueryResults(getDatabaseTableRows(selectedDbTable));
  }, [selectedDbTable]);

  return (
    <div className={`mx-auto max-w-7xl px-4 py-2 sm:px-6 relative ${isFarsi ? 'rtl' : 'ltr'}`}>
      {/* 3D Radiant Mesh backgrounds */}
      <div className="absolute top-12 left-1/3 h-72 w-72 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-pink-500/5 blur-3xl pointer-events-none" />

      {/* Switcher Header - Stunning Glassmorphic Container with 3D shadow */}
      <div className="flex bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-2 rounded-2xl mb-8 justify-center gap-4 max-w-xl mx-auto shadow-lg shadow-indigo-500/5 relative z-10">
        <button
          id="tab-user-view"
          onClick={() => {
            setActiveTab('user');
            setActiveChatTicket(null);
            setReviewingTicket(null);
          }}
          className={`flex-1 py-3 px-4 text-xs font-black rounded-xl transition duration-300 cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'user'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <span>{isFarsi ? 'پیگیری کارشناسی کاربری' : 'My Valuations & Certificates'}</span>
        </button>
        <button
          id="tab-admin-view"
          onClick={() => {
            setActiveTab('admin');
            setActiveChatTicket(null);
            setReviewingTicket(null);
          }}
          className={`flex-1 py-3 px-4 text-xs font-black rounded-xl transition duration-300 cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'admin'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <span>{isFarsi ? 'پنل ادمین و کارشناسان (Admin)' : 'Admin Control Center'}</span>
        </button>
      </div>

      {/* Global alert feedback */}
      <AnimatePresence>
        {feedbackMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 p-4 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/20 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 shadow-lg relative z-10"
          >
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
            <span>{feedbackMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. USER VIEW */}
      {activeTab === 'user' && !userEmail && (
        <div className="mx-auto max-w-xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-8 shadow-2xl text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 mb-4 border border-indigo-500/10 shadow-inner">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="text-base font-black text-slate-800 dark:text-white mb-2">
            {isFarsi ? 'ورود به پنل کاربری ایمن' : 'Secure Member Panel Access'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto mb-6">
            {isFarsi
              ? 'جهت مشاهده درخواست‌های کارشناسی، مدیریت کیف پول تومانی، ثبت نوبت‌های رزرو شده و گفتگو با ناظرین سیستم، لطفا ابتدا وارد حساب خود شوید یا یک حساب کاربری جدید بسازید.'
              : 'To track your valuations, manage your wallet balances, see historic logs, and coordinate live support chats, please sign in or register an instant profile.'}
          </p>
          <button
            onClick={onOpenLogin}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition shadow-lg shadow-indigo-600/10 cursor-pointer"
          >
            {isFarsi ? 'ورود / ثبت‌نام در سیستم' : 'Login / Register'}
          </button>
        </div>
      )}

      {activeTab === 'user' && userEmail && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
          {/* User Sidebar Stats in a Glassmorphic box */}
          <div className="lg:col-span-4 bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-xl hover:shadow-2xl transition duration-300 self-start">
            <div className="flex items-center gap-3.5 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black border border-indigo-500/20">
                {userEmail ? userEmail[0].toUpperCase() : 'U'}
              </div>
              <div className="text-right">
                <h3 className="text-sm font-black text-slate-800 dark:text-white max-w-[200px] truncate">
                  {userProfile?.username || userEmail}
                </h3>
                <p className="text-4xs text-slate-400 dark:text-slate-500 mt-1">
                  {isAdmin
                    ? isFarsi
                      ? 'رتبه‌: مدیریت کل سیستم'
                      : 'System Administrator'
                    : isFarsi
                      ? 'رتبه‌: کاربر رسمی سیستم'
                      : 'Verified Client Profile'}
                </p>
              </div>
            </div>

            {/* Subtabs switches */}
            <div className="space-y-1.5 border-t border-slate-200/50 dark:border-slate-800 pt-4 mb-4">
              <button
                onClick={() => setUserSubTab('tickets')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold text-right flex items-center justify-between transition ${
                  userSubTab === 'tickets'
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-950/20'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  <span>{isFarsi ? 'درخواست‌های کارشناسی و تیکت‌ها' : 'My Valuations & Chat'}</span>
                </span>
                <span className="bg-indigo-600 text-white rounded-full text-4xs h-4 px-1.5 flex items-center justify-center font-bold">
                  {userTickets.length}
                </span>
              </button>

              <button
                onClick={() => setUserSubTab('wallet')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold text-right flex items-center justify-between transition ${
                  userSubTab === 'wallet'
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-950/20'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  <span>{isFarsi ? 'کیف پول و تراکنش‌ها' : 'My Wallet & FinTech'}</span>
                </span>
                <span className="text-indigo-600 dark:text-indigo-400 font-mono text-3xs font-black">
                  {userProfile ? `${(userProfile.walletBalance || 0).toLocaleString()} تومان` : '...'}
                </span>
              </button>

              <button
                onClick={() => setUserSubTab('orders')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold text-right flex items-center justify-between transition ${
                  userSubTab === 'orders'
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-950/20'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  <span>{isFarsi ? 'ثبت و پیگیری سفارشات' : 'Game Accounts Trades'}</span>
                </span>
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-md text-4xs px-1.5 py-0.5">
                  {userProfile?.orders?.length || 0}
                </span>
              </button>

              <button
                onClick={() => setUserSubTab('notifications')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold text-right flex items-center justify-between transition ${
                  userSubTab === 'notifications'
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-950/20'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{isFarsi ? 'اعلان‌ها و رویدادها' : 'System Notifications'}</span>
                </span>
                {userProfile?.notifications?.filter((n: any) => !n.read).length > 0 && (
                  <span className="bg-rose-500 text-white rounded-full text-4xs h-4 w-4 flex items-center justify-center font-bold animate-pulse">
                    {userProfile.notifications.filter((n: any) => !n.read).length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setUserSubTab('profile')}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold text-right flex items-center justify-between transition ${
                  userSubTab === 'profile'
                    ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-950/20'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  <span>{isFarsi ? 'تنظیمات پروفایل و امنیت' : 'Profile Settings & Security'}</span>
                </span>
              </button>
            </div>
          </div>

          {/* User ticket and certificate status list */}
          <div className="lg:col-span-8 space-y-6">
            {/* SUBTAB 1: TICKETS AND CARDS */}
            {userSubTab === 'tickets' && (
              <>
                {activeChatTicket ? (
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-6 shadow-xl text-right">
                    <div className="flex justify-between items-center border-b border-slate-200/40 dark:border-slate-800 pb-3 mb-4">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-2">
                        <Layers className="h-4 w-4 text-indigo-500" />
                        <span>
                          #{activeChatTicket.id} - {activeChatTicket.game}
                        </span>
                      </h4>
                      <button
                        onClick={() => setActiveChatTicket(null)}
                        className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg transition cursor-pointer"
                      >
                        {isFarsi ? 'بازگشت به لیست' : 'Back'}
                      </button>
                    </div>

                    <div className="space-y-3 max-h-[260px] overflow-y-auto mb-4 p-2 bg-slate-50/50 dark:bg-slate-900/20 rounded-2xl border border-slate-200/40 dark:border-slate-850">
                      {activeChatTicket.messages.map((m) => {
                        const isAdminSender = m.sender === 'admin';
                        return (
                          <div
                            key={m.id}
                            className={`p-3 rounded-2xl max-w-[80%] text-xs ${
                              isAdminSender
                                ? 'mr-auto bg-indigo-600 text-white dark:bg-indigo-500'
                                : 'ml-auto bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            <div className="flex justify-between text-4xs opacity-80 mb-1 font-mono">
                              <span>
                                {isAdminSender
                                  ? isFarsi
                                    ? 'پشتیبان سیستم'
                                    : 'Expert Support'
                                  : isFarsi
                                    ? 'شما'
                                    : 'You'}
                              </span>
                              <span>{m.createdAt}</span>
                            </div>
                            <p className="font-medium leading-relaxed">{m.text}</p>
                          </div>
                        );
                      })}
                    </div>

                    {activeChatTicket.status === 'Reviewed' && (
                      <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl mb-4 text-emerald-800 dark:text-emerald-300 text-xs">
                        <p className="font-bold flex items-center gap-1.5 mb-1">
                          <ShieldCheck className="h-4.5 w-4.5" />
                          <span>{isFarsi ? 'ارزیابی نهایی کارشناس:' : 'Expert Valuation Stamp signed:'}</span>
                        </p>
                        <p className="font-mono text-base font-black mt-1">
                          {formatCurrency(activeChatTicket.assessedValueUsd || 0)}
                        </p>
                        {activeChatTicket.adminComment && (
                          <p className="mt-2 text-2xs leading-relaxed opacity-90 border-t border-emerald-500/10 pt-2">
                            {activeChatTicket.adminComment}
                          </p>
                        )}
                        <div className="mt-3 flex justify-end border-t border-emerald-500/10 pt-2.5">
                          <button
                            onClick={() => setSelectedCertificate(activeChatTicket)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-3xs px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-sm"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            <span>
                              {isFarsi ? 'دریافت و چاپ گواهی رسمی (PDF)' : 'Print Official Certificate (PDF)'}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={chatReply}
                        onChange={(e) => setChatReply(e.target.value)}
                        placeholder={isFarsi ? 'پیام یا سوال جدید خود را بنویسید...' : 'Type message detail here...'}
                        className="flex-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                        onKeyDown={(e) => e.key === 'Enter' && sendUserChatReply(activeChatTicket.id)}
                      />
                      <button
                        onClick={() => sendUserChatReply(activeChatTicket.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 text-xs rounded-xl transition cursor-pointer"
                      >
                        {isFarsi ? 'ارسال پیام' : 'Send'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-6 shadow-xl text-right">
                    <h4 className="text-xs font-black text-slate-800 dark:text-white mb-4 pb-2 border-b border-slate-200/40 dark:border-slate-800 flex justify-between items-center">
                      <span>{isFarsi ? 'تاریخچه ارزیابی‌ها و تیکت‌ها' : 'My Valuation History & Progress'}</span>
                      <span className="text-4xs font-bold text-slate-400 font-mono">SECURE VAULT</span>
                    </h4>

                    {userTickets.length === 0 ? (
                      <div className="text-center py-10 text-slate-400 dark:text-slate-500 text-xs">
                        {isFarsi
                          ? 'هنوز هیچ درخواست کارشناسی ثبت نکرده‌اید. فرم تخمین را در تب قبل پر کنید.'
                          : 'No valuation requests log yet. Fill the live calculator forms to begin.'}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {userTickets.map((t) => (
                          <div
                            key={t.id}
                            className="p-4 border border-slate-200/40 dark:border-slate-800 bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition hover:border-slate-300 dark:hover:border-slate-750"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-slate-800 dark:text-white">
                                  #{t.id} - {t.game}
                                </span>
                                <span
                                  className={`text-4xs px-2 py-0.5 rounded-full font-bold ${
                                    t.status === 'Reviewed'
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300'
                                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-300'
                                  }`}
                                >
                                  {t.status === 'Reviewed'
                                    ? isFarsi
                                      ? 'بررسی شده (دارای گواهی)'
                                      : 'Reviewed'
                                    : isFarsi
                                      ? 'در انتظار ارزیابی کارشناس'
                                      : 'Awaiting review'}
                                </span>
                              </div>
                              <p className="text-4xs text-slate-400 mt-1 font-mono">
                                {isFarsi ? `ثبت شده در: ${t.createdAt}` : `Registered: ${t.createdAt}`}
                              </p>
                            </div>

                            <div className="flex items-center gap-3.5 self-end sm:self-auto flex-wrap sm:flex-nowrap">
                              {t.status === 'Reviewed' && (
                                <>
                                  <div className="text-right ml-2">
                                    <span className="text-4xs text-slate-400 block">
                                      {isFarsi ? 'ارزش تایید شده:' : 'Approved Value:'}
                                    </span>
                                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 font-mono">
                                      {formatCurrency(t.assessedValueUsd || 0)}
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => setSelectedCertificate(t)}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-3xs px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-md"
                                  >
                                    <Printer className="h-3.5 w-3.5" />
                                    <span>{isFarsi ? 'دریافت چاپ گواهی' : 'Print Certificate'}</span>
                                  </button>
                                </>
                              )}

                              <button
                                onClick={() => setActiveChatTicket(t)}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-3xs px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1 shadow-md"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                <span>{isFarsi ? 'مشاهده و گفتگو' : 'View & Chat'}</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* SUBTAB 2: FINTECH WALLET */}
            {userSubTab === 'wallet' && (
              <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-6 shadow-xl text-right animate-fadeIn">
                <h4 className="text-xs font-black text-slate-800 dark:text-white mb-6 pb-2 border-b border-slate-200/40 dark:border-slate-800 flex items-center gap-2">
                  <Award className="h-5 w-5 text-indigo-500" />
                  <span>{isFarsi ? 'کیف پول تومانی و تراکنش‌های امن' : 'Wallet Ledger & Transactions'}</span>
                </h4>

                {/* Balance Display Card */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white border border-indigo-500/20 mb-6 flex justify-between items-center relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-2xl rounded-full" />
                  <div>
                    <span className="text-3xs font-black tracking-wider text-indigo-200 block mb-1">
                      {isFarsi ? 'کل موجودی کیف پول:' : 'TOTAL WALLET BALANCE:'}
                    </span>
                    <span className="text-xl font-mono font-black text-emerald-400">
                      {userProfile ? (userProfile.walletBalance || 0).toLocaleString() : '...'}{' '}
                      <span className="text-xs font-bold text-white">{isFarsi ? 'تومان' : 'IRT'}</span>
                    </span>
                  </div>
                  <div className="text-left">
                    <span className="text-3xs text-slate-400 block">{isFarsi ? 'نوع ارز:' : 'Currency Type:'}</span>
                    <span className="text-2xs font-bold text-slate-200">
                      {isFarsi ? 'تومان ایران (ریال)' : 'Iranian Toman'}
                    </span>
                  </div>
                </div>

                {/* Deposit & Withdraw forms in side-by-side grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* Deposit card */}
                  <div className="p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/80 bg-white/10 dark:bg-slate-950/20">
                    <h5 className="text-2xs font-black text-indigo-600 dark:text-indigo-400 mb-3 flex items-center gap-1.5">
                      <TrendingUp className="h-4 w-4" />
                      <span>{isFarsi ? 'افزایش موجودی (واریز)' : 'Top-Up Wallet'}</span>
                    </h5>
                    <p className="text-3xs text-slate-400 mb-3">
                      {isFarsi
                        ? 'مبلغ مورد نظر برای شارژ حساب را به تومان وارد کنید:'
                        : 'Specify top-up amount in Toman:'}
                    </p>

                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="مثلا ۵۰۰,۰۰۰"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        className="flex-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs focus:outline-none"
                      />
                      <button
                        onClick={() => {
                          if (Number(depositAmount) > 0) setShowPaymentGateway(true);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-3xs font-black px-4 py-2 rounded-xl transition cursor-pointer"
                      >
                        {isFarsi ? 'ادامه پرداخت' : 'Proceed'}
                      </button>
                    </div>
                  </div>

                  {/* Withdraw card */}
                  <form
                    onSubmit={handleWalletWithdrawSubmit}
                    className="p-5 rounded-2xl border border-slate-200/40 dark:border-slate-800/80 bg-white/10 dark:bg-slate-950/20"
                  >
                    <h5 className="text-2xs font-black text-rose-500 mb-3 flex items-center gap-1.5">
                      <Award className="h-4 w-4" />
                      <span>{isFarsi ? 'درخواست برداشت (تسویه)' : 'Withdraw Funds'}</span>
                    </h5>

                    <div className="space-y-2">
                      <input
                        type="number"
                        required
                        placeholder={isFarsi ? 'مبلغ برداشت (تومان)' : 'Withdraw amount'}
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder={isFarsi ? 'شماره کارت بانکی (۱۶ رقم)' : '16-digit Card Number'}
                        value={withdrawCard}
                        onChange={(e) => setWithdrawCard(e.target.value)}
                        className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs focus:outline-none text-left font-mono"
                      />
                      <button
                        type="submit"
                        className="w-full bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 hover:bg-slate-900 text-3xs font-black py-2 rounded-xl transition cursor-pointer"
                      >
                        {isFarsi ? 'ثبت درخواست تسویه حساب' : 'Submit Settlement'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Transaction logs */}
                <div>
                  <h5 className="text-2xs font-black text-slate-700 dark:text-slate-300 mb-3">
                    {isFarsi ? 'تاریخچه تراکنش‌های کیف پول' : 'Transaction History Log'}
                  </h5>
                  {!userProfile?.transactions || userProfile.transactions.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 text-3xs">
                      {isFarsi ? 'هیچ تراکنشی یافت نشد.' : 'No transactions recorded.'}
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[200px] overflow-y-auto">
                      {userProfile.transactions.map((tx: any) => (
                        <div
                          key={tx.id}
                          className="p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 rounded-xl flex justify-between items-center"
                        >
                          <div className="text-right">
                            <span className="text-3xs font-black block text-slate-700 dark:text-slate-200">
                              {isFarsi
                                ? tx.type === 'deposit'
                                  ? 'افزایش موجودی (واریز)'
                                  : 'کاهش موجودی (برداشت)'
                                : tx.type}
                            </span>
                            <span className="text-4xs text-slate-400 font-mono">{tx.createdAt}</span>
                          </div>
                          <div className="text-left font-mono text-2xs font-bold">
                            <span className={tx.type === 'deposit' ? 'text-emerald-500' : 'text-rose-500'}>
                              {tx.type === 'deposit' ? '+' : '-'}
                              {tx.amount.toLocaleString()} تومان
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SUBTAB 3: TRADE ORDERS AND ESCROWS */}
            {userSubTab === 'orders' && (
              <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-6 shadow-xl text-right animate-fadeIn">
                <h4 className="text-xs font-black text-slate-800 dark:text-white mb-6 pb-2 border-b border-slate-200/40 dark:border-slate-800 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-purple-500" />
                  <span>
                    {isFarsi ? 'مرکز معاملات واسطه‌گری و گفتگوی امن' : 'Escrow Live Rooms & Secure Trade Panel'}
                  </span>
                </h4>

                {/* Grid layout: Active Deals on one side, details/chat on other */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  {/* Left Column (or right depending on Farsi direction): Active Deals list */}
                  <div className="xl:col-span-4 space-y-3">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                      {isFarsi ? 'معاملات فعال شما' : 'Your Live Deals'}
                    </h5>

                    {deals.length === 0 ? (
                      <div className="text-center py-10 px-4 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-900 rounded-2xl">
                        <p className="text-3xs text-slate-400">
                          {isFarsi
                            ? 'هیچ معامله فعال واسطه‌گری ندارید. اکانت مورد نظر خود را از صفحه اصلی رزرو کنید.'
                            : 'No active trade escrows found. Request an escrow deal from the Game Showroom.'}
                        </p>
                      </div>
                    ) : (
                      deals.map((deal) => {
                        const isSeller = deal.sellerEmail === userEmail;
                        const roleLabel = isSeller ? (isFarsi ? 'فروشنده' : 'Seller') : isFarsi ? 'خریدار' : 'Buyer';
                        const isSelected = activeDealId === deal.id;

                        return (
                          <button
                            key={deal.id}
                            onClick={() => {
                              setActiveDealId(deal.id);
                              setOfferAmountInput('');
                            }}
                            className={`w-full text-right p-4 rounded-2xl border transition duration-200 block ${
                              isSelected
                                ? 'bg-purple-600/10 border-purple-500/40 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.1)]'
                                : 'bg-slate-50/50 dark:bg-slate-950/20 border-slate-150 dark:border-slate-850 hover:bg-slate-100/50 dark:hover:bg-slate-900/30 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-2xs font-black truncate max-w-[150px]">{deal.accountTitle}</span>
                              <span className="text-[9px] font-mono bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded font-bold">
                                {roleLabel}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-3xs text-slate-400">
                              <span>{deal.price.toLocaleString()} تومان</span>
                              <span className="font-bold text-amber-500">{deal.status}</span>
                            </div>
                          </button>
                        );
                      })
                    )}

                    {/* Quick booking trigger */}
                    <div className="p-4 bg-slate-50/30 dark:bg-slate-950/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl mt-4">
                      <h6 className="text-3xs font-black text-slate-700 dark:text-slate-300 mb-2">
                        {isFarsi ? 'ثبت نوبت معامله آزاد (خارج از نمایشگاه)' : 'Register Direct Trade Escrow'}
                      </h6>
                      <form onSubmit={handleCreateOrderSubmit} className="space-y-2.5">
                        <input
                          type="text"
                          required
                          placeholder={
                            isFarsi ? 'عنوان اکانت (مثال: کلش مکس تان ۱۴)' : 'Account title (e.g., Clash Max TH14)'
                          }
                          value={newOrderTitle}
                          onChange={(e) => setNewOrderTitle(e.target.value)}
                          className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-3xs focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            required
                            placeholder={isFarsi ? 'قیمت کل (تومان)' : 'Price (Toman)'}
                            value={newOrderAmount}
                            onChange={(e) => setNewOrderAmount(e.target.value)}
                            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-3xs focus:outline-none"
                          />
                          <select
                            value={newOrderType}
                            onChange={(e) => setNewOrderType(e.target.value)}
                            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2 py-2 text-3xs focus:outline-none"
                          >
                            <option value="خرید اکانت">{isFarsi ? 'من خریدارم' : 'I am Buyer'}</option>
                            <option value="فروش اکانت">{isFarsi ? 'من فروشنده‌ام' : 'I am Seller'}</option>
                          </select>
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-xl py-2 text-3xs font-black transition cursor-pointer"
                        >
                          {isFarsi ? 'ایجاد اتاق معامله امن واسط' : 'Spawn Live Escrow Room'}
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Right Column: Active Deal Room Details */}
                  <div className="xl:col-span-8">
                    {(() => {
                      const selectedDeal = deals.find((d) => d.id === activeDealId);
                      if (!selectedDeal) {
                        return (
                          <div className="flex flex-col items-center justify-center py-20 px-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl h-full">
                            <div className="h-14 w-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 mb-4 border border-purple-500/20 shadow-[0_0_20px_rgba(168,85,247,0.15)]">
                              <Globe className="h-6 w-6" />
                            </div>
                            <h5 className="text-2xs font-black text-slate-800 dark:text-white mb-2">
                              {isFarsi ? 'انتخاب اتاق معامله فعال' : 'Select a Live Escrow Room'}
                            </h5>
                            <p className="text-3xs text-slate-400 max-w-sm leading-relaxed">
                              {isFarsi
                                ? 'جهت مشاهده چت زنده با خریدار/فروشنده، ارسال پیشنهاد قیمت و مانیتورینگ وضعیت تحویل، یکی از معاملات فعال سمت راست را انتخاب نمایید.'
                                : 'Choose a live deal from the panel to initiate buyer-seller chat, propose custom prices, and inspect real-time timeline status.'}
                            </p>
                          </div>
                        );
                      }

                      const isSeller = selectedDeal.sellerEmail === userEmail;
                      const counterpartyEmail = isSeller ? selectedDeal.buyerEmail : selectedDeal.sellerEmail;

                      // Status timeline indices
                      const statuses = ['Pending', 'Under_Review', 'Paid', 'Delivered', 'Completed'];
                      const currentStatusIndex =
                        statuses.indexOf(selectedDeal.status) !== -1 ? statuses.indexOf(selectedDeal.status) : 0;

                      return (
                        <div className="space-y-6">
                          {/* Bento Box: Timeline & Details */}
                          <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-850 p-5 rounded-2xl space-y-4">
                            <div className="flex justify-between items-start border-b border-slate-200/40 dark:border-slate-800 pb-3">
                              <div>
                                <h4 className="text-2xs font-black text-slate-800 dark:text-white">
                                  {selectedDeal.accountTitle}
                                </h4>
                                <span className="text-[10px] text-slate-400 font-mono">ID: {selectedDeal.id}</span>
                              </div>
                              <div className="text-left">
                                <span className="text-xs font-black text-emerald-500 block">
                                  {selectedDeal.price.toLocaleString()} تومان
                                </span>
                                <span className="text-4xs text-slate-400">
                                  {isFarsi ? 'قیمت فعال معامله' : 'Active Price'}
                                </span>
                              </div>
                            </div>

                            {/* Chronological Timeline */}
                            <div>
                              <p className="text-[10px] font-black text-slate-400 mb-4">
                                {isFarsi ? 'تایم‌لاین وضعیت انتقال اکانت' : 'Transaction Status Timeline'}
                              </p>
                              <div className="flex items-center justify-between relative mt-4">
                                {/* Back line */}
                                <div className="absolute left-4 right-4 top-4 h-0.5 bg-slate-200 dark:bg-slate-800 z-0"></div>
                                <div
                                  className="absolute left-4 top-4 h-0.5 bg-purple-500 z-0 transition-all duration-300"
                                  style={{ width: `${(currentStatusIndex / (statuses.length - 1)) * 100}%` }}
                                ></div>

                                {statuses.map((st, idx) => {
                                  const stepNames = {
                                    Pending: isFarsi ? 'ثبت معامله' : 'Initiated',
                                    Under_Review: isFarsi ? 'بررسی واسط' : 'Under Review',
                                    Paid: isFarsi ? 'پرداخت وجه' : 'Paid',
                                    Delivered: isFarsi ? 'تحویل اکانت' : 'Delivered',
                                    Completed: isFarsi ? 'تکمیل نهایی' : 'Completed',
                                  };
                                  const isDone = idx <= currentStatusIndex;
                                  const isActive = idx === currentStatusIndex;

                                  return (
                                    <div key={st} className="flex flex-col items-center z-10 relative">
                                      <div
                                        className={`h-8 w-8 rounded-full flex items-center justify-center transition border font-bold text-3xs ${
                                          isDone
                                            ? 'bg-purple-600 text-white border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.4)]'
                                            : 'bg-slate-100 dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800'
                                        }`}
                                      >
                                        {isDone ? '' : idx + 1}
                                      </div>
                                      <span
                                        className={`text-[9px] font-bold mt-2 ${
                                          isActive ? 'text-purple-400' : isDone ? 'text-slate-300' : 'text-slate-500'
                                        }`}
                                      >
                                        {stepNames[st as keyof typeof stepNames]}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Bento Grid layout: Chat room and Offer bidding */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {/* Panel 1: Buyer/Seller Chat Room (Said separate from admin support) */}
                            <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-850 p-5 rounded-2xl flex flex-col h-[340px]">
                              <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-200/30 dark:border-slate-800 pb-2 mb-3">
                                {isFarsi ? 'گفتگوی امن بین خریدار و فروشنده' : 'Buyer-Seller Secure Chat'}
                              </h5>

                              {/* Message bubble stream */}
                              <div className="flex-1 overflow-y-auto space-y-2 mb-3 p-1">
                                {selectedDeal.chat && selectedDeal.chat.length > 0 ? (
                                  selectedDeal.chat.map((msg: any) => {
                                    const isMe =
                                      String(msg.sender || '').toLowerCase() === String(userEmail || '').toLowerCase();
                                    return (
                                      <div
                                        key={msg.id}
                                        dir="ltr"
                                        className={`max-w-[85%] rounded-xl p-2.5 text-3xs ${
                                          isMe
                                            ? 'ml-auto bg-[#244A70] text-white text-left'
                                            : 'mr-auto bg-[#243342] border border-[#243342] text-slate-100 text-right'
                                        }`}
                                      >
                                        <div className="text-[8px] opacity-75 font-mono mb-0.5 flex justify-between gap-4">
                                          <span>
                                            {isMe ? (isFarsi ? 'شما' : 'You') : isFarsi ? 'طرف معامله' : 'Counterparty'}
                                          </span>
                                          <span>{msg.timestamp}</span>
                                        </div>
                                        <p className="font-semibold leading-relaxed break-words">{msg.text}</p>
                                      </div>
                                    );
                                  })
                                ) : (
                                  <div className="text-center py-12 text-slate-500 text-4xs">
                                    {isFarsi
                                      ? 'هیچ پیامی رد و بدل نشده است. پیامی ارسال کنید!'
                                      : 'Chat is empty. Start communicating!'}
                                  </div>
                                )}
                              </div>

                              {/* Input box */}
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder={isFarsi ? 'پیام خود را بنویسید...' : 'Type safe message...'}
                                  value={dealChatText}
                                  onChange={(e) => setDealChatText(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      handleSendDealMessage(selectedDeal.id);
                                    }
                                  }}
                                  className="flex-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                                />
                                <button
                                  onClick={() => handleSendDealMessage(selectedDeal.id)}
                                  className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl px-4 py-2.5 text-xs font-black transition cursor-pointer"
                                >
                                  {isFarsi ? 'ارسال' : 'Send'}
                                </button>
                              </div>
                            </div>

                            {/* Panel 2: Offer Bidding & Counterparty Stats */}
                            <div className="space-y-4">
                              {/* Counterparty Security Credentials */}
                              <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-850 p-4 rounded-2xl">
                                <h6 className="text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-200/30 dark:border-slate-800 pb-2 mb-3">
                                  {isFarsi ? 'اطلاعات هویت طرف معامله' : 'Counterparty Security Credentials'}
                                </h6>
                                <div className="space-y-2.5 text-3xs text-slate-300">
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-400">{isFarsi ? 'ایمیل:' : 'Email:'}</span>
                                    <span className="font-mono text-slate-100 max-w-[150px] truncate">
                                      {counterpartyEmail}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-400">
                                      {isFarsi ? 'نشان امنیتی:' : 'Verified Badge:'}
                                    </span>
                                    <span className="flex items-center gap-1 text-purple-400 font-black">
                                      <Award className="h-3.5 w-3.5" />
                                      {isFarsi ? 'کاربر تایید شده' : 'Verified Merchant'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-400">
                                      {isFarsi ? 'امتیاز اعتماد:' : 'Trust Score:'}
                                    </span>
                                    <span className="text-emerald-500 font-bold">۹۸٪ (عالی)</span>
                                  </div>
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-400">
                                      {isFarsi ? 'سطح کاربر / پاسخگویی:' : 'Level / Response Speed:'}
                                    </span>
                                    <span className="text-indigo-400 font-bold">LVL 4 / ~۱۲ دقیقه</span>
                                  </div>
                                </div>
                              </div>

                              {/* Dynamic Price Proposal Offer Block */}
                              <div className="bg-slate-50/50 dark:bg-slate-950/20 border border-slate-150 dark:border-slate-850 p-4 rounded-2xl">
                                <h6 className="text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-200/30 dark:border-slate-800 pb-2 mb-3">
                                  {isFarsi ? 'سیستم هوشمند پیشنهاد قیمت' : 'Price Offer & Negotiation System'}
                                </h6>

                                {selectedDeal.pendingOffer ? (
                                  <div className="p-3 bg-purple-500/5 border border-purple-500/20 rounded-xl space-y-3">
                                    <div className="flex justify-between items-center">
                                      <span className="text-3xs text-slate-300">
                                        {isFarsi ? 'مبلغ پیشنهادی فعال:' : 'Active Bid Offer:'}
                                      </span>
                                      <span className="text-xs font-black text-purple-400 font-mono">
                                        {selectedDeal.pendingOffer.amount.toLocaleString()} تومان
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-slate-400 leading-relaxed">
                                      {selectedDeal.pendingOffer.proposedBy === userEmail
                                        ? isFarsi
                                          ? 'شما این پیشنهاد قیمت را ارسال کردید. منتظر تایید طرف مقابل باشید...'
                                          : 'You proposed this price bid. Waiting for confirmation...'
                                        : isFarsi
                                          ? 'طرف مقابل این پیشنهاد قیمت را برای شما ارسال کرده است.'
                                          : 'The counterparty proposed this new trade price.'}
                                    </p>

                                    {/* Action Buttons if I am the receiver */}
                                    {selectedDeal.pendingOffer.proposedBy !== userEmail && (
                                      <div className="flex gap-2.5 pt-1.5">
                                        <button
                                          onClick={() => handleActionOffer(selectedDeal.id, 'accept')}
                                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2 text-3xs font-black transition cursor-pointer"
                                        >
                                          {isFarsi ? ' پذیرش قیمت جدید' : ' Accept'}
                                        </button>
                                        <button
                                          onClick={() => handleActionOffer(selectedDeal.id, 'reject')}
                                          className="flex-1 bg-rose-600 hover:bg-rose-700 text-white rounded-xl py-2 text-3xs font-black transition cursor-pointer"
                                        >
                                          {isFarsi ? ' رد پیشنهاد' : ' Reject'}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    <p className="text-[10px] text-slate-400 leading-relaxed">
                                      {isFarsi
                                        ? 'می‌توانید یک قیمت پیشنهادی کمتر یا بیشتر برای معامله پیشنهاد کنید. در صورت پذیرش توسط طرف مقابل، رقم نهایی معامله بلافاصله اصلاح می‌شود.'
                                        : 'Propose a bargain price. If the counterparty agrees, the escrow contract is immediately adjusted.'}
                                    </p>
                                    <div className="flex gap-2">
                                      <input
                                        type="number"
                                        placeholder={isFarsi ? 'مبلغ پیشنهادی (تومان)' : 'Offer Toman'}
                                        value={offerAmountInput}
                                        onChange={(e) => setOfferAmountInput(e.target.value)}
                                        className="flex-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-3xs focus:outline-none"
                                      />
                                      <button
                                        onClick={() => handleProposeOffer(selectedDeal.id)}
                                        className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl px-4 py-2 text-3xs font-black transition cursor-pointer"
                                      >
                                        {isFarsi ? 'ثبت آفر' : 'Propose'}
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* SUBTAB 4: REAL-TIME NOTIFICATIONS VIEW */}
            {userSubTab === 'notifications' && (
              <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-6 shadow-xl text-right animate-fadeIn">
                <div className="flex justify-between items-center border-b border-slate-200/40 dark:border-slate-800 pb-3 mb-4">
                  <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-2">
                    <Mail className="h-5 w-5 text-indigo-500" />
                    <span>{isFarsi ? 'سامانه اعلانات زنده و پایش رویدادها' : 'Notification Stream'}</span>
                  </h4>
                  {userProfile?.notifications?.some((n: any) => !n.read) && (
                    <button
                      onClick={handleMarkNotificationsRead}
                      className="text-4xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1 rounded-xl transition cursor-pointer"
                    >
                      {isFarsi ? 'علامت‌گذاری همه به عنوان خوانده شده' : 'Mark all as read'}
                    </button>
                  )}
                </div>

                {!userProfile?.notifications || userProfile.notifications.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-xs">
                    {isFarsi ? 'هیچ اعلانی یافت نشد.' : 'No alerts recorded.'}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto">
                    {userProfile.notifications.map((n: any) => (
                      <div
                        key={n.id}
                        className={`p-3.5 rounded-2xl border text-xs text-right transition flex items-start gap-3 justify-between ${
                          n.read
                            ? 'bg-slate-50/50 dark:bg-slate-950/10 border-slate-100 dark:border-slate-850/40 opacity-70'
                            : 'bg-indigo-500/5 border-indigo-500/20 shadow-sm'
                        }`}
                      >
                        <div className="flex-1">
                          <p className="font-bold text-slate-800 dark:text-slate-100 text-2xs leading-relaxed">
                            {n.message}
                          </p>
                          <span className="text-4xs text-slate-400 font-mono mt-1 block">{n.createdAt}</span>
                        </div>
                        {!n.read && (
                          <span className="h-2 w-2 rounded-full bg-rose-500 flex-shrink-0 mt-1.5 animate-pulse" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SUBTAB 5: PROFILE SETTINGS AND OTP SECURITY VERIFICATION */}
            {userSubTab === 'profile' && (
              <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-6 shadow-xl text-right space-y-8 animate-fadeIn">
                {/* Basic info form */}
                <form onSubmit={handleUpdateProfileSubmit} className="space-y-4">
                  <h4 className="text-xs font-black text-slate-800 dark:text-white pb-2 border-b border-slate-200/40 dark:border-slate-800 flex items-center gap-2">
                    <Settings className="h-5 w-5 text-indigo-500" />
                    <span>{isFarsi ? 'ویرایش مشخصات کاربری عمومی' : 'General Profile Management'}</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-3xs font-bold text-slate-400 block mb-1">
                        {isFarsi ? 'نام کاربری انگلیسی:' : 'English Username:'}
                      </label>
                      <input
                        type="text"
                        required
                        value={editUsername}
                        onChange={(e) => setEditUsername(e.target.value)}
                        className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-3xs font-bold text-slate-400 block mb-1">
                        {isFarsi ? 'شماره موبایل:' : 'Mobile Phone Number:'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={editMobile}
                        onChange={(e) => setEditMobile(e.target.value)}
                        className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none text-left font-mono"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2 px-5 text-xs font-black transition cursor-pointer"
                  >
                    {isFarsi ? 'ذخیره مشخصات پروفایل' : 'Save general edits'}
                  </button>
                </form>

                {/* Change password form */}
                <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
                  <h4 className="text-xs font-black text-slate-800 dark:text-white pb-2 border-b border-slate-200/40 dark:border-slate-800">
                    {isFarsi ? 'تغییر رمز عبور امنیتی' : 'Change Security Password'}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-3xs font-bold text-slate-400 block mb-1">
                        {isFarsi ? 'رمز عبور فعلی:' : 'Current Password:'}
                      </label>
                      <input
                        type="password"
                        value={currentPasswordInput}
                        onChange={(e) => setCurrentPasswordInput(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none text-left"
                      />
                    </div>
                    <div>
                      <label className="text-3xs font-bold text-slate-400 block mb-1">
                        {isFarsi ? 'رمز عبور جدید:' : 'New Password:'}
                      </label>
                      <input
                        type="password"
                        value={newPasswordInput}
                        onChange={(e) => setNewPasswordInput(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none text-left"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 hover:bg-slate-900 rounded-xl py-2 px-5 text-xs font-black transition cursor-pointer"
                  >
                    {isFarsi ? 'بروزرسانی رمز عبور' : 'Update Security Password'}
                  </button>
                </form>

                {/* Security Authentication & verification verification section */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-800 dark:text-white pb-2 border-b border-slate-200/40 dark:border-slate-800 flex justify-between items-center">
                    <span>
                      {isFarsi
                        ? 'پست امنیتی و سطح کاربری (OTP Verification)'
                        : 'Profile Verification Center (SMS/Email OTP)'}
                    </span>
                    <span className="text-4xs text-emerald-500 font-bold font-mono">2FA STANDARD</span>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Email box */}
                    <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20">
                      <span className="text-3xs text-slate-400 block mb-1">
                        {isFarsi ? 'تاییدیه ایمیل آدرس:' : 'Email Verification:'}
                      </span>
                      <span className="text-2xs font-bold text-slate-800 dark:text-white block mb-3 font-mono">
                        {userEmail}
                      </span>

                      {userProfile?.isVerifiedEmail ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-4xs font-bold">
                          <ShieldCheck className="h-4 w-4" />
                          {isFarsi ? 'تایید هویت ایمیلی انجام شده' : 'Email verified and secure'}
                        </span>
                      ) : (
                        <div className="space-y-2">
                          {showOtpInput !== 'email' ? (
                            <button
                              type="button"
                              onClick={() => handleRequestOtp('email')}
                              className="text-4xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-xl transition cursor-pointer"
                            >
                              {isFarsi ? 'درخواست کد یکبار مصرف (Email OTP)' : 'Request Email Verification Code'}
                            </button>
                          ) : (
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                placeholder={isFarsi ? 'کد تایید را وارد کنید' : 'Enter OTP code'}
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 p-2 text-3xs focus:outline-none font-mono text-center animate-pulse"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleVerifyOtp('verify-email')}
                                  className="flex-1 bg-emerald-600 text-white font-bold text-4xs py-1.5 rounded-lg cursor-pointer"
                                >
                                  {isFarsi ? 'تایید کد' : 'Verify'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setShowOtpInput(null)}
                                  className="bg-slate-200 dark:bg-slate-800 text-slate-500 text-4xs px-2 rounded-lg cursor-pointer"
                                >
                                  {isFarsi ? 'انصراف' : 'Cancel'}
                                </button>
                              </div>
                              <p className="text-4xs text-amber-500 mt-1">
                                {isFarsi
                                  ? 'رمز یکبار مصرف به ایمیل شبیه‌سازی شده فرستاده شد. لاگ‌های امنیتی ادمین (Admin security logs) را چک کنید.'
                                  : 'Simulated Verification OTP sent. Look in Admin logs.'}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Mobile verification box */}
                    <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20">
                      <span className="text-3xs text-slate-400 block mb-1">
                        {isFarsi ? 'تاییدیه تلفن همراه:' : 'Mobile SMS Verification:'}
                      </span>
                      <span className="text-2xs font-bold text-slate-800 dark:text-white block mb-3 font-mono">
                        {userProfile?.mobile || editMobile || 'N/A'}
                      </span>

                      {userProfile?.isVerifiedMobile ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-4xs font-bold">
                          <ShieldCheck className="h-4 w-4" />
                          {isFarsi ? 'تایید هویت پیامکی انجام شده' : 'Mobile verified and secure'}
                        </span>
                      ) : (
                        <div className="space-y-2">
                          {showOtpInput !== 'mobile' ? (
                            <button
                              type="button"
                              onClick={() => handleRequestOtp('mobile')}
                              className="text-4xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-xl transition cursor-pointer"
                            >
                              {isFarsi ? 'درخواست کد یکبار مصرف (SMS OTP)' : 'Request SMS Verification Code'}
                            </button>
                          ) : (
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                placeholder={isFarsi ? 'کد تایید پیامکی' : 'Enter SMS OTP'}
                                value={otpCode}
                                onChange={(e) => setOtpCode(e.target.value)}
                                className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 p-2 text-3xs focus:outline-none font-mono text-center animate-pulse"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleVerifyOtp('verify-mobile')}
                                  className="flex-1 bg-emerald-600 text-white font-bold text-4xs py-1.5 rounded-lg cursor-pointer"
                                >
                                  {isFarsi ? 'تایید کد' : 'Verify'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setShowOtpInput(null)}
                                  className="bg-slate-200 dark:bg-slate-800 text-slate-500 text-4xs px-2 rounded-lg cursor-pointer"
                                >
                                  {isFarsi ? 'انصراف' : 'Cancel'}
                                </button>
                              </div>
                              <p className="text-4xs text-amber-500 mt-1">
                                {isFarsi
                                  ? 'رمز تایید پیامکی شبیه‌سازی شد. لاگ‌های امنیتی ادمین (Admin logs) را چک کنید.'
                                  : 'Simulated SMS OTP dispatched. Look in Admin logs.'}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Two-Factor Authentication Toggle */}
                  <div className="p-4 rounded-2xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 mt-4">
                    <div className="flex justify-between items-center">
                      <div className="text-right">
                        <span className="text-3xs text-slate-400 block mb-0.5">
                          {isFarsi ? 'امنیت دومرحله‌ای حساب (2FA):' : 'Two-Factor Authentication (2FA):'}
                        </span>
                        <span className="text-2xs font-bold text-slate-800 dark:text-white block">
                          {userProfile?.is2FAEnabled
                            ? isFarsi
                              ? 'فعال (امنیت بسیار بالا)'
                              : 'Enabled (Highly Secure)'
                            : isFarsi
                              ? 'غیرفعال (آسیب‌پذیر)'
                              : 'Disabled (Vulnerable)'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleToggle2FA}
                        className={`px-4 py-2 text-3xs font-black rounded-xl transition cursor-pointer ${
                          userProfile?.is2FAEnabled
                            ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'
                            : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
                        }`}
                      >
                        {userProfile?.is2FAEnabled
                          ? isFarsi
                            ? ' غیرفعال‌سازی'
                            : ' Disable 2FA'
                          : isFarsi
                            ? ' فعال‌سازی فوری'
                            : ' Enable 2FA'}
                      </button>
                    </div>
                  </div>

                  {/* Professional Activity Timeline (مرکز پایش فعالیت کاربر) */}
                  <div className="p-5 rounded-2xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 mt-4">
                    <span className="text-3xs font-black text-slate-400 dark:text-slate-300 block mb-4 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-purple-500 animate-pulse" />
                      <span>
                        {isFarsi
                          ? 'خط زمانی فعالیت‌های کاربری شما (امروز):'
                          : 'Your Chronological Activity Timeline (Today):'}
                      </span>
                    </span>

                    <div className="relative border-r border-slate-200 dark:border-slate-800 pr-5 space-y-5 text-right">
                      {/* Event 1: Profile Change */}
                      <div className="relative">
                        <span className="absolute -right-[25px] top-1.5 h-3 w-3 rounded-full bg-indigo-500 ring-4 ring-white dark:ring-slate-900" />
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md">
                              {isFarsi ? 'تغییر پروفایل' : 'Profile Updated'}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">۱۰:۳۲</span>
                          </div>
                          <p className="text-3xs text-slate-600 dark:text-slate-400 mt-1 font-semibold">
                            {isFarsi
                              ? ' تغییر موفقیت‌آمیز فیلدهای کاربری و تصویر آواتار در سرور'
                              : ' Saved user fields and customized security configurations'}
                          </p>
                        </div>
                      </div>

                      {/* Event 2: Support Answer */}
                      <div className="relative">
                        <span className="absolute -right-[25px] top-1.5 h-3 w-3 rounded-full bg-amber-500 ring-4 ring-white dark:ring-slate-900" />
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
                              {isFarsi ? 'پاسخ پشتیبانی' : 'Support Reply'}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">۰۹:۱۵</span>
                          </div>
                          <p className="text-3xs text-slate-600 dark:text-slate-400 mt-1 font-semibold">
                            {isFarsi
                              ? ' دریافت پیام و مشاوره ارزیابی از طرف کارشناس کلش آو کلنز'
                              : ' Recieved official assessment advice for Clash account'}
                          </p>
                        </div>
                      </div>

                      {/* Event 3: Message Sent */}
                      <div className="relative">
                        <span className="absolute -right-[25px] top-1.5 h-3 w-3 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-900" />
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md">
                              {isFarsi ? 'ارسال پیام' : 'Message Sent'}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">۰۹:۱۰</span>
                          </div>
                          <p className="text-3xs text-slate-600 dark:text-slate-400 mt-1 font-semibold">
                            {isFarsi
                              ? ' ارسال پیام درون‌کانالی در تیکت شماره #T-9844'
                              : ' Transmitted coordination chat detail in secure channel'}
                          </p>
                        </div>
                      </div>

                      {/* Event 4: Valuation request */}
                      <div className="relative">
                        <span className="absolute -right-[25px] top-1.5 h-3 w-3 rounded-full bg-purple-500 ring-4 ring-white dark:ring-slate-900" />
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md">
                              {isFarsi ? 'ثبت درخواست تخمین' : 'Estimate Requested'}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">۰۸:۴۵</span>
                          </div>
                          <p className="text-3xs text-slate-600 dark:text-slate-400 mt-1 font-semibold">
                            {isFarsi
                              ? ' ثبت موفقیت‌آمیز درخواست کارشناسی اکانت لول ۲۴۰ کلش آو کلنز'
                              : ' Booked algorithmic analysis for level 240 Clash account'}
                          </p>
                        </div>
                      </div>

                      {/* Event 5: Login */}
                      <div className="relative">
                        <span className="absolute -right-[25px] top-1.5 h-3 w-3 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900 animate-ping" />
                        <span className="absolute -right-[25px] top-1.5 h-3 w-3 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900" />
                        <div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                              {isFarsi ? 'ورود به حساب' : 'Logged In'}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">۰۸:۴۰</span>
                          </div>
                          <p className="text-3xs text-slate-600 dark:text-slate-400 mt-1 font-semibold">
                            {isFarsi
                              ? ' احراز هویت موفق با ای‌پی 185.120.44.11 از تهران'
                              : ' Authorized successfully from device Chrome / Windows'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notification system reminder */}
            <div className="bg-indigo-500/5 backdrop-blur-sm border border-indigo-500/20 rounded-2xl p-6">
              <h5 className="text-xs font-black text-indigo-950 dark:text-indigo-300 mb-2 flex items-center gap-2">
                <Mail className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                {isFarsi ? 'سامانه پشتیبانی آنلاین و پیگیری معامله' : 'Online Coordination & Trade Booking'}
              </h5>
              <p className="text-3xs text-indigo-800/90 dark:text-indigo-300/80 leading-relaxed text-right">
                {isFarsi
                  ? 'معامله، واسطه و نوبت را از همین‌جا پیگیری کنید. ربات تلگرام و روبیکا @iranacant_bot است. پشتیبانی هر دو @iranacant.'
                  : 'Follow a deal, a middleman request, or a booking from here. The Telegram and Rubika bot is @iranacant_bot. Support on both is @iranacant.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. ADMIN VIEW (SEPARATE SECURED PANEL WITH 3D GLASSMORPHISM) */}
      {activeTab === 'admin' && (
        <div className="relative z-10">
          {!isAdmin ? (
            /* ADMIN AUTH CHALLENGE FORM WITH PREMIUM GLASS CARD */
            <div className="mx-auto max-w-md bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-6 md:p-8 shadow-2xl text-right">
              <div className="text-center mb-6">
                <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500 mb-3 border border-amber-500/20">
                  <ShieldAlert className="h-5.5 w-5.5" />
                </div>
                <h4 className="text-sm font-black text-slate-800 dark:text-white">
                  {isFarsi ? 'ورود به پنل مدیریت کل' : 'Admin Security Access'}
                </h4>
                <p className="text-4xs text-slate-400 dark:text-slate-500 mt-1">
                  {isFarsi
                    ? 'جهت دسترسی به پایگاه داده، تغییر ضرایب قیمت‌گذاری و کارشناسی اکانت‌های ای فوتبال با رمز عبور مدیریت وارد شوید.'
                    : 'Manage database tables, update formulas, and appraise eFootball account screenshots.'}
                </p>
              </div>

              <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                {loginError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-3xs font-semibold">
                    {loginError}
                  </div>
                )}

                <div>
                  <label className="text-3xs font-bold text-slate-500 dark:text-slate-400 mb-1 block">
                    {isFarsi ? 'ایمیل ادمین:' : 'Admin Email Address:'}
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="jasadra749@gmail.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-3xs font-bold text-slate-500 dark:text-slate-400 mb-1 block">
                    {isFarsi ? 'رمز عبور مدیریت:' : 'Admin Security Password:'}
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl py-3 text-xs transition cursor-pointer shadow-lg"
                >
                  {isFarsi ? 'تایید اعتبار و ورود امن' : 'Decrypt Vault Session'}
                </button>
              </form>
            </div>
          ) : (
            /* SECURE WORKSPACE FOR ADMINISTRATOR (BEAUTIFULLY TILED) */
            <div className="space-y-8 text-right">
              {/* Top Admin Summary Banner (Glassmorphism with neon accents) */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/10 dark:border-slate-800/60 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 group">
                  <span className="text-4xs text-slate-400 dark:text-slate-400 block font-bold">
                    {isFarsi ? 'کل تیکت‌های ارزیابی:' : 'Valuation Tickets count:'}
                  </span>
                  <span className="text-lg font-black text-slate-800 dark:text-white mt-1 block font-mono group-hover:scale-105 transition-transform origin-right">
                    {tickets.length}
                  </span>
                </div>
                <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/10 dark:border-slate-800/60 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 group">
                  <span className="text-4xs text-slate-400 dark:text-slate-400 block font-bold">
                    {isFarsi ? 'ارزیابی‌های نهایی شده:' : 'Issued Certificates:'}
                  </span>
                  <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-1 block font-mono group-hover:scale-105 transition-transform origin-right">
                    {tickets.filter((t) => t.status === 'Reviewed').length}
                  </span>
                </div>
                <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/10 dark:border-slate-800/60 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 group">
                  <span className="text-4xs text-slate-400 dark:text-slate-400 block font-bold">
                    {isFarsi ? 'در انتظار کارشناسی دستی:' : 'Awaiting Screenshot reviews:'}
                  </span>
                  <span className="text-lg font-black text-amber-500 mt-1 block font-mono group-hover:scale-105 transition-transform origin-right">
                    {tickets.filter((t) => t.status === 'Pending_Review').length}
                  </span>
                </div>
                <div className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/10 dark:border-slate-800/60 rounded-2xl p-4 shadow-lg">
                  <span className="text-4xs text-slate-400 dark:text-slate-400 block font-bold">
                    {isFarsi ? 'درخواست‌های واسطه فعال:' : 'Active Escrows:'}
                  </span>
                  <span className="text-lg font-black text-indigo-500 mt-1 block font-mono">
                    {tickets.filter((t) => t.game === 'واسطه آنلاین').length}
                  </span>
                </div>
                <div className="col-span-2 lg:col-span-1 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl border border-white/10 dark:border-slate-800/60 rounded-2xl p-4 shadow-lg">
                  <span className="text-4xs text-slate-400 dark:text-slate-400 block font-bold">
                    {isFarsi ? 'وضعیت پایگاه داده:' : 'Database Engine State:'}
                  </span>
                  <span className="text-xs font-bold text-emerald-500 dark:text-emerald-400 mt-1.5 block flex items-center gap-1 justify-end">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                    <span>PostgreSQL / Connected</span>
                  </span>
                </div>
              </div>

              {/* SECOND LEVEL: TABS SPECIFICALLY FOR ACTIONS inside beautiful Glass panel */}
              <div className="flex bg-white/30 dark:bg-slate-900/30 border border-slate-200/45 dark:border-slate-800/40 p-1.5 rounded-2xl justify-center gap-1.5 max-w-7xl mx-auto shadow-inner flex-wrap">
                <button
                  onClick={() => {
                    setAdminSubTab('analytics');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'analytics'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'آمار و تحلیل' : 'Analytics'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('users');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'users'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'مدیریت کاربران و احراز هویت' : 'Users & KYC'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('managers');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'managers'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'مدیریت مدیران و نقش‌ها' : 'Managers & Roles'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('chat');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'chat'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'پشتیبانی زنده کاربران' : 'Live Chat support'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('games');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'games'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'کاتالوگ بازی‌ها' : 'Games Catalog'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('settings');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'settings'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'تنظیمات سایت' : 'Site Settings'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('efootball');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'efootball'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'کارشناسی اکانت‌ها' : 'Appraisals'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('tickets');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'tickets'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'واسطه‌ها' : 'Escrows'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('formulas');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'formulas'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'ضرایب محاسباتی' : 'Formula Config'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('database');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'database'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'پایگاه داده' : 'SQL Database'}</span>
                </button>
                <button
                  onClick={() => {
                    setAdminSubTab('logs');
                    setActiveChatTicket(null);
                    setReviewingTicket(null);
                  }}
                  className={`py-2 px-3 text-2xs font-bold rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1 ${
                    adminSubTab === 'logs'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <span> {isFarsi ? 'لاگ‌های سرور' : 'Logs'}</span>
                </button>
              </div>

              {/* Chat focus overlay inside workspace */}
              {activeChatTicket && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-6 shadow-xl relative"
                >
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                    <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-2">
                      <Layers className="h-4 w-4 text-indigo-400" />
                      <span>
                        #{activeChatTicket.id} - پاسخ به گفتگو ({activeChatTicket.userEmail})
                      </span>
                    </h4>
                    <button
                      onClick={() => setActiveChatTicket(null)}
                      className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg"
                    >
                      {isFarsi ? 'بستن گفتگو' : 'Close'}
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[200px] overflow-y-auto mb-4 p-2 bg-slate-50/50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                    {activeChatTicket.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3 rounded-2xl max-w-[80%] text-xs ${
                          m.sender === 'admin'
                            ? 'mr-auto bg-indigo-500 text-white'
                            : 'ml-auto bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <div className="flex justify-between text-4xs opacity-80 mb-1 font-mono">
                          <span>
                            {m.sender === 'admin' ? (isFarsi ? 'من (ادمین)' : 'Me') : isFarsi ? 'کاربر' : 'User'}
                          </span>
                          <span>{m.createdAt}</span>
                        </div>
                        <p className="font-medium leading-relaxed">{m.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={chatReply}
                      onChange={(e) => setChatReply(e.target.value)}
                      placeholder={isFarsi ? 'پاسخ کارشناسی خود را بنویسید...' : 'Type admin message here...'}
                      className="flex-1 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                      onKeyDown={(e) => e.key === 'Enter' && sendAdminChatReply(activeChatTicket.id)}
                    />
                    <button
                      onClick={() => sendAdminChatReply(activeChatTicket.id)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 text-xs rounded-xl transition cursor-pointer"
                    >
                      {isFarsi ? 'ارسال پاسخ کارشناس' : 'Reply'}
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Reviewing Focus overlay panel for screenshot manual valuations */}
              {reviewingTicket && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-900 text-white rounded-3xl p-6 shadow-2xl border border-indigo-500/30"
                >
                  <h4 className="text-xs font-black text-indigo-300 mb-4 flex justify-between items-center border-b border-slate-800 pb-3">
                    <span> بررسی و ارزیابی دستی اسکرین‌شات و داده‌های اکانت (کد تیکت: #{reviewingTicket.id})</span>
                    <button
                      onClick={() => setReviewingTicket(null)}
                      className="text-slate-400 hover:text-white text-xs bg-slate-800 px-2 py-0.5 rounded-lg"
                    >
                      {isFarsi ? 'انصراف' : 'Cancel'}
                    </button>
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {/* Left screenshot preview */}
                    <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 p-3 text-center">
                      <p className="text-4xs text-slate-400 mb-2 text-right">
                        {isFarsi
                          ? 'تصویر ترکیب بارگذاری شده کاربر (جهت بزرگنمایی کلیک کنید):'
                          : 'User uploaded squad screenshot (click to zoom):'}
                      </p>
                      <img
                        src={
                          reviewingTicket.screenshotUrl ||
                          'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop'
                        }
                        alt="Squad"
                        className="w-full h-auto max-h-[240px] object-cover rounded-xl shadow-md transition hover:scale-[1.02] duration-350 cursor-pointer border border-white/5"
                        onClick={() =>
                          setZoomedImage(
                            reviewingTicket.screenshotUrl ||
                              'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop',
                          )
                        }
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Right form controls */}
                    <div className="space-y-4 text-right">
                      <div className="p-3.5 bg-slate-800/40 rounded-xl border border-slate-700/30 text-3xs text-slate-300 space-y-2">
                        <p className="font-bold text-white border-b border-slate-700 pb-1">
                          {isFarsi
                            ? `مشخصات اکانت (${reviewingTicket.game}):`
                            : `Account Specifications (${reviewingTicket.game}):`}
                        </p>
                        {reviewingTicket.game === 'eFootball' && reviewingTicket.details && (
                          <>
                            <p>
                              {isFarsi ? 'قدرت تیم:' : 'Strength:'}{' '}
                              <span className="font-bold text-indigo-400">
                                {reviewingTicket.details.teamStrength || 'N/A'}
                              </span>
                            </p>
                            <p>
                              {isFarsi ? 'تعداد کارت Epic:' : 'Epic Cards:'}{' '}
                              <span className="font-bold text-indigo-400">
                                {reviewingTicket.details.epicPlayers || '0'}
                              </span>
                            </p>
                            <p>
                              {isFarsi ? 'تعداد کارت Legend:' : 'Legend Cards:'}{' '}
                              <span className="font-bold text-indigo-400">
                                {reviewingTicket.details.legendPlayers || '0'}
                              </span>
                            </p>
                            <p>
                              {isFarsi ? 'امتیاز GP / سکه:' : 'GP / Coins:'}{' '}
                              <span className="font-bold font-mono text-indigo-400">
                                {reviewingTicket.details.gpPoints || '0'} / {reviewingTicket.details.coins || '0'}
                              </span>
                            </p>
                          </>
                        )}
                        {reviewingTicket.game !== 'eFootball' && reviewingTicket.details && (
                          <div className="space-y-1">
                            {Object.entries(reviewingTicket.details).map(([key, val]: any) => (
                              <p key={key}>
                                {key}: <span className="font-bold text-indigo-400 font-mono">{String(val)}</span>
                              </p>
                            ))}
                          </div>
                        )}
                        <div className="pt-1.5 border-t border-slate-700 mt-1">
                          <span className="text-4xs text-slate-400 block mb-0.5">
                            {isFarsi ? 'پیام همراه کاربر:' : 'Accompanying user notes:'}
                          </span>
                          <p className="italic text-white">"{reviewingTicket.messages[0]?.text || 'بدون پیام'}"</p>
                        </div>
                      </div>

                      <div>
                        <label className="text-3xs font-bold text-slate-400 block mb-1.5">
                          {isFarsi ? 'قیمت کارشناسی شده (دلار):' : 'Evaluated Price (USD):'}
                        </label>
                        <input
                          type="number"
                          value={manualPriceUsd}
                          onChange={(e) => setManualPriceUsd(Math.max(1, parseInt(e.target.value) || 0))}
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                        />
                        <p className="text-4xs text-emerald-400 mt-1 font-mono">
                          {isFarsi
                            ? `معادل تومان: ${formatCurrency(manualPriceUsd)}`
                            : `Equals: ${formatCurrency(manualPriceUsd)}`}
                        </p>
                      </div>

                      <div>
                        <label className="text-3xs font-bold text-slate-400 block mb-1">
                          {isFarsi ? 'توضیحات کارشناسی شما برای کاربر:' : 'Specialist comments (Farsi):'}
                        </label>
                        <textarea
                          rows={2}
                          value={manualComment}
                          onChange={(e) => setManualComment(e.target.value)}
                          placeholder="توضیحات و دلایل نوسان قیمت برای کاربر ارسال می‌شود..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                        />
                      </div>

                      <button
                        onClick={() => submitManualValuation(reviewingTicket.id)}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition duration-200 flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="h-4.5 w-4.5" />
                        <span>
                          {isFarsi ? 'ثبت ارزیابی و صدور مهر گواهی دیجیتال' : 'Issue Certified Valuation Certificate'}
                        </span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 0 CONTENT: GLOBAL ANALYTICS & ESCROW MANAGER */}
              {adminSubTab === 'analytics' && (
                <div className="space-y-8 text-right">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
                      <div className="absolute top-0 right-0 h-1 bg-indigo-500 w-12" />
                      <span className="text-3xs text-slate-400 block mb-1">
                        {isFarsi ? 'مجموع گردش مالی پلتفرم:' : 'Total Platform Volume:'}
                      </span>
                      <span className="text-lg font-black text-slate-800 dark:text-white block font-mono">
                        ۵,۴۲۰,۰۰۰,۰۰۰ تومان
                      </span>
                      <p className="text-4xs text-emerald-500 mt-1 flex items-center gap-1">
                        <span>↑ ۱۲.۴%</span>
                        <span className="text-slate-400">
                          {isFarsi ? 'رشد نسبت به ماه گذشته' : 'growth vs last month'}
                        </span>
                      </p>
                    </div>

                    <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
                      <div className="absolute top-0 right-0 h-1 bg-purple-500 w-12" />
                      <span className="text-3xs text-slate-400 block mb-1">
                        {isFarsi ? 'تعداد کل معاملات فعال واسط:' : 'Active Escrows Count:'}
                      </span>
                      <span className="text-lg font-black text-purple-600 dark:text-purple-400 block font-mono">
                        {deals.length} معامله فعال
                      </span>
                      <p className="text-4xs text-purple-500 mt-1">
                        {isFarsi ? 'در حال پایش و انتقال امن' : 'In active secure transit'}
                      </p>
                    </div>

                    <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
                      <div className="absolute top-0 right-0 h-1 bg-emerald-500 w-12" />
                      <span className="text-3xs text-slate-400 block mb-1">
                        {isFarsi ? 'کاربران فعال آنلاین:' : 'Online Users:'}
                      </span>
                      <span className="text-lg font-black text-emerald-600 dark:text-emerald-400 block font-mono flex items-center gap-1 justify-end">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                        <span>۲۴۷ کاربر</span>
                      </span>
                      <p className="text-4xs text-slate-400 mt-1">
                        {isFarsi ? 'آی‌پی‌های یکتا در ۶۰ دقیقه اخیر' : 'Unique IPs in last 60 minutes'}
                      </p>
                    </div>

                    <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
                      <div className="absolute top-0 right-0 h-1 bg-amber-500 w-12" />
                      <span className="text-3xs text-slate-400 block mb-1">
                        {isFarsi ? 'ضریب امنیت و رضایت کل:' : 'Trust Score Rate:'}
                      </span>
                      <span className="text-lg font-black text-amber-500 block font-mono">۹۹.۸%</span>
                      <p className="text-4xs text-slate-400 mt-1">
                        {isFarsi ? 'بدون هرگونه گزارش تخلف واسط' : 'Zero reported trade conflicts'}
                      </p>
                    </div>
                  </div>

                  {/* Custom Premium Interactive SVG Chart Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* SVG Income & Volume Chart */}
                    <div className="lg:col-span-2 bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-lg space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/60 pb-3">
                        <div className="text-right">
                          <h4 className="text-2xs font-black text-slate-800 dark:text-white">
                            {isFarsi ? 'نمودار تراکنش‌ها و درآمدهای کل واسطه‌گری' : 'Trade Volume & Revenue Chart'}
                          </h4>
                          <span className="text-4xs text-slate-400">
                            {isFarsi ? 'روند ۷ روز گذشته سیستم' : 'Active trend over last 7 days'}
                          </span>
                        </div>
                        <span className="text-4xs bg-indigo-500/10 text-indigo-500 font-mono font-bold px-2.5 py-1 rounded-full">
                          LIVE FEED
                        </span>
                      </div>

                      {/* Interactive Custom SVG Area Chart */}
                      <div className="relative w-full h-56 pt-2">
                        <svg
                          className="w-full h-full overflow-visible"
                          viewBox="0 0 600 200"
                          preserveAspectRatio="none"
                        >
                          <defs>
                            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.45" />
                              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>

                          {/* Grid Lines */}
                          <line
                            x1="0"
                            y1="40"
                            x2="600"
                            y2="40"
                            stroke="currentColor"
                            strokeOpacity="0.05"
                            strokeDasharray="3"
                          />
                          <line
                            x1="0"
                            y1="80"
                            x2="600"
                            y2="80"
                            stroke="currentColor"
                            strokeOpacity="0.05"
                            strokeDasharray="3"
                          />
                          <line
                            x1="0"
                            y1="120"
                            x2="600"
                            y2="120"
                            stroke="currentColor"
                            strokeOpacity="0.05"
                            strokeDasharray="3"
                          />
                          <line
                            x1="0"
                            y1="160"
                            x2="600"
                            y2="160"
                            stroke="currentColor"
                            strokeOpacity="0.05"
                            strokeDasharray="3"
                          />

                          {/* Area path */}
                          <path
                            d="M 0 200 L 0 140 Q 100 110 200 130 T 400 60 T 600 30 L 600 200 Z"
                            fill="url(#chartGrad)"
                          />

                          {/* Line path */}
                          <path
                            d="M 0 140 Q 100 110 200 130 T 400 60 T 600 30"
                            fill="none"
                            stroke="#6366f1"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />

                          {/* Decorative interactive circles */}
                          <circle cx="200" cy="130" r="5" fill="#a855f7" className="animate-pulse" />
                          <circle cx="400" cy="60" r="5" fill="#a855f7" className="animate-pulse" />
                          <circle cx="600" cy="30" r="5" fill="#a855f7" className="animate-pulse" />
                        </svg>

                        {/* Chart X axis labels */}
                        <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-3 px-1" dir="ltr">
                          <span>07-09</span>
                          <span>07-10</span>
                          <span>07-11</span>
                          <span>07-12</span>
                          <span>07-13</span>
                          <span>07-14</span>
                          <span>Today (07-15)</span>
                        </div>
                      </div>
                    </div>

                    {/* Global Broad Broadcast Form */}
                    <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-lg space-y-4">
                      <div className="border-b border-slate-150 dark:border-slate-850 pb-2">
                        <h4 className="text-2xs font-black text-slate-800 dark:text-white flex items-center gap-1.5 justify-end">
                          <Mail className="h-4 w-4 text-purple-400" />
                          <span>{isFarsi ? 'ارسال اعلان همگانی سراسری' : 'Global System Broadcast'}</span>
                        </h4>
                        <span className="text-[10px] text-slate-400">
                          {isFarsi
                            ? 'پیام به نوتیفیکیشن سنتر تمامی کاربران فرستاده می‌شود'
                            : 'Pushes a real-time banner to all registered users'}
                        </span>
                      </div>

                      <form onSubmit={handlePublishBroadcast} className="space-y-4 text-right">
                        <div>
                          <label className="text-4xs font-bold text-slate-400 block mb-1">
                            {isFarsi ? 'نوع هشدار اعلان:' : 'Broadcast Alert Level:'}
                          </label>
                          <select
                            value={broadcastType}
                            onChange={(e: any) => setBroadcastType(e.target.value)}
                            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2 text-3xs focus:outline-none"
                          >
                            <option value="info"> {isFarsi ? 'اطلاع‌رسانی عمومی (Info)' : 'Info Banner'}</option>
                            <option value="success">
                              {' '}
                              {isFarsi ? 'موفقیت‌آمیز و آفر ویژه (Success)' : 'Success Promo'}
                            </option>
                            <option value="warn">
                              {' '}
                              {isFarsi ? 'هشدار امنیتی سیستم (Warning)' : 'Security Warning'}
                            </option>
                          </select>
                        </div>

                        <div>
                          <label className="text-4xs font-bold text-slate-400 block mb-1">
                            {isFarsi ? 'متن اعلان به فارسی:' : 'Farsi Broadcast Message:'}
                          </label>
                          <textarea
                            rows={3}
                            required
                            value={broadcastText}
                            onChange={(e) => setBroadcastText(e.target.value)}
                            placeholder={
                              isFarsi
                                ? 'مثال: هم‌اکنون به دلیل جشنواره بهاره، کارمزد واسطه‌گری ایران اکانت به صفر درصد کاهش یافت!'
                                : 'Write promo message...'
                            }
                            className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-2xs focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-xl py-2.5 text-xs font-black transition cursor-pointer shadow-lg shadow-purple-600/15"
                        >
                          {isFarsi ? 'انتشار سراسری فوری' : 'Push Global Broadcast'}
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Active Escrow Timeline advancement Manager */}
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-lg space-y-6">
                    <div className="border-b border-slate-100 dark:border-slate-800/60 pb-3">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                        <TrendingUp className="h-5 w-5 text-indigo-500" />
                        <span>
                          {isFarsi
                            ? 'پایش لحظه‌ای معاملات و مدیریت تایم‌لاین انتقال'
                            : 'Live Escrows Timeline advancement Panel'}
                        </span>
                      </h4>
                      <p className="text-4xs text-slate-400">
                        {isFarsi
                          ? 'به عنوان ادمین واسط، می‌توانید پس از احراز اقدامات هر مرحله، وضعیت تراکنش خریدار و فروشنده را به فاز بعدی انتقال دهید.'
                          : 'Review and advance transaction milestones (Timeline Advance) for active deals.'}
                      </p>
                    </div>

                    {deals.length === 0 ? (
                      <div className="text-center py-8 text-slate-500 text-3xs">
                        {isFarsi ? 'تراکنش واسطه فعالی یافت نشد' : 'No live deals inside database.'}
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {deals.map((deal) => {
                          return (
                            <div
                              key={deal.id}
                              className="p-5 border border-slate-200/60 dark:border-slate-850 bg-slate-50/40 dark:bg-slate-950/20 rounded-2xl space-y-4"
                            >
                              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2 flex-wrap gap-2 text-right">
                                <div>
                                  <span className="bg-indigo-600 text-white font-mono text-[9px] px-2 py-0.5 rounded-md font-bold ml-2">
                                    {deal.id}
                                  </span>
                                  <span className="text-2xs font-black text-slate-800 dark:text-white">
                                    {deal.accountTitle || deal.title}
                                  </span>
                                </div>
                                <div className="text-left">
                                  <span className="text-2xs font-bold text-purple-400 block">
                                    {deal.price.toLocaleString()} تومان
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    خریدار: {deal.buyerEmail} | فروشنده: {deal.sellerEmail}
                                  </span>
                                </div>
                              </div>

                              {/* Timeline advanced controls */}
                              <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <label className="text-4xs font-bold text-slate-400 block mb-1">
                                      {isFarsi
                                        ? 'توضیح فارسی گام تایم‌لاین (اختیاری):'
                                        : 'Custom Step Description (Farsi):'}
                                    </label>
                                    <input
                                      type="text"
                                      placeholder={
                                        isFarsi
                                          ? 'مثال: خریدار وجه را به حساب امن ایران اکانت واریز نمود.'
                                          : 'Type progress detail...'
                                      }
                                      value={adminTimelineTitleFa}
                                      onChange={(e) => setAdminTimelineTitleFa(e.target.value)}
                                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-3xs focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-4xs font-bold text-slate-400 block mb-1">
                                      {isFarsi
                                        ? 'توضیح انگلیسی گام تایم‌لاین (اختیاری):'
                                        : 'Custom Step Description (English):'}
                                    </label>
                                    <input
                                      type="text"
                                      placeholder="Example: Buyer transferred the amount to clean escrow vault."
                                      value={adminTimelineTitleEn}
                                      onChange={(e) => setAdminTimelineTitleEn(e.target.value)}
                                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-3xs focus:outline-none text-left"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-2 justify-end flex-wrap">
                                  {[
                                    { st: 'Pending', label: isFarsi ? '۱. ثبت معامله' : 'Pending' },
                                    { st: 'Under_Review', label: isFarsi ? '۲. بررسی مدارک' : 'Under Review' },
                                    { st: 'Paid', label: isFarsi ? '۳. تایید پرداخت خریدار' : 'Paid' },
                                    { st: 'Delivered', label: isFarsi ? '۴. تحویل اکانت توسط فروشنده' : 'Delivered' },
                                    { st: 'Completed', label: isFarsi ? '۵. تسویه با فروشنده و تکمیل' : 'Completed' },
                                  ].map((step) => {
                                    const isCurrent = deal.status === step.st;
                                    return (
                                      <button
                                        key={step.st}
                                        onClick={() => handleAdminUpdateDealStatus(deal.id, step.st)}
                                        className={`px-3 py-2 text-4xs font-black rounded-lg transition-all cursor-pointer ${
                                          isCurrent
                                            ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20 scale-105'
                                            : 'bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-800 hover:text-slate-800 dark:hover:text-slate-200'
                                        }`}
                                      >
                                        {step.label} {isCurrent && '●'}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 1 CONTENT: MANUAL GAME APPRAISAL BOARD */}
              {adminSubTab === 'efootball' && (
                <div className="space-y-6">
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-xl">
                    <div className="flex justify-between items-center border-b border-slate-200/40 dark:border-slate-800 pb-3 mb-6">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-2">
                        <span>
                          {' '}
                          {isFarsi
                            ? 'بخش کارشناسی اکانت ای فوتبال و سایر بازی‌های آپلود شده'
                            : 'eFootball Account & Squad Screenshot Appraisals'}
                        </span>
                        <span className="text-4xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-bold font-mono">
                          Connected to Valuation Engine
                        </span>
                      </h4>
                      <p className="text-4xs text-slate-400">
                        {isFarsi
                          ? 'تصویر و متغیرهای ارسالی اکانت‌ها'
                          : 'Review user uploaded game assets, proof screenshots and details'}
                      </p>
                    </div>

                    {efootballTickets.length === 0 ? (
                      <p className="text-center py-10 text-3xs text-slate-400 dark:text-slate-500">
                        {isFarsi
                          ? 'هیچ درخواست کارشناسی بازی ثبت نشده است'
                          : 'No manual game appraisal requests in database.'}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {efootballTickets.map((t) => (
                          <div
                            key={t.id}
                            className="bg-white/30 dark:bg-slate-950/40 backdrop-blur-sm border border-slate-200/55 dark:border-slate-850 p-5 rounded-2xl shadow-sm flex flex-col justify-between transition hover:-translate-y-1 hover:shadow-md duration-300"
                          >
                            <div className="space-y-4">
                              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-850 pb-2">
                                <span className="text-2xs font-black text-slate-800 dark:text-slate-200">
                                  #{t.id} - {t.game} - {t.userEmail}
                                </span>
                                <span
                                  className={`text-4xs px-2.5 py-1 rounded-full font-bold ${
                                    t.status === 'Pending_Review'
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-300 animate-pulse'
                                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300'
                                  }`}
                                >
                                  {t.status === 'Pending_Review'
                                    ? isFarsi
                                      ? 'در انتظار بررسی ادمین'
                                      : 'Pending review'
                                    : isFarsi
                                      ? 'کارشناسی شده'
                                      : 'Reviewed'}
                                </span>
                              </div>

                              {/* Dynamic details parameters grid based on game */}
                              <div className="grid grid-cols-3 gap-2 bg-slate-50/50 dark:bg-slate-900/30 p-2.5 rounded-xl text-4xs text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800/50 text-right">
                                {t.game === 'eFootball' ? (
                                  <>
                                    <div>
                                      {isFarsi ? 'قدرت تیم:' : 'Strength:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        {t.details?.teamStrength || 'N/A'}
                                      </span>
                                    </div>
                                    <div>
                                      {isFarsi ? 'کارت اپیک:' : 'Epics:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        {t.details?.epicPlayers || '0'}
                                      </span>
                                    </div>
                                    <div>
                                      {isFarsi ? 'کارت لجند:' : 'Legends:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        {t.details?.legendPlayers || '0'}
                                      </span>
                                    </div>
                                    <div className="col-span-3 pt-1 border-t border-slate-200/30 mt-1 flex justify-between font-mono">
                                      <span>
                                        {isFarsi ? 'امتیاز GP:' : 'GP:'} {t.details?.gpPoints || '0'}
                                      </span>
                                      <span>
                                        {isFarsi ? 'تعداد سکه:' : 'Coins:'} {t.details?.coins || '0'}
                                      </span>
                                    </div>
                                  </>
                                ) : t.game === 'Call of Duty: Mobile' || t.game === 'Call of Duty' ? (
                                  <>
                                    <div>
                                      {isFarsi ? 'سطح اکانت:' : 'Level:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        {t.details?.level || '0'}
                                      </span>
                                    </div>
                                    <div>
                                      {isFarsi ? 'کد میتیک:' : 'Mythic:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        {t.details?.mythicSkins || '0'}
                                      </span>
                                    </div>
                                    <div>
                                      {isFarsi ? 'لجندری:' : 'Legendary:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        {t.details?.legendarySkins || '0'}
                                      </span>
                                    </div>
                                    <div className="col-span-3 pt-1 border-t border-slate-200/30 mt-1 flex justify-between font-mono">
                                      <span>
                                        {isFarsi ? 'اپیک:' : 'Epic:'} {t.details?.epicSkins || '0'}
                                      </span>
                                      <span>
                                        {isFarsi ? 'بتل‌پس:' : 'BP count:'} {t.details?.battlePassCount || '0'}
                                      </span>
                                      <span>
                                        {isFarsi ? 'دمشق:' : 'Damascus:'}{' '}
                                        {t.details?.hasDamascus
                                          ? isFarsi
                                            ? 'دارد'
                                            : 'ندارد'
                                          : isFarsi
                                            ? 'دارد'
                                            : 'ندارد'}
                                      </span>
                                    </div>
                                  </>
                                ) : t.game === 'Clash of Clans' || t.game === 'Clash of Clans (CoC)' ? (
                                  <>
                                    <div>
                                      {isFarsi ? 'تاون هال:' : 'Town Hall:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        TH {t.details?.townHallLevel || '0'}
                                      </span>
                                    </div>
                                    <div>
                                      {isFarsi ? 'کینگ / کویین:' : 'K / Q:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        {t.details?.barbarianKingLevel || '0'} / {t.details?.archerQueenLevel || '0'}
                                      </span>
                                    </div>
                                    <div>
                                      {isFarsi ? 'واردن / چمپیون:' : 'W / C:'}{' '}
                                      <span className="font-bold text-slate-700 dark:text-slate-200 font-mono">
                                        {t.details?.grandWardenLevel || '0'} / {t.details?.royalChampionLevel || '0'}
                                      </span>
                                    </div>
                                    <div className="col-span-3 pt-1 border-t border-slate-200/30 mt-1 flex justify-between font-mono">
                                      <span>
                                        {isFarsi ? 'دیوارها مکس:' : 'Walls Max:'} {t.details?.wallLevelMaxed || '0'}%
                                      </span>
                                      <span>
                                        {isFarsi ? 'تالار سازنده:' : 'BH:'} BH {t.details?.builderHallLevel || '0'}
                                      </span>
                                    </div>
                                  </>
                                ) : (
                                  <div className="col-span-3 space-y-1">
                                    {Object.entries(t.details || {})
                                      .filter(
                                        ([k]) =>
                                          !['screenshotUrlCount', 'hasVideoUploaded', 'platform', 'rank'].includes(k),
                                      )
                                      .map(([k, v]) => (
                                        <div
                                          key={k}
                                          className="flex justify-between text-5xs border-b border-slate-100/50 dark:border-slate-800/50 pb-0.5"
                                        >
                                          <span className="text-slate-400 font-bold">{k}:</span>
                                          <span className="font-bold text-slate-700 dark:text-slate-200">
                                            {String(v)}
                                          </span>
                                        </div>
                                      ))}
                                  </div>
                                )}
                              </div>

                              {/* screenshot thumbnail with zoom action */}
                              <div className="relative rounded-xl overflow-hidden border border-slate-100 dark:border-slate-850 h-[120px] bg-slate-950 group cursor-zoom-in">
                                <img
                                  src={
                                    t.screenshotUrl ||
                                    'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop'
                                  }
                                  alt="Screenshot"
                                  className="w-full h-full object-cover transition hover:scale-105 duration-300"
                                  onClick={() =>
                                    setZoomedImage(
                                      t.screenshotUrl ||
                                        'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop',
                                    )
                                  }
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute top-2 right-2 bg-black/50 px-2 py-0.5 rounded-full text-5xs text-white">
                                  {isFarsi ? 'اسکرین‌شات ترکیب (کلیک برای زوم)' : 'Squad Image (click to zoom)'}
                                </div>
                              </div>

                              {/* User accompanying message */}
                              <div className="p-2.5 bg-indigo-500/5 rounded-xl text-4xs leading-relaxed text-indigo-900 dark:text-indigo-300 border border-indigo-500/10">
                                <span className="font-bold block text-slate-400 mb-0.5">
                                  {isFarsi ? ' مشخصات متنی و پیام کاربر:' : 'User comments:'}
                                </span>
                                <p className="italic">
                                  "{t.messages[0]?.text || (isFarsi ? 'بدون توضیح اضافی کاربر' : 'No comments added')}"
                                </p>
                              </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 dark:border-slate-850 mt-4 flex justify-between items-center">
                              {t.status === 'Reviewed' && (
                                <div className="text-right">
                                  <span className="text-5xs text-slate-400 block">
                                    {isFarsi ? 'قیمت ثبت شده ادمین:' : 'Evaluated Price:'}
                                  </span>
                                  <span className="text-2xs font-black text-emerald-600 dark:text-emerald-400 font-mono">
                                    {formatCurrency(t.assessedValueUsd || 0)}
                                  </span>
                                </div>
                              )}

                              <div className="flex gap-2 mr-auto">
                                <button
                                  onClick={() => {
                                    setReviewingTicket(t);
                                    setManualPriceUsd(t.assessedValueUsd || 150);
                                    setManualComment(t.adminComment || '');
                                  }}
                                  className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-3xs px-4 py-2 rounded-xl transition cursor-pointer flex items-center gap-1 shadow"
                                >
                                  <Edit className="h-3 w-3" />
                                  <span>
                                    {t.status === 'Pending_Review'
                                      ? isFarsi
                                        ? 'شروع کارشناسی و تعیین قیمت'
                                        : 'Evaluate'
                                      : isFarsi
                                        ? 'ویرایش قیمت'
                                        : 'Edit Valuation'}
                                  </span>
                                </button>
                                <button
                                  onClick={() => setActiveChatTicket(t)}
                                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold text-3xs px-3 py-2 rounded-xl transition"
                                >
                                  {isFarsi ? 'پاسخ و گفتگو' : 'Chat'}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2 CONTENT: SUPPORT MESSAGES & ESCROW INQUIRIES */}
              {adminSubTab === 'tickets' && (
                <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-lg">
                  <h4 className="text-xs font-black text-slate-800 dark:text-white mb-4 pb-2 border-b border-slate-200/40 dark:border-slate-800">
                    {isFarsi
                      ? 'درخواست‌های واسطه آنلاین، هماهنگی‌ها و نوبت‌های چت‌بات'
                      : 'Active Escrows & Trade Appointment Tickets'}
                  </h4>

                  {supportTickets.length === 0 ? (
                    <p className="text-center py-6 text-3xs text-slate-400">
                      {isFarsi
                        ? 'هیچ تیکتی در دسته عمومی یا واسطه‌گری ثبت نشده است'
                        : 'No escrow or support tickets logged.'}
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-850">
                      {supportTickets.map((t) => (
                        <div
                          key={t.id}
                          className="py-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black text-slate-800 dark:text-white">
                                #{t.id} - {t.game}
                              </span>
                              <span
                                className={`text-4xs px-2 py-0.5 rounded-full font-bold ${
                                  t.status === 'Pending_Review'
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-300 animate-pulse'
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300'
                                }`}
                              >
                                {t.status === 'Pending_Review'
                                  ? isFarsi
                                    ? 'در انتظار بررسی'
                                    : 'Awaiting review'
                                  : isFarsi
                                    ? 'پاسخ داده شده'
                                    : 'Reviewed'}
                              </span>
                            </div>
                            <p className="text-3xs text-slate-400 mt-1 font-mono">
                              {isFarsi
                                ? `کاربر: ${t.userEmail} | تاریخ: ${t.createdAt}`
                                : `User: ${t.userEmail} | Date: ${t.createdAt}`}
                            </p>
                            {t.game === 'واسطه آنلاین' && t.details && (
                              <div className="mt-2 text-4xs bg-indigo-500/5 p-2 rounded-xl border border-indigo-500/10 text-indigo-950 dark:text-indigo-300 space-y-1 text-right">
                                <p>
                                  {' '}
                                  {isFarsi ? 'شماره تماس کاربر:' : 'Phone:'}{' '}
                                  <span className="font-bold font-mono">{t.details.phoneNumber}</span>
                                </p>
                                <p>
                                  {' '}
                                  {isFarsi ? 'پلتفرم هماهنگی:' : 'Platform:'}{' '}
                                  <span className="font-bold text-slate-900 dark:text-slate-100">
                                    {t.details.platform}
                                  </span>{' '}
                                  (آیدی:{' '}
                                  <span className="font-bold font-mono text-indigo-500">@{t.details.platformId}</span>)
                                </p>
                                <p>
                                  {' '}
                                  {isFarsi ? 'مبلغ نهایی معامله:' : 'Amount:'}{' '}
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                    {t.details.dealAmount || (isFarsi ? 'نامشخص' : 'N/A')}
                                  </span>
                                </p>
                                <p className="text-slate-400 pt-1 border-t border-slate-200/20">
                                  {isFarsi ? 'ربات تلگرام و روبیکا:' : 'Telegram and Rubika bot:'} @iranacant_bot ·{' '}
                                  {isFarsi ? 'پشتیبانی هر دو:' : 'Support on both:'} @iranacant
                                </p>
                              </div>
                            )}
                            {t.game === 'نوبت معامله (چت‌بات)' && t.details && (
                              <div className="mt-2 text-4xs bg-emerald-500/5 p-2 rounded-xl border border-emerald-500/10 text-emerald-950 dark:text-emerald-300 space-y-1 text-right">
                                <p>
                                  {' '}
                                  {isFarsi ? 'بازی معامله:' : 'Game:'}{' '}
                                  <span className="font-bold">{t.details.targetGame}</span>
                                </p>
                                <p>
                                  {' '}
                                  {isFarsi ? 'شماره تماس:' : 'Phone:'}{' '}
                                  <span className="font-bold font-mono">{t.details.phoneNumber}</span>
                                </p>
                                <p>
                                  {' '}
                                  {isFarsi ? 'پلتفرم انتخابی:' : 'Platform:'}{' '}
                                  <span className="font-bold">{t.details.platform}</span> (آیدی:{' '}
                                  <span className="font-bold font-mono text-indigo-500">@{t.details.platformId}</span>)
                                </p>
                                <p>
                                  ⏰ {isFarsi ? 'زمان پیشنهادی:' : 'Proposed Slot:'}{' '}
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                    {t.details.preferredTime}
                                  </span>
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex gap-2 self-end sm:self-auto">
                            {t.status === 'Pending_Review' && (
                              <button
                                onClick={() => {
                                  setReviewingTicket(t);
                                  setManualPriceUsd(t.assessedValueUsd || 100);
                                }}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-3xs px-3.5 py-2 rounded-xl transition cursor-pointer flex items-center gap-1"
                              >
                                <Edit className="h-3 w-3" />
                                <span>{isFarsi ? 'تایید و صدور گواهی واسط' : 'Authorize Escrow'}</span>
                              </button>
                            )}
                            <button
                              onClick={() => setActiveChatTicket(t)}
                              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-100 font-bold text-3xs px-3.5 py-2 rounded-xl transition"
                            >
                              {isFarsi ? 'گفتگو و پاسخ' : 'Open chat'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3 CONTENT: FORMULA SETTINGS */}
              {adminSubTab === 'formulas' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                  {/* formula description info */}
                  <div className="md:col-span-4 bg-indigo-500/5 backdrop-blur-sm border border-indigo-500/20 p-6 rounded-3xl">
                    <h5 className="text-xs font-black text-indigo-950 dark:text-indigo-300 mb-3 flex items-center gap-1.5">
                      <Settings className="h-4.5 w-4.5 text-indigo-600" />
                      <span>{isFarsi ? 'نحوه اعمال ضریب‌های محاسباتی' : 'Algorithm Multiplier Logic'}</span>
                    </h5>
                    <p className="text-3xs text-indigo-800/90 dark:text-indigo-300/80 leading-relaxed text-right">
                      {isFarsi
                        ? 'این ضرایب به صورت آنی در کلاینت کاربران برای تخمین‌های Clash of Clans و Call of Duty: Mobile اعمال می‌شوند. تغییر این ارقام مستقیما روی خروجی ماشین حساب تاثیرگذار خواهد بود.'
                        : 'Adjusting these variables directly alters live output of CoD and CoC calculators.'}
                    </p>
                  </div>

                  {/* formula editor */}
                  <div className="md:col-span-8 bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-lg">
                    <h4 className="text-xs font-black text-slate-800 dark:text-white mb-4 pb-2 border-b border-slate-200/40 dark:border-slate-800 flex items-center gap-1.5">
                      <Settings className="h-4.5 w-4.5 text-indigo-500" />
                      <span>{isFarsi ? 'ویرایشگر ضرایب محاسباتی' : 'Pricing Formula Coefficients'}</span>
                    </h4>

                    <form
                      onSubmit={saveFormulas}
                      className="space-y-6 text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      <div className="space-y-3">
                        <span className="text-4xs font-bold text-indigo-500 block border-b border-slate-100 dark:border-slate-800 pb-1">
                          {' '}
                          Call of Duty: Mobile Coefficients:
                        </span>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-4xs font-bold text-slate-400 block mb-1">Level mult:</label>
                            <input
                              type="number"
                              step="0.05"
                              value={editedFormulas.codLevelMultiplier}
                              onChange={(e) =>
                                setEditedFormulas({
                                  ...editedFormulas,
                                  codLevelMultiplier: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-4xs font-bold text-slate-400 block mb-1">Mythic mult:</label>
                            <input
                              type="number"
                              step="0.5"
                              value={editedFormulas.codMythicMultiplier}
                              onChange={(e) =>
                                setEditedFormulas({
                                  ...editedFormulas,
                                  codMythicMultiplier: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-4xs font-bold text-slate-400 block mb-1">Legend mult:</label>
                            <input
                              type="number"
                              step="0.5"
                              value={editedFormulas.codLegendaryMultiplier}
                              onChange={(e) =>
                                setEditedFormulas({
                                  ...editedFormulas,
                                  codLegendaryMultiplier: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-4xs font-bold text-slate-400 block mb-1">Damascus Flat ($):</label>
                            <input
                              type="number"
                              value={editedFormulas.codDamascusBonus}
                              onChange={(e) =>
                                setEditedFormulas({
                                  ...editedFormulas,
                                  codDamascusBonus: parseInt(e.target.value) || 0,
                                })
                              }
                              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3 pt-4">
                        <span className="text-4xs font-bold text-indigo-500 block border-b border-slate-100 dark:border-slate-800 pb-1">
                          {' '}
                          Clash of Clans Base Costs ($):
                        </span>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-4xs font-bold text-slate-400 block mb-1">TH14 base price:</label>
                            <input
                              type="number"
                              value={editedFormulas.cocThBasePrice_14}
                              onChange={(e) =>
                                setEditedFormulas({
                                  ...editedFormulas,
                                  cocThBasePrice_14: parseInt(e.target.value) || 0,
                                })
                              }
                              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-4xs font-bold text-slate-400 block mb-1">TH15 base price:</label>
                            <input
                              type="number"
                              value={editedFormulas.cocThBasePrice_15}
                              onChange={(e) =>
                                setEditedFormulas({
                                  ...editedFormulas,
                                  cocThBasePrice_15: parseInt(e.target.value) || 0,
                                })
                              }
                              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-4xs font-bold text-slate-400 block mb-1">TH16 base price:</label>
                            <input
                              type="number"
                              value={editedFormulas.cocThBasePrice_16}
                              onChange={(e) =>
                                setEditedFormulas({
                                  ...editedFormulas,
                                  cocThBasePrice_16: parseInt(e.target.value) || 0,
                                })
                              }
                              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none font-mono"
                            />
                          </div>
                          <div>
                            <label className="text-4xs font-bold text-slate-400 block mb-1">Hero Levels mult:</label>
                            <input
                              type="number"
                              step="0.05"
                              value={editedFormulas.cocHeroMultiplier}
                              onChange={(e) =>
                                setEditedFormulas({
                                  ...editedFormulas,
                                  cocHeroMultiplier: parseFloat(e.target.value) || 0,
                                })
                              }
                              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs focus:outline-none font-mono"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs transition duration-200 cursor-pointer shadow-lg shadow-indigo-600/15"
                      >
                        {isFarsi ? 'ثبت و ذخیره تغییرات ضرایب' : 'Publish Multipliers'}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB 4 CONTENT: INTERACTIVE DATABASE VISUALIZER */}
              {adminSubTab === 'database' && (
                <div className="space-y-6">
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-lg">
                    <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 mb-6 flex-wrap gap-4">
                      <div className="flex items-center gap-2">
                        <div className="h-9 w-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                          <Database className="h-5 w-5" />
                        </div>
                        <div className="text-right">
                          <h4 className="text-xs font-black text-slate-800 dark:text-white">
                            {isFarsi
                              ? 'پایگاه داده رابطه‌ای (PostgreSQL Live Visualizer)'
                              : 'Relational PostgreSQL Visualizer'}
                          </h4>
                          <span className="text-5xs font-mono text-slate-400">Postgres v16.2 / Active Connection</span>
                        </div>
                      </div>

                      {/* Table select tabs */}
                      <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl gap-1 flex-wrap">
                        {['Users', 'Games', 'Platforms', 'PriceEstimations', 'EscrowTransactions'].map((tbl) => (
                          <button
                            key={tbl}
                            onClick={() => {
                              setSelectedDbTable(tbl as any);
                              setSqlQuery(`SELECT * FROM ${tbl};`);
                            }}
                            className={`px-3 py-1.5 text-4xs font-bold rounded-lg transition ${
                              selectedDbTable === tbl
                                ? 'bg-indigo-600 text-white'
                                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                            }`}
                          >
                            {tbl}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* SQL query execution console */}
                    <form
                      onSubmit={executeMockQuery}
                      className="mb-6 bg-slate-950 rounded-2xl p-4 border border-slate-800 text-left font-mono"
                    >
                      <div className="flex justify-between items-center mb-2 border-b border-slate-800/60 pb-1.5">
                        <span className="text-5xs text-indigo-400 font-bold">SQL TERMINAL</span>
                        <button
                          type="submit"
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-5xs font-black px-3 py-1 rounded-md transition"
                        >
                          {isFarsi ? 'اجرای کوئری (Run)' : 'Execute'}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={sqlQuery}
                        onChange={(e) => setSqlQuery(e.target.value)}
                        className="w-full bg-transparent text-emerald-400 text-2xs focus:outline-none border-none py-1 selection:bg-indigo-500/30"
                      />
                      {sqlError && (
                        <p className="text-5xs text-red-400 mt-2 border-t border-red-500/10 pt-2">{sqlError}</p>
                      )}
                    </form>

                    {/* Live Rows Table render */}
                    <div className="overflow-x-auto rounded-2xl border border-slate-200/60 dark:border-slate-850">
                      <table className="w-full text-right border-collapse text-3xs font-medium">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-950 text-slate-400 border-b border-slate-200/60 dark:border-slate-850">
                            {queryResults.length > 0 &&
                              Object.keys(queryResults[0]).map((key) => (
                                <th key={key} className="px-4 py-3 font-bold">
                                  {key}
                                </th>
                              ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                          {queryResults.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-500/5 transition">
                              {Object.values(row).map((val: any, cIdx) => (
                                <td key={cIdx} className="px-4 py-3 text-slate-800 dark:text-slate-200 font-mono">
                                  {typeof val === 'string' && val.startsWith('T-') ? (
                                    <span className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-black">
                                      {val}
                                    </span>
                                  ) : val === 'Reviewed' ? (
                                    <span className="text-emerald-500 font-bold">● Reviewed</span>
                                  ) : val === 'Pending_Review' ? (
                                    <span className="text-amber-500 font-bold animate-pulse">● Pending</span>
                                  ) : (
                                    String(val)
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5 CONTENT: SERVER LOGS */}
              {adminSubTab === 'logs' && (
                <div className="space-y-6">
                  <div className="bg-slate-950 text-white rounded-3xl p-6 border border-slate-800 shadow-2xl font-mono text-left">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-4">
                      <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                        <Terminal className="h-4.5 w-4.5 animate-pulse" />
                        <span>Server Cybersecurity Stream Logs</span>
                      </span>
                      <span className="text-5xs bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold">
                        SYS_ACTIVE
                      </span>
                    </div>

                    <div className="space-y-2 max-h-[350px] overflow-y-auto text-4xs">
                      {terminalLogs.map((log) => (
                        <div key={log.id} className="flex gap-4 border-b border-slate-900 pb-1">
                          <span className="text-slate-600 font-bold shrink-0">{log.time}</span>
                          <span
                            className={`font-black shrink-0 ${
                              log.type === 'sec'
                                ? 'text-purple-400'
                                : log.type === 'success'
                                  ? 'text-emerald-400'
                                  : log.type === 'warn'
                                    ? 'text-amber-400'
                                    : 'text-cyan-400'
                            }`}
                          >
                            [{log.type.toUpperCase()}]
                          </span>
                          <span className="text-slate-300">{log.msg}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: USERS & KYC */}
              {adminSubTab === 'users' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-xl">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-200/40 dark:border-slate-800 pb-4 mb-6">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-2">
                        <UserCheck className="h-5 w-5 text-indigo-500" />
                        <span> {isFarsi ? 'مدیریت کاربران و کارشناسان سیستم' : 'Users & KYC Administration'}</span>
                      </h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedUserEmail('new_user@iran.ac');
                            setUserFormUsername('');
                            setUserFormMobile('');
                            setUserFormRole('USER');
                            setUserFormWallet(0);
                            setUserFormPassword('password123');
                            setShowCreateUserModal(true);
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-3xs py-2 px-4 rounded-xl transition cursor-pointer flex items-center gap-1 shadow"
                        >
                          <UserPlus className="h-4 w-4" />
                          <span>{isFarsi ? 'ایجاد کاربر جدید' : 'Create New User'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Filter and search */}
                    <div className="relative mb-6">
                      <Search className="absolute right-3.5 top-3.5 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder={
                          isFarsi
                            ? 'جستجو بر اساس ایمیل، نام کاربری یا موبایل...'
                            : 'Search by email, username, or mobile...'
                        }
                        value={searchUserQuery}
                        onChange={(e) => setSearchUserQuery(e.target.value)}
                        className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 pr-10 pl-4 py-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                      />
                    </div>

                    {/* Users list */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-850 text-slate-400 font-bold">
                            <th className="pb-3 text-right">{isFarsi ? 'کاربر' : 'User'}</th>
                            <th className="pb-3 text-right">{isFarsi ? 'نقش' : 'Role'}</th>
                            <th className="pb-3 text-right">{isFarsi ? 'احراز هویت (KYC)' : 'KYC State'}</th>
                            <th className="pb-3 text-right">{isFarsi ? 'موجودی کیف پول' : 'Wallet'}</th>
                            <th className="pb-3 text-right">{isFarsi ? 'وضعیت حساب' : 'Status'}</th>
                            <th className="pb-3 text-left">{isFarsi ? 'عملیات نظارتی ادمین' : 'Actions'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 dark:divide-slate-850/40">
                          {adminUsers
                            .filter(
                              (u) =>
                                u.email.toLowerCase().includes(searchUserQuery.toLowerCase()) ||
                                (u.username && u.username.toLowerCase().includes(searchUserQuery.toLowerCase())) ||
                                (u.mobile && u.mobile.includes(searchUserQuery)),
                            )
                            .map((user) => (
                              <tr key={user.email} className="hover:bg-slate-100/30 dark:hover:bg-slate-950/10">
                                <td className="py-4.5">
                                  <div className="flex items-center gap-3">
                                    <div className="h-9 w-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold font-mono">
                                      {user.email[0].toUpperCase()}
                                    </div>
                                    <div>
                                      <p className="font-bold text-slate-800 dark:text-slate-100">
                                        {user.username || (isFarsi ? 'بدون نام کاربری' : 'No Username')}
                                      </p>
                                      <p className="text-4xs text-slate-400 font-mono mt-0.5">{user.email}</p>
                                      {user.mobile && (
                                        <p className="text-4xs text-slate-500 font-mono mt-0.5">{user.mobile}</p>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4.5">
                                  <span
                                    className={`text-[9px] px-2 py-0.5 rounded-md font-black ${
                                      user.role === 'ADMIN' || user.role === 'Super_Admin'
                                        ? 'bg-rose-500/10 text-rose-500'
                                        : user.role === 'SUPPORT'
                                          ? 'bg-purple-500/10 text-purple-500'
                                          : 'bg-blue-500/10 text-blue-500'
                                    }`}
                                  >
                                    {user.role}
                                  </span>
                                </td>
                                <td className="py-4.5">
                                  <div className="flex flex-col gap-1">
                                    <span
                                      className={`text-[9px] px-2 py-0.5 rounded-md font-bold w-fit ${
                                        user.kycStatus === 'Verified'
                                          ? 'bg-emerald-500/10 text-emerald-500'
                                          : user.kycStatus === 'Rejected'
                                            ? 'bg-rose-500/10 text-rose-500'
                                            : user.kycStatus === 'Pending'
                                              ? 'bg-amber-500/10 text-amber-500 animate-pulse'
                                              : 'bg-slate-500/10 text-slate-400'
                                      }`}
                                    >
                                      {user.kycStatus === 'Verified'
                                        ? isFarsi
                                          ? 'تایید شده'
                                          : 'Verified'
                                        : user.kycStatus === 'Rejected'
                                          ? isFarsi
                                            ? 'رد شده'
                                            : 'Rejected'
                                          : user.kycStatus === 'Pending'
                                            ? isFarsi
                                              ? 'در انتظار بررسی'
                                              : 'Pending Review'
                                            : isFarsi
                                              ? 'آغاز نشده'
                                              : 'Not Started'}
                                    </span>
                                    <div className="flex gap-1.5 mt-1">
                                      {user.kycStatus !== 'Verified' && (
                                        <button
                                          onClick={() => handleUserActionSubmit(user.email, 'kyc_approve')}
                                          className="text-[9px] font-bold text-emerald-500 hover:underline cursor-pointer"
                                        >
                                          {isFarsi ? ' تایید هویت' : 'Approve'}
                                        </button>
                                      )}
                                      {user.kycStatus !== 'Rejected' && (
                                        <button
                                          onClick={() => handleUserActionSubmit(user.email, 'kyc_reject')}
                                          className="text-[9px] font-bold text-rose-500 hover:underline cursor-pointer"
                                        >
                                          {isFarsi ? ' رد مدارک' : 'Reject'}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4.5 font-mono font-bold text-slate-800 dark:text-slate-100">
                                  {(user.walletBalance || 0).toLocaleString()} تومان
                                </td>
                                <td className="py-4.5">
                                  <span
                                    className={`text-[9px] px-2 py-0.5 rounded-md font-bold ${
                                      user.isBanned || user.status === 'Banned'
                                        ? 'bg-red-500/10 text-red-500'
                                        : user.status === 'Suspended'
                                          ? 'bg-amber-500/10 text-amber-500'
                                          : 'bg-emerald-500/10 text-emerald-500'
                                    }`}
                                  >
                                    {user.isBanned || user.status === 'Banned'
                                      ? isFarsi
                                        ? 'مسدود شده'
                                        : 'Banned'
                                      : user.status === 'Suspended'
                                        ? isFarsi
                                          ? 'معلق شده'
                                          : 'Suspended'
                                        : isFarsi
                                          ? 'فعال'
                                          : 'Active'}
                                  </span>
                                </td>
                                <td className="py-4.5 text-left">
                                  <div className="flex items-center justify-end gap-2 flex-wrap">
                                    {user.status !== 'Active' ? (
                                      <button
                                        onClick={() => handleUserActionSubmit(user.email, 'activate')}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-black px-2 py-1 rounded transition cursor-pointer"
                                      >
                                        {isFarsi ? 'رفع مسدودیت' : 'Activate'}
                                      </button>
                                    ) : (
                                      <div className="flex gap-1">
                                        <button
                                          onClick={() => handleUserActionSubmit(user.email, 'ban')}
                                          className="bg-red-600 hover:bg-red-700 text-white text-[9px] font-black px-2 py-1 rounded transition cursor-pointer"
                                        >
                                          {isFarsi ? 'مسدودسازی' : 'Ban'}
                                        </button>
                                        <button
                                          onClick={() => handleUserActionSubmit(user.email, 'suspend')}
                                          className="bg-amber-600 hover:bg-amber-700 text-white text-[9px] font-black px-2 py-1 rounded transition cursor-pointer"
                                        >
                                          {isFarsi ? 'تعلیق' : 'Suspend'}
                                        </button>
                                      </div>
                                    )}

                                    {/* Edit details trigger */}
                                    <button
                                      onClick={() => {
                                        setSelectedUserEmail(user.email);
                                        setUserFormUsername(user.username || '');
                                        setUserFormMobile(user.mobile || '');
                                        setUserFormRole(user.role || 'USER');
                                        setUserFormWallet(user.walletBalance || 0);
                                        setUserActionType('edit');
                                      }}
                                      className="border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-950 text-slate-600 dark:text-slate-300 text-[9px] font-black px-2 py-1 rounded transition cursor-pointer"
                                    >
                                      {isFarsi ? 'ویرایش مشخصات' : 'Edit'}
                                    </button>

                                    {/* Edit balance */}
                                    <button
                                      onClick={() => {
                                        setSelectedUserEmail(user.email);
                                        setUserFormWallet(user.walletBalance || 0);
                                        setUserActionType('wallet');
                                      }}
                                      className="border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[9px] font-black px-2 py-1 rounded transition cursor-pointer"
                                    >
                                      {isFarsi ? 'تغییر موجودی' : 'Wallet'}
                                    </button>

                                    {/* Direct message or notification */}
                                    <button
                                      onClick={() => {
                                        setSelectedUserEmail(user.email);
                                        setUserActionType('notify');
                                        setUserActionPayload('');
                                      }}
                                      className="bg-purple-600 hover:bg-purple-700 text-white text-[9px] font-black px-2 py-1 rounded transition cursor-pointer"
                                    >
                                      {isFarsi ? 'ارسال اعلان' : 'Notify'}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* USER ACTION MODALS/OVERLAYS */}
                  {selectedUserEmail && userActionType && (
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl mt-4 text-right">
                      <h5 className="text-xs font-black text-slate-800 dark:text-white mb-4 flex justify-between items-center pb-2 border-b border-slate-200/40 dark:border-slate-800">
                        <span>
                          {' '}
                          {isFarsi
                            ? `تنظیمات نظارتی برای: ${selectedUserEmail}`
                            : `Supervisor parameters for: ${selectedUserEmail}`}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedUserEmail(null);
                            setUserActionType(null);
                          }}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
                        >
                          {isFarsi ? 'بستن' : 'Close'}
                        </button>
                      </h5>

                      {userActionType === 'edit' && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'نام کاربری:' : 'Username:'}
                            </label>
                            <input
                              type="text"
                              value={userFormUsername}
                              onChange={(e) => setUserFormUsername(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'شماره موبایل:' : 'Mobile Phone:'}
                            </label>
                            <input
                              type="text"
                              value={userFormMobile}
                              onChange={(e) => setUserFormMobile(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'نقش کاربری:' : 'User Role:'}
                            </label>
                            <select
                              value={userFormRole}
                              onChange={(e) => setUserFormRole(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-xs text-slate-800 dark:text-white focus:outline-none"
                            >
                              <option value="USER">USER (کاربر عادی)</option>
                              <option value="SUPPORT">SUPPORT (کارشناس پشتیبانی)</option>
                              <option value="ADMIN">ADMIN (ادمین کل)</option>
                            </select>
                          </div>
                        </div>
                      )}

                      {userActionType === 'wallet' && (
                        <div className="max-w-md mb-4">
                          <label className="text-3xs text-slate-400 block mb-1">
                            {isFarsi ? 'موجودی کل کیف پول (تومان):' : 'Full wallet Balance (Toman):'}
                          </label>
                          <input
                            type="number"
                            value={userFormWallet}
                            onChange={(e) => setUserFormWallet(parseInt(e.target.value) || 0)}
                            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-xs text-slate-800 dark:text-white focus:outline-none font-mono"
                          />
                        </div>
                      )}

                      {userActionType === 'notify' && (
                        <div className="mb-4">
                          <label className="text-3xs text-slate-400 block mb-1">
                            {isFarsi
                              ? 'متن اعلان سیستم برای ارسال فوری به نوتیفیکیشن بار:'
                              : 'System tray push notification message text:'}
                          </label>
                          <input
                            type="text"
                            required
                            placeholder={
                              isFarsi ? 'تراکنش شما با موفقیت تایید صلاحیت شد...' : 'Your transaction was certified...'
                            }
                            value={userActionPayload}
                            onChange={(e) => setUserActionPayload(e.target.value)}
                            className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                          />
                        </div>
                      )}

                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleUserActionSubmit(selectedUserEmail, userActionType)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-3xs font-black py-2 px-5 rounded-xl cursor-pointer"
                        >
                          {isFarsi ? ' ذخیره تغییرات نظارتی' : ' Save parameters'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CREATE USER MODAL */}
                  {showCreateUserModal && (
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl mt-4 text-right">
                      <h5 className="text-xs font-black text-slate-800 dark:text-white mb-4 pb-2 border-b border-slate-200/40 dark:border-slate-800 flex justify-between items-center">
                        <span>
                          {' '}
                          {isFarsi ? 'ایجاد دستی کاربر جدید در سیستم واقعی' : 'Create User profile manually'}
                        </span>
                        <button
                          onClick={() => setShowCreateUserModal(false)}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        ></button>
                      </h5>

                      <form onSubmit={handleCreateUserSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'ایمیل آدرس رسمی:' : 'Official Email:'}
                            </label>
                            <input
                              type="email"
                              required
                              placeholder="user@gmail.com"
                              value={selectedUserEmail === 'new_user@iran.ac' ? '' : selectedUserEmail || ''}
                              onChange={(e) => setSelectedUserEmail(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'رمز عبور کاربر:' : 'User Password:'}
                            </label>
                            <input
                              type="text"
                              required
                              value={userFormPassword}
                              onChange={(e) => setUserFormPassword(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'نام کاربری عمومی:' : 'Username:'}
                            </label>
                            <input
                              type="text"
                              value={userFormUsername}
                              onChange={(e) => setUserFormUsername(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'شماره تماس:' : 'Mobile Number:'}
                            </label>
                            <input
                              type="text"
                              value={userFormMobile}
                              onChange={(e) => setUserFormMobile(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2.5">
                          <button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-3xs font-black py-2.5 px-6 rounded-xl cursor-pointer"
                          >
                            {isFarsi ? 'ثبت و تعریف کاربر جدید در دیتابیس' : 'Save user to database'}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: MANAGERS & ROLES */}
              {adminSubTab === 'managers' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-xl">
                    <div className="flex justify-between items-center border-b border-slate-200/40 dark:border-slate-800 pb-4 mb-6">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-2">
                        <Award className="h-5 w-5 text-indigo-500" />
                        <span>
                          {' '}
                          {isFarsi
                            ? 'مدیریت مدیران ارشد و کارشناسان پشتیبان پلتفرم'
                            : 'Managers & Roles Configurations'}
                        </span>
                      </h4>
                      <button
                        onClick={() => {
                          setSelectedManager(null);
                          setManagerFormEmail('');
                          setManagerFormPassword('');
                          setManagerFormUsername('');
                          setManagerFormMobile('');
                          setManagerFormRole('SUPPORT');
                          setShowManagerModal(true);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-3xs py-2 px-4 rounded-xl transition cursor-pointer flex items-center gap-1 shadow"
                      >
                        <UserPlus className="h-4 w-4" />
                        <span>{isFarsi ? 'تعریف مدیر جدید' : 'Register New Manager'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {adminManagers.map((mgr) => (
                        <div
                          key={mgr.email}
                          className="bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm border border-slate-200/40 dark:border-slate-800/60 p-4 rounded-2xl flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between items-start">
                              <span className="text-[10px] bg-indigo-500/10 text-indigo-500 font-black px-2.5 py-0.5 rounded-full">
                                {mgr.role}
                              </span>
                              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            </div>
                            <h5 className="text-xs font-black text-slate-800 dark:text-white">
                              {mgr.username || mgr.email}
                            </h5>
                            <p className="text-3xs text-slate-400 font-mono">{mgr.email}</p>
                            {mgr.mobile && <p className="text-3xs text-slate-500 font-mono">{mgr.mobile}</p>}
                          </div>

                          <div className="flex justify-end gap-2 mt-4 border-t border-slate-100 dark:border-slate-850 pt-2.5">
                            <button
                              onClick={() => {
                                setSelectedManager(mgr);
                                setManagerFormEmail(mgr.email);
                                setManagerFormUsername(mgr.username || '');
                                setManagerFormMobile(mgr.mobile || '');
                                setManagerFormRole(mgr.role || 'SUPPORT');
                                setShowManagerModal(true);
                              }}
                              className="text-[10px] text-indigo-500 hover:underline cursor-pointer"
                            >
                              {isFarsi ? 'ویرایش مشخصات' : 'Edit details'}
                            </button>
                            <button
                              onClick={() => handleDeleteManager(mgr.email)}
                              className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                            >
                              {isFarsi ? 'حذف ادمین' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* MANAGER MODAL */}
                  {showManagerModal && (
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl mt-4 text-right animate-fadeIn">
                      <h5 className="text-xs font-black text-slate-800 dark:text-white mb-4 pb-2 border-b border-slate-200/40 dark:border-slate-800 flex justify-between items-center">
                        <span>
                          {' '}
                          {selectedManager
                            ? isFarsi
                              ? 'ویرایش اطلاعات مدیر سیستم'
                              : 'Edit system manager'
                            : isFarsi
                              ? 'ثبت و ارتقاء نقش به مدیر سیستم'
                              : 'Promote new manager'}
                        </span>
                        <button
                          onClick={() => setShowManagerModal(false)}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        ></button>
                      </h5>

                      <form onSubmit={handleManagerSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'ایمیل آدرس رسمی:' : 'Email address:'}
                            </label>
                            <input
                              type="email"
                              required
                              disabled={!!selectedManager}
                              value={managerFormEmail}
                              onChange={(e) => setManagerFormEmail(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          {!selectedManager && (
                            <div>
                              <label className="text-3xs text-slate-400 block mb-1">
                                {isFarsi ? 'رمز عبور اولیه:' : 'Initial Password:'}
                              </label>
                              <input
                                type="text"
                                required
                                value={managerFormPassword}
                                onChange={(e) => setManagerFormPassword(e.target.value)}
                                className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                              />
                            </div>
                          )}
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'نام کاربری ادمین:' : 'Display Username:'}
                            </label>
                            <input
                              type="text"
                              value={managerFormUsername}
                              onChange={(e) => setManagerFormUsername(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'شماره موبایل:' : 'Mobile Number:'}
                            </label>
                            <input
                              type="text"
                              value={managerFormMobile}
                              onChange={(e) => setManagerFormMobile(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'نقش امنیتی و سطح دسترسی:' : 'Role and Access scope:'}
                            </label>
                            <select
                              value={managerFormRole}
                              onChange={(e) => setManagerFormRole(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none font-bold"
                            >
                              <option value="Super_Admin">
                                {isFarsi ? 'Super_Admin (ادمین ارشد کل)' : 'Super_Admin (Full authority)'}
                              </option>
                              <option value="SUPPORT">
                                {isFarsi ? 'SUPPORT (کارشناس پشتیبان تیکت‌ها)' : 'SUPPORT (Support agent)'}
                              </option>
                              <option value="Moderator">
                                {isFarsi ? 'Moderator (ناظر معاملات واسطه)' : 'Moderator (Deals overseer)'}
                              </option>
                              <option value="Financial">
                                {isFarsi ? 'Financial (مدیریت امور تسویه حساب)' : 'Financial (Withdraw auditor)'}
                              </option>
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2.5">
                          <button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-3xs font-black py-2.5 px-6 rounded-xl cursor-pointer"
                          >
                            {isFarsi ? ' ثبت مشخصات و دسترسی‌ها' : ' Save authorization'}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: GAMES CATALOG */}
              {adminSubTab === 'games' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-xl">
                    <div className="flex justify-between items-center border-b border-slate-200/40 dark:border-slate-800 pb-4 mb-6">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-2">
                        <Gamepad className="h-5 w-5 text-indigo-500" />
                        <span>
                          {' '}
                          {isFarsi
                            ? 'کاتالوگ رسمی بازی‌های تحت پشتیبانی واسطه‌گری پلتفرم'
                            : 'Official Supported Games Catalog'}
                        </span>
                      </h4>
                      <button
                        onClick={() => {
                          setGameFormId(null);
                          setGameFormName('');
                          setGameFormNameFa('');
                          setGameFormLogo('');
                          setGameFormCategory('Action');
                          setGameFormPlatforms(['Android', 'iOS']);
                          setGameFormFeatures([]);
                          setNewFeatureInput('');
                          setShowGameModal(true);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-3xs py-2 px-4 rounded-xl transition cursor-pointer flex items-center gap-1 shadow"
                      >
                        <Plus className="h-4 w-4" />
                        <span>{isFarsi ? 'ثبت بازی جدید' : 'Add New Game'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                      {adminGames.map((game) => (
                        <div
                          key={game.id}
                          className="bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm border border-slate-200/40 dark:border-slate-800/60 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/30 transition duration-300"
                        >
                          <div>
                            <div className="flex justify-between items-center mb-3">
                              <span className="text-2xl">{game.logo || ''}</span>
                              <span className="text-[10px] bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold px-2.5 py-0.5 rounded-full">
                                {game.category}
                              </span>
                            </div>
                            <h5 className="text-xs font-black text-slate-800 dark:text-white">
                              {isFarsi ? game.nameFa : game.name}
                            </h5>
                            <p className="text-4xs text-slate-400 font-mono mt-1">
                              {game.name} • {game.id}
                            </p>

                            <div className="flex gap-1.5 mt-3 flex-wrap">
                              {game.platforms?.map((plat: string) => (
                                <span
                                  key={plat}
                                  className="text-[9px] bg-slate-100 dark:bg-slate-850 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded"
                                >
                                  {plat}
                                </span>
                              ))}
                            </div>

                            {game.features && game.features.length > 0 && (
                              <div className="flex gap-1 mt-2.5 flex-wrap">
                                {game.features.map((feat: string, idx: number) => (
                                  <span
                                    key={idx}
                                    className="text-[9px] border border-slate-200 dark:border-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full font-mono"
                                  >
                                    #{feat}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex justify-end gap-3 mt-5 border-t border-slate-100 dark:border-slate-850 pt-3">
                            <button
                              onClick={() => {
                                setGameFormId(game.id);
                                setGameFormName(game.name || '');
                                setGameFormNameFa(game.nameFa || '');
                                setGameFormLogo(game.logo || '');
                                setGameFormCategory(game.category || 'Action');
                                setGameFormPlatforms(game.platforms || ['Android', 'iOS']);
                                setGameFormFeatures(game.features || []);
                                setNewFeatureInput('');
                                setShowGameModal(true);
                              }}
                              className="text-[10px] text-indigo-500 hover:underline cursor-pointer"
                            >
                              {isFarsi ? 'ویرایش' : 'Edit'}
                            </button>
                            <button
                              onClick={() => handleDeleteGame(game.id)}
                              className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                            >
                              {isFarsi ? 'حذف از سیستم' : 'Remove'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* GAME MODAL */}
                  {showGameModal && (
                    <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-850 p-6 rounded-3xl mt-4 text-right animate-fadeIn">
                      <h5 className="text-xs font-black text-slate-800 dark:text-white mb-4 pb-2 border-b border-slate-200/40 dark:border-slate-800 flex justify-between items-center">
                        <span>
                          {' '}
                          {gameFormId
                            ? isFarsi
                              ? 'ویرایش اطلاعات بازی کاتالوگ'
                              : 'Edit Game Details'
                            : isFarsi
                              ? 'تعریف بازی جدید در کاتالوگ پلتفرم'
                              : 'Add Catalog Game'}
                        </span>
                        <button
                          onClick={() => setShowGameModal(false)}
                          className="text-slate-400 hover:text-white cursor-pointer"
                        ></button>
                      </h5>

                      <form onSubmit={handleGameSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'نام بازی (انگلیسی):' : 'Game Name (EN):'}
                            </label>
                            <input
                              type="text"
                              required
                              value={gameFormName}
                              onChange={(e) => setGameFormName(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'نام بازی (فارسی برای نمایش):' : 'Game Name (FA):'}
                            </label>
                            <input
                              type="text"
                              required
                              value={gameFormNameFa}
                              onChange={(e) => setGameFormNameFa(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none text-right"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'اموجی لوگو:' : 'Logo Emoji:'}
                            </label>
                            <input
                              type="text"
                              value={gameFormLogo}
                              onChange={(e) => setGameFormLogo(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'دسته‌بندی بازی:' : 'Category Genre:'}
                            </label>
                            <select
                              value={gameFormCategory}
                              onChange={(e) => setGameFormCategory(e.target.value)}
                              className="w-full rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                            >
                              <option value="Action">Action</option>
                              <option value="RPG">RPG</option>
                              <option value="Sports">Sports</option>
                              <option value="Strategy">Strategy</option>
                              <option value="Shooter">Shooter</option>
                            </select>
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'پلتفرم‌های تحت پشتیبانی:' : 'Supported Platforms:'}
                            </label>
                            <div className="flex gap-4">
                              {['Android', 'iOS', 'PC', 'Console'].map((plat) => (
                                <label key={plat} className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                                  <input
                                    type="checkbox"
                                    checked={gameFormPlatforms.includes(plat)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setGameFormPlatforms([...gameFormPlatforms, plat]);
                                      } else {
                                        setGameFormPlatforms(gameFormPlatforms.filter((p) => p !== plat));
                                      }
                                    }}
                                    className="rounded border-slate-800 text-indigo-600 focus:ring-0"
                                  />
                                  <span>{plat}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          <div className="sm:col-span-2">
                            <label className="text-3xs text-slate-400 block mb-1">
                              {isFarsi ? 'برچسب‌های ویژگی (تگ‌ها):' : 'Feature tags (for smart appraisal):'}
                            </label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder={
                                  isFarsi ? 'مثال: TownHall, TownHallMax, CoDPoints' : 'e.g. TownHall, EpicCards'
                                }
                                value={newFeatureInput}
                                onChange={(e) => setNewFeatureInput(e.target.value)}
                                className="flex-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 text-xs text-slate-800 dark:text-white focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (newFeatureInput.trim() && !gameFormFeatures.includes(newFeatureInput.trim())) {
                                    setGameFormFeatures([...gameFormFeatures, newFeatureInput.trim()]);
                                    setNewFeatureInput('');
                                  }
                                }}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-3xs px-4 rounded-xl cursor-pointer"
                              >
                                {isFarsi ? 'افزودن تگ' : 'Add tag'}
                              </button>
                            </div>
                            <div className="flex gap-1 mt-2 flex-wrap">
                              {gameFormFeatures.map((feat, idx) => (
                                <span
                                  key={idx}
                                  onClick={() => setGameFormFeatures(gameFormFeatures.filter((f) => f !== feat))}
                                  className="text-[9px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded cursor-pointer hover:bg-rose-500/10 hover:text-rose-500 transition"
                                >
                                  {feat}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2.5">
                          <button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-3xs font-black py-2.5 px-6 rounded-xl cursor-pointer shadow-lg"
                          >
                            {isFarsi ? ' ذخیره بازی در کاتالوگ دیتابیس' : ' Save catalog game'}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: SITE SETTINGS */}
              {adminSubTab === 'settings' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 p-6 rounded-3xl shadow-xl">
                    <div className="border-b border-slate-200/40 dark:border-slate-800 pb-3 mb-6">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-2">
                        <Settings className="h-5 w-5 text-indigo-500" />
                        <span>
                          {' '}
                          {isFarsi ? 'تنظیمات سراسری سایت، بنرها و سوالات متداول' : 'Global Platform configurations'}
                        </span>
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Form 1: General setup */}
                      <div className="space-y-4">
                        <h5 className="text-3xs font-black text-indigo-500 uppercase tracking-wider">
                          {isFarsi ? 'تنظیمات عمومی برندینگ و ماليات' : 'General & Financial Config'}
                        </h5>

                        <div>
                          <label className="text-3xs text-slate-400 block mb-1">
                            {isFarsi ? 'نام رسمی پلتفرم:' : 'Platform siteName:'}
                          </label>
                          <input
                            type="text"
                            value={siteSettings.siteName || ''}
                            onChange={(e) => handleSettingsUpdate({ ...siteSettings, siteName: e.target.value })}
                            className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="text-3xs text-slate-400 block mb-1">
                            {isFarsi ? 'درصد کارمزد معامله واسطه (%):' : 'Escrow Commission Rate (%):'}
                          </label>
                          <input
                            type="number"
                            value={siteSettings.commissionRate || 0}
                            onChange={(e) =>
                              handleSettingsUpdate({ ...siteSettings, commissionRate: parseInt(e.target.value) || 0 })
                            }
                            className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none font-mono"
                          />
                        </div>

                        <div>
                          <label className="text-3xs text-slate-400 block mb-1">
                            {isFarsi ? 'آیدی پشتیبانی تلگرام:' : 'Official Telegram Support ID:'}
                          </label>
                          <input
                            type="text"
                            value={siteSettings.contactTelegram || ''}
                            onChange={(e) => handleSettingsUpdate({ ...siteSettings, contactTelegram: e.target.value })}
                            className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none font-mono"
                          />
                        </div>

                        <div className="pt-2">
                          <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!!siteSettings.isUnderMaintenance}
                              onChange={(e) =>
                                handleSettingsUpdate({ ...siteSettings, isUnderMaintenance: e.target.checked })
                              }
                              className="rounded border-slate-800 text-indigo-600 focus:ring-0 h-4.5 w-4.5"
                            />
                            <span className="font-bold">
                              {isFarsi ? 'حالت تعمیرات و نگهداری سایت فعال شود' : 'Enable site Maintenance mode'}
                            </span>
                          </label>
                        </div>
                      </div>

                      {/* Banner list slider management */}
                      <div className="space-y-4">
                        <h5 className="text-3xs font-black text-indigo-500 uppercase tracking-wider">
                          {isFarsi ? 'مدیریت اسلایدر بنرهای هوم پیج' : 'Homepage Hero Banners'}
                        </h5>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder={isFarsi ? 'آدرس تصویر بنر جدید...' : 'New banner image URL...'}
                            value={newBannerUrl}
                            onChange={(e) => setNewBannerUrl(e.target.value)}
                            className="flex-1 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 text-xs text-slate-800 dark:text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newBannerUrl.trim()) {
                                const b = siteSettings.banners || [];
                                handleSettingsUpdate({ ...siteSettings, banners: [...b, newBannerUrl.trim()] });
                                setNewBannerUrl('');
                              }
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-3xs px-4 rounded-xl cursor-pointer"
                          >
                            {isFarsi ? 'افزودن بنر' : 'Add banner'}
                          </button>
                        </div>

                        <div className="space-y-2 max-h-[200px] overflow-y-auto">
                          {(siteSettings.banners || []).map((b: string, idx: number) => (
                            <div
                              key={idx}
                              className="flex justify-between items-center bg-slate-100/50 dark:bg-slate-950/20 border border-slate-200/45 dark:border-slate-800/40 p-2 rounded-xl text-3xs text-slate-300"
                            >
                              <span className="truncate max-w-[200px] font-mono text-left" dir="ltr">
                                {b}
                              </span>
                              <div className="flex items-center gap-2">
                                <img
                                  src={b}
                                  alt="banner"
                                  className="h-7 w-12 object-cover rounded border border-white/5"
                                  referrerPolicy="no-referrer"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const filtered = (siteSettings.banners || []).filter(
                                      (_: any, i: number) => i !== idx,
                                    );
                                    handleSettingsUpdate({ ...siteSettings, banners: filtered });
                                  }}
                                  className="text-rose-500 hover:underline cursor-pointer font-bold"
                                ></button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* FAQ management section */}
                    <div className="mt-8 pt-6 border-t border-slate-200/40 dark:border-slate-800">
                      <h5 className="text-3xs font-black text-indigo-500 uppercase tracking-wider mb-4">
                        {isFarsi ? 'مدیریت سوالات متداول کاربران (FAQ Center)' : 'FAQ center accordions management'}
                      </h5>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="md:col-span-1">
                          <input
                            type="text"
                            placeholder={isFarsi ? 'سوال جدید...' : 'New Question...'}
                            value={newFaqQ}
                            onChange={(e) => setNewFaqQ(e.target.value)}
                            className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                          />
                        </div>
                        <div className="md:col-span-1">
                          <input
                            type="text"
                            placeholder={isFarsi ? 'پاسخ سوال...' : 'Answer...'}
                            value={newFaqA}
                            onChange={(e) => setNewFaqA(e.target.value)}
                            className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 text-xs text-slate-800 dark:text-white focus:outline-none"
                          />
                        </div>
                        <div className="md:col-span-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (newFaqQ.trim() && newFaqA.trim()) {
                                const f = siteSettings.faqs || [];
                                handleSettingsUpdate({
                                  ...siteSettings,
                                  faqs: [...f, { q: newFaqQ.trim(), a: newFaqA.trim() }],
                                });
                                setNewFaqQ('');
                                setNewFaqA('');
                              }
                            }}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-3xs py-2.5 rounded-xl cursor-pointer flex items-center justify-center gap-1 shadow"
                          >
                            <Plus className="h-4 w-4" />
                            <span>{isFarsi ? 'ثبت سوال متداول جدید' : 'Add FAQ'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3 max-h-[250px] overflow-y-auto">
                        {(siteSettings.faqs || []).map((faq: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 bg-white/20 dark:bg-slate-900/20 border border-slate-200/40 dark:border-slate-800/40 rounded-xl flex justify-between items-start gap-4"
                          >
                            <div className="space-y-1">
                              <p className="font-bold text-slate-800 dark:text-slate-100 text-3xs">Q: {faq.q}</p>
                              <p className="text-slate-500 dark:text-slate-400 text-4xs">A: {faq.a}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const filtered = (siteSettings.faqs || []).filter((_: any, i: number) => i !== idx);
                                handleSettingsUpdate({ ...siteSettings, faqs: filtered });
                              }}
                              className="text-rose-500 hover:underline font-bold cursor-pointer text-xs"
                            ></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: LIVE CHAT SUPPORT */}
              {adminSubTab === 'chat' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn h-[600px] items-stretch">
                  {/* Left Side: Conversations List */}
                  <div className="lg:col-span-4 bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-4 flex flex-col shadow-xl">
                    <h5 className="text-3xs font-black text-slate-400 uppercase tracking-wider mb-3 pb-2 border-b border-slate-200/30 dark:border-slate-800/40">
                      {isFarsi ? 'صندوق پیام‌های پشتیبانی زنده' : 'Live Chat Conversations'}
                    </h5>

                    {/* Conversations loop */}
                    <div className="space-y-1.5 flex-1 overflow-y-auto pr-1">
                      {chatConversations.map((conv) => {
                        const isSelected = activeChatUser === conv.email;
                        return (
                          <div
                            key={conv.email}
                            onClick={() => setActiveChatUser(conv.email)}
                            className={`p-3 rounded-2xl cursor-pointer border transition flex items-center gap-3 justify-between ${
                              isSelected
                                ? 'bg-indigo-600 border-indigo-500 text-white'
                                : 'bg-white/20 dark:bg-slate-900/10 border-slate-200/30 dark:border-slate-850/30 hover:border-indigo-500/30 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="h-9 w-9 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold relative shrink-0">
                                {conv.email[0].toUpperCase()}
                                {conv.isOnline && (
                                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border border-white dark:border-slate-900" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-3xs truncate">
                                  {conv.username || conv.email.split('@')[0]}
                                </p>
                                <p
                                  className={`text-[10px] truncate ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}
                                >
                                  {conv.email}
                                </p>
                              </div>
                            </div>

                            {conv.kycStatus === 'Pending' && (
                              <span className="bg-amber-500 text-white rounded-full text-[8px] px-1.5 font-bold animate-pulse shrink-0">
                                KYC
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Middle Side: Live Chat Stream */}
                  <div className="lg:col-span-5 bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-5 flex flex-col justify-between shadow-xl">
                    {activeChatUser ? (
                      <>
                        {/* Chat Header */}
                        <div className="flex justify-between items-center border-b border-slate-200/40 dark:border-slate-800 pb-3 mb-4">
                          <div>
                            <h6 className="text-xs font-black text-slate-800 dark:text-white">{activeChatUser}</h6>
                            <p className="text-[10px] text-slate-400">
                              {isFarsi ? 'گفتگوی فعال با ناظر امنیتی سیستم' : 'Active stream session'}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setActiveChatUser(null);
                              setChatMessages([]);
                            }}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
                          ></button>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto space-y-3 mb-4 p-2.5 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-2xl">
                          {chatMessages.length === 0 ? (
                            <div className="text-center py-20 text-slate-400 text-xs">
                              {isFarsi ? 'هیچ پیامی ارسال نشده است.' : 'No messages in this support stream.'}
                            </div>
                          ) : (
                            chatMessages.map((m) => {
                              const isMe = userEmail && m.sender.toLowerCase() === userEmail.toLowerCase();
                              return (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl max-w-[85%] text-xs relative group ${
                                    isMe
                                      ? 'mr-auto bg-indigo-600 text-white shadow'
                                      : 'ml-auto bg-slate-150 dark:bg-slate-850 text-slate-800 dark:text-slate-100'
                                  }`}
                                >
                                  {/* Hover Message Edit/Delete actions menu */}
                                  {isMe && (
                                    <div className="absolute top-1 left-2 hidden group-hover:flex gap-1.5 bg-black/60 px-1.5 py-0.5 rounded backdrop-blur z-10 text-[9px]">
                                      <button
                                        type="button"
                                        onClick={() => handleEditAdminChatMessage(m.id, m.text)}
                                        className="text-indigo-300 hover:text-indigo-100 cursor-pointer font-bold"
                                      >
                                        {isFarsi ? 'ویرایش' : 'Edit'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteAdminChatMessage(m.id)}
                                        className="text-rose-400 hover:text-rose-100 cursor-pointer font-bold"
                                      >
                                        {isFarsi ? 'حذف' : 'Del'}
                                      </button>
                                    </div>
                                  )}

                                  <div className="flex justify-between text-[8px] opacity-75 mb-1 font-mono font-bold">
                                    <span>{isMe ? (isFarsi ? 'من (ادمین)' : 'Me') : isFarsi ? 'کاربر' : 'Client'}</span>
                                    <span>{m.timestamp}</span>
                                  </div>
                                  <p className="font-medium leading-relaxed break-words text-right">{m.text}</p>
                                  {m.fileUrl && (
                                    <img
                                      src={m.fileUrl}
                                      alt="Attachment"
                                      className="mt-2 rounded-xl max-h-[140px] w-full object-cover border border-white/5 cursor-zoom-in"
                                      onClick={() => setZoomedImage(m.fileUrl)}
                                      referrerPolicy="no-referrer"
                                    />
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>

                        {/* Input Box Area */}
                        <form onSubmit={handleSendAdminChatMessage} className="space-y-2">
                          {chatAttachment && (
                            <div className="flex justify-between items-center bg-indigo-500/5 border border-indigo-500/20 p-2 rounded-xl text-3xs">
                              <span className="text-indigo-400 truncate max-w-[200px]">
                                {isFarsi ? 'فایل اسکرین‌شات ضمیمه شد' : 'Attachment attached'}
                              </span>
                              <button
                                type="button"
                                onClick={() => setChatAttachment(null)}
                                className="text-rose-500 hover:underline"
                              ></button>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <label className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-800 transition shrink-0 flex items-center justify-center">
                              <Paperclip className="h-4.5 w-4.5 text-slate-400" />
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileUploadBase64}
                                className="hidden"
                              />
                            </label>
                            <input
                              type="text"
                              value={adminChatMessageText}
                              onChange={(e) => setAdminChatMessageText(e.target.value)}
                              placeholder={isFarsi ? 'پاسخ زنده خود را تایپ نمایید...' : 'Type live reply...'}
                              className="flex-1 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 text-xs text-slate-800 dark:text-white focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 rounded-xl text-xs cursor-pointer"
                            >
                              {isFarsi ? 'ارسال' : 'Send'}
                            </button>
                          </div>
                        </form>
                      </>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center space-y-4">
                        <div className="h-14 w-14 rounded-3xl bg-indigo-500/5 text-indigo-500 border border-indigo-500/10 flex items-center justify-center">
                          <MessageSquare className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-bold text-xs">
                            {isFarsi ? 'پشتیبانی برخط مراجعین' : 'No Active Chat Client'}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-1">
                            {isFarsi
                              ? 'از منوی سمت چپ یک کاربر را جهت آغاز پاسخگویی گزینش کنید.'
                              : 'Select a customer profile from the roster to handle support.'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Side: Selected User Metadata */}
                  <div className="lg:col-span-3 bg-white/45 dark:bg-slate-900/40 backdrop-blur-xl border border-white/20 dark:border-slate-800/60 rounded-3xl p-4 shadow-xl flex flex-col justify-between">
                    {activeChatUser ? (
                      (() => {
                        const meta =
                          adminUsers.find((u) => u.email === activeChatUser) ||
                          chatConversations.find((c) => c.email === activeChatUser);
                        return (
                          <div className="space-y-5 text-right">
                            <h6 className="text-3xs font-black text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-200/30 dark:border-slate-800/40">
                              {isFarsi ? 'مشخصات کاربر طرف پشتیبانی' : 'Client Directory Card'}
                            </h6>

                            <div className="text-center space-y-1">
                              <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 text-indigo-500 mx-auto flex items-center justify-center font-black text-lg border border-indigo-500/20">
                                {activeChatUser[0].toUpperCase()}
                              </div>
                              <h5 className="text-xs font-black text-slate-800 dark:text-white mt-2">
                                {meta?.username || (isFarsi ? 'بدون نام' : 'No Name')}
                              </h5>
                              <p className="text-4xs text-slate-400 font-mono">{activeChatUser}</p>
                            </div>

                            <div className="space-y-3 text-3xs text-slate-300 border-t border-b border-slate-200/20 dark:border-slate-800/20 py-4 font-bold">
                              <div className="flex justify-between">
                                <span className="text-slate-400">{isFarsi ? 'کیف پول تومانی:' : 'Wallet Cash:'}</span>
                                <span className="font-mono text-slate-800 dark:text-white">
                                  {(meta?.walletBalance || 0).toLocaleString()} تومان
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">{isFarsi ? 'کد تماس موبایل:' : 'Mobile Line:'}</span>
                                <span className="font-mono text-slate-800 dark:text-white">
                                  {meta?.mobile || 'N/A'}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">{isFarsi ? 'احراز هویت:' : 'KYC Verification:'}</span>
                                <span className="text-indigo-400">{meta?.kycStatus || 'Not_Started'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-400">{isFarsi ? 'سطح دسترسی:' : 'System level:'}</span>
                                <span className="text-indigo-400">{meta?.role || 'USER'}</span>
                              </div>
                            </div>

                            <div className="space-y-2.5">
                              <span className="text-4xs text-slate-400 block font-bold">
                                {isFarsi ? 'پاسخ‌دهی سریع و میانبرها:' : 'Operations shortcut:'}
                              </span>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleUserActionSubmit(activeChatUser, 'kyc_approve')}
                                  className="bg-emerald-600/10 text-emerald-500 hover:bg-emerald-600/20 py-2 rounded-xl text-[9px] font-bold text-center cursor-pointer"
                                >
                                  {isFarsi ? 'تایید هویت' : 'Approve KYC'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const amountStr = window.prompt(
                                      isFarsi ? 'مبلغ جدید کیف پول (تومان):' : 'New Wallet Balance (Toman):',
                                      String(meta?.walletBalance || 0),
                                    );
                                    if (amountStr !== null) {
                                      setUserFormWallet(parseInt(amountStr) || 0);
                                      handleUserActionSubmit(activeChatUser, 'change_wallet');
                                    }
                                  }}
                                  className="bg-indigo-600/10 text-indigo-500 hover:bg-indigo-600/20 py-2 rounded-xl text-[9px] font-bold text-center cursor-pointer"
                                >
                                  {isFarsi ? 'اصلاح شارژ' : 'Set Balance'}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center space-y-4">
                        <div className="h-12 w-12 rounded-2xl bg-indigo-500/5 text-indigo-500 border border-indigo-500/10 flex items-center justify-center">
                          <UserCheck className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-bold text-3xs">{isFarsi ? 'بخش جزئیات مراجعین' : 'No profile metadata'}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ZOOM IMAGE MODAL */}
      <AnimatePresence>
        {zoomedImage && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
            onClick={() => setZoomedImage(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl border border-white/10 shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white rounded-full p-2"
                onClick={() => setZoomedImage(null)}
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={zoomedImage}
                alt="Zoomed"
                className="w-full h-auto max-h-[85vh] object-contain"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PRINTABLE CERTIFICATE MODAL */}
      <AnimatePresence>
        {selectedCertificate && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white"
            onClick={() => setSelectedCertificate(null)}
          >
            <style>{`
              @media print {
                body * {
                  visibility: hidden !important;
                }
              #printable-certificate-modal, #printable-certificate-modal * {
                visibility: visible !important;
              }
              #printable-certificate-modal {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 24px !important;
                background: white !important;
                color: black !important;
                box-shadow: none !important;
                border: none !important;
              }
              }
 `}</style>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-3xl w-full bg-slate-900 text-white rounded-3xl border border-white/10 shadow-2xl relative p-6 md:p-8 space-y-6 print:border-none print:bg-white print:text-black print:shadow-none"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button - Hidden in Print */}
              <button
                className="absolute top-4 right-4 bg-slate-800 hover:bg-slate-700 text-white rounded-full p-2 cursor-pointer transition print:hidden"
                onClick={() => setSelectedCertificate(null)}
              >
                <X className="h-5 w-5" />
              </button>

              {/* Certificate Inner printable block */}
              <div
                id="printable-certificate-modal"
                className="bg-gradient-to-tr from-white to-slate-50 dark:from-slate-950 dark:to-slate-900 border-2 border-emerald-500/30 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6 relative overflow-hidden print:bg-white print:text-slate-900 print:border-slate-300 print:shadow-none text-right"
              >
                {/* Certificate Hologram Stamp */}
                <div className="absolute top-6 left-6 h-16 w-16 rounded-full border border-emerald-400/40 bg-emerald-100/30 dark:bg-emerald-950/30 backdrop-blur-md flex flex-col items-center justify-center opacity-85 pointer-events-none print:border-slate-500">
                  <Sparkle className="h-5 w-5 text-emerald-600 dark:text-emerald-400 animate-spin print:text-slate-600" />
                  <span className="text-[7px] text-emerald-700 dark:text-emerald-300 font-mono font-black mt-1">
                    CERTIFIED
                  </span>
                </div>

                {/* Printable Header */}
                <div className="flex justify-between items-center border-b border-slate-200 dark:border-white/10 print:border-slate-300 pb-5 text-right">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 dark:text-white print:text-slate-900">
                      گواهی رسمی تخمین قیمت و کارشناسی دیجیتال
                    </h3>
                    <p className="text-5xs text-slate-500 dark:text-slate-400 font-bold mt-1 font-mono">
                      OFFICIAL APPRAISAL CERTIFICATE • ID: {selectedCertificate.id}
                    </p>
                  </div>
                  <div className="text-left">
                    <span className="text-2xs font-mono font-black text-emerald-600 dark:text-emerald-400">
                      IRAN ACCOUNT
                    </span>
                  </div>
                </div>

                {/* Grid Specifications */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-100/50 dark:bg-white/5 border border-slate-200 dark:border-white/5 p-4 rounded-2xl text-right text-3xs print:bg-slate-50 print:text-slate-900 print:border-slate-200">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {isFarsi ? 'عنوان بازی:' : 'Game Title:'}
                    </span>
                    <span className="font-bold text-slate-950 dark:text-white print:text-slate-900">
                      {selectedCertificate.game}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {isFarsi ? 'رنک / تیر اکانت:' : 'Rank Tier:'}
                    </span>
                    <span className="font-bold text-slate-950 dark:text-white print:text-slate-900">
                      {selectedCertificate.details?.rank || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {isFarsi ? 'پلتفرم:' : 'Platform:'}
                    </span>
                    <span className="font-bold text-slate-950 dark:text-white print:text-slate-900">
                      {selectedCertificate.details?.platform || 'N/A'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400 block">
                      {isFarsi ? 'تاریخ صدور گواهی:' : 'Issued Date:'}
                    </span>
                    <span className="font-bold text-cyan-600 dark:text-cyan-400 font-mono">
                      {selectedCertificate.createdAt}
                    </span>
                  </div>
                </div>

                {/* Price Ranges - Stunning representation */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Min price */}
                  <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-white/5 text-center">
                    <span className="text-5xs text-slate-500 dark:text-slate-400 font-bold block">
                      {isFarsi ? 'حداقل ارزش بازار (کف):' : 'MINIMUM FAIR PRICE:'}
                    </span>
                    <span className="text-sm font-bold text-rose-600 dark:text-rose-400 font-mono mt-1 block">
                      {formatCurrency(Math.round((selectedCertificate.assessedValueUsd || 0) * 0.9))}
                    </span>
                  </div>

                  {/* Avg price */}
                  <div className="bg-emerald-500/10 p-5 rounded-2xl border border-emerald-500/30 text-center transform scale-105 print:scale-100">
                    <span className="text-5xs text-emerald-600 dark:text-emerald-400 font-black block tracking-widest">
                      {isFarsi ? 'ارزش منصفانه تایید شده (کارشناسی):' : 'CERTIFIED VALUED PRICE:'}
                    </span>
                    <span className="text-md md:text-lg font-black text-slate-950 dark:text-white print:text-slate-900 font-mono mt-1 block">
                      {formatCurrency(selectedCertificate.assessedValueUsd || 0)}
                    </span>
                  </div>

                  {/* Max price */}
                  <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-white/5 text-center">
                    <span className="text-5xs text-slate-500 dark:text-slate-400 font-bold block">
                      {isFarsi ? 'حداکثر ارزش تخمینی:' : 'MAXIMUM WORTH:'}
                    </span>
                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 font-mono mt-1 block">
                      {formatCurrency(Math.round((selectedCertificate.assessedValueUsd || 0) * 1.1))}
                    </span>
                  </div>
                </div>

                {/* Technical specifications and values */}
                <div className="space-y-2 border-t border-slate-200 dark:border-white/10 print:border-slate-300 pt-5 text-right">
                  <span className="text-3xs font-black text-slate-700 dark:text-slate-300 block">
                    {isFarsi ? 'مشخصات فنی ثبت شده اکانت:' : 'Account Specifications & Parameters:'}
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-4xs text-slate-600 dark:text-slate-400 bg-slate-100/50 dark:bg-white/5 p-3 rounded-xl font-mono">
                    {selectedCertificate.details &&
                      Object.entries(selectedCertificate.details)
                        .filter(
                          ([key]) => !['platform', 'rank', 'screenshotUrlCount', 'hasVideoUploaded'].includes(key),
                        )
                        .map(([key, val]) => (
                          <div
                            key={key}
                            className="flex justify-between border-b border-slate-200/40 dark:border-white/5 pb-1"
                          >
                            <span className="font-bold text-slate-850 dark:text-slate-200">{String(val)}</span>
                            <span className="text-slate-500">{key}:</span>
                          </div>
                        ))}
                  </div>
                </div>

                {/* Admin/Specialist Comment block */}
                {selectedCertificate.adminComment && (
                  <div className="bg-emerald-500/5 p-3.5 rounded-xl border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-right">
                    <span className="font-black text-3xs block">
                      {isFarsi ? ' دیدگاه رسمی و توضیحات کارشناس:' : ' Specialist Official Review & Comments:'}
                    </span>
                    <p className="mt-1 text-4xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                      {selectedCertificate.adminComment}
                    </p>
                  </div>
                )}

                {/* Digital Verification Block */}
                <div className="border-t border-slate-200 dark:border-white/10 pt-4 flex justify-between items-center text-4xs text-slate-500 dark:text-slate-400 font-mono">
                  <span>DIGITALLY SIGNED & VERIFIED BY EXPERT</span>
                  <span>IRAN CALIBER SECURITY VAULT</span>
                </div>
              </div>

              {/* Action buttons (Print/Close) - Hidden in Print */}
              <div className="flex gap-4 justify-end pt-4 border-t border-white/5 print:hidden">
                <button
                  onClick={() => setSelectedCertificate(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer transition active:scale-95"
                >
                  {isFarsi ? 'بستن' : 'Close'}
                </button>
                <button
                  onClick={() => {
                    const printWindow = window.open('', '_blank');
                    if (!printWindow) {
                      window.print();
                      return;
                    }
                    const certHtml = `
                      <html>
                        <head>
                          <title>Appraisal Certificate #${selectedCertificate.id}</title>
                          <style>
                            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
                            body {
                              font-family: 'Inter', sans-serif;
                              direction: ${isFarsi ? 'rtl' : 'ltr'};
                              text-align: ${isFarsi ? 'right' : 'left'};
                              padding: 30px;
                              background: #ffffff;
                              color: #0f172a;
                            }
                          .certificate {
                            border: 4px double #10b981;
                            border-radius: 20px;
                            padding: 30px;
                            max-width: 750px;
                            margin: 0 auto;
                            position: relative;
                          }
                        .header {
                          border-bottom: 2px solid #f1f5f9;
                          padding-bottom: 15px;
                          margin-bottom: 20px;
                        }
                      .title {
                        font-size: 20px;
                        font-weight: 900;
                        margin: 0;
                      }
                      .subtitle {
                        font-size: 10px;
                        color: #64748b;
                        margin-top: 4px;
                        font-family: monospace;
                      }
                      .specs-grid {
                        display: grid;
                        grid-template-columns: repeat(4, 1fr);
                        gap: 12px;
                        background: #f8fafc;
                        border: 1px solid #e2e8f0;
                        padding: 12px;
                        border-radius: 12px;
                        margin-bottom: 20px;
                      }
                      .specs-grid div {
                        font-size: 11px;
                      }
                      .specs-grid span {
                        color: #64748b;
                        display: block;
                      }
                      .specs-grid strong {
                        color: #0f172a;
                        font-weight: 700;
                      }
                      .prices {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 12px;
                        margin-bottom: 20px;
                      }
                      .price-card {
                        background: #f1f5f9;
                        padding: 12px;
                        border-radius: 12px;
                        text-align: center;
                      }
                      .price-card.center {
                        background: #ecfdf5;
                        border: 2px solid #10b981;
                      }
                      .price-label {
                        font-size: 9px;
                        color: #047857;
                        font-weight: 700;
                      }
                      .price-value {
                        font-size: 16px;
                        font-weight: 900;
                        margin-top: 4px;
                        display: block;
                      }
                      .spec-row {
                        display: flex;
                        justify-content: space-between;
                        border-bottom: 1px solid #f1f5f9;
                        padding: 6px 0;
                        font-size: 11px;
                      }
                      .comments {
                        background: #f0fdf4;
                        border: 1px solid #bbf7d0;
                        padding: 12px;
                        border-radius: 12px;
                        margin-top: 15px;
                      }
                      .footer {
                        border-top: 1px solid #e2e8f0;
                        padding-top: 12px;
                        margin-top: 25px;
                        display: flex;
                        justify-content: space-between;
                        font-size: 9px;
                        color: #64748b;
                      }
                      </style>
                      </head>
                      <body>
                        <div class="certificate">
                          <div class="header">
                            <h1 class="title">${isFarsi ? 'گواهی رسمی کارشناسی و تخمین ارزش دیجیتال' : 'Official Digital Appraisal Certificate'}</h1>
                            <div class="subtitle">APPRAISAL ID: ${selectedCertificate.id} • DATE: ${selectedCertificate.createdAt}</div>
                          </div>
                        <div class="specs-grid">
                          <div>
                            <span>${isFarsi ? 'عنوان بازی:' : 'Game:'}</span>
                            <strong>${selectedCertificate.game}</strong>
                          </div>
                        <div>
                          <span>${isFarsi ? 'رنک / لول:' : 'Rank/Level:'}</span>
                          <strong>${selectedCertificate.details?.rank || selectedCertificate.details?.level || 'N/A'}</strong>
                        </div>
                      <div>
                        <span>${isFarsi ? 'پلتفرم:' : 'Platform:'}</span>
                        <strong>${selectedCertificate.details?.platform || 'N/A'}</strong>
                      </div>
                      <div>
                        <span>${isFarsi ? 'کارشناس صادرکننده:' : 'Issued By:'}</span>
                        <strong>IranAccount Expert Team</strong>
                      </div>
                      </div>
                      <div class="prices">
                        <div class="price-card">
                          <span class="price-label">${isFarsi ? 'حداقل ارزش (کف قیمت):' : 'MIN WORTH:'}</span>
                          <strong class="price-value" style="color: #ef4444;">${formatCurrency(Math.round((selectedCertificate.assessedValueUsd || 0) * 0.9))}</strong>
                        </div>
                      <div class="price-card center">
                        <span class="price-label">${isFarsi ? 'ارزش کارشناسی شده منصفانه:' : 'CERTIFIED VALUE:'}</span>
                        <strong class="price-value" style="color: #047857;">${formatCurrency(selectedCertificate.assessedValueUsd || 0)}</strong>
                      </div>
                      <div class="price-card">
                        <span class="price-label">${isFarsi ? 'حداکثر ارزش (سقف قیمت):' : 'MAX WORTH:'}</span>
                        <strong class="price-value" style="color: #10b981;">${formatCurrency(Math.round((selectedCertificate.assessedValueUsd || 0) * 1.1))}</strong>
                      </div>
                      </div>
                      <div style="margin-top: 15px;">
                        <h4 style="margin: 0 0 10px 0;">${isFarsi ? 'جزییات و متغیرهای کارشناسی شده:' : 'Appraised Specifications:'}</h4>
                        ${
                          selectedCertificate.details
                          ? Object.entries(selectedCertificate.details)
                          .filter(([key]) => !['platform', 'rank', 'level', 'screenshotUrlCount', 'hasVideoUploaded'].includes(key))
                          .map(
                          ([key, val]) => `
                          <div class="spec-row">
                            <span>${key}:</span>
                            <strong>${String(val)}</strong>
                          </div>
 `,
         )
         .join('')
     : ''
   }
   </div>
   ${
     selectedCertificate.adminComment
     ? `
     <div class="comments">
       <strong style="font-size: 11px;">${isFarsi ? 'دیدگاه رسمی و توضیحات کارشناس:' : 'Official Comment:'}</strong>
       <p style="margin: 5px 0 0 0; font-size: 11px; line-height: 1.5;">${selectedCertificate.adminComment}</p>
     </div>
 `
     : ''
   }
   <div class="footer">
     <span>DIGITALLY SIGNED & VERIFIED BY IRANACCOUNT APPRAISAL VAULT</span>
     <span>SECURE REPORT SYSTEMS</span>
   </div>
   </div>
   <script> window.onload = function() {
       window.print();
       setTimeout(() => { window.close(); }, 500);
     };
   </script>
   </body>
   </html>
 `;
                    printWindow.document.write(certHtml);
                    printWindow.document.close();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs cursor-pointer transition active:scale-95 flex items-center gap-1.5 shadow-lg"
                >
                  <Printer className="h-4.5 w-4.5" />
                  <span>{isFarsi ? 'چاپ و دانلود گواهی رسمی (PDF)' : 'Print / Save PDF'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
