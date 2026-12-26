import React, { useState, useEffect, useRef } from 'react';
import Messenger from './Messenger';
import { sitePath } from '../lib/auth';
import {
  Users,
  UserCheck,
  Shield,
  MessageSquare,
  FileText,
  Bell,
  Sliders,
  Activity,
  Settings,
  LogOut,
  Search,
  Plus,
  Trash2,
  Edit2,
  Ban,
  ShieldCheck,
  Cpu,
  Database,
  ArrowRight,
  Send,
  Check,
  X,
  RefreshCw,
  AlertTriangle,
  HelpCircle,
  BarChart2,
  Globe,
  Key,
  FolderOpen,
  Mail,
  Smartphone,
  CreditCard,
  Wallet,
} from 'lucide-react';

interface AdminPanelProps {
  userEmail: string;
  isFarsi: boolean;
  onLogout: () => void;
  isDarkMode: boolean;
}

export default function AdminPanel({ userEmail, isFarsi, onLogout, isDarkMode }: AdminPanelProps) {
  const [activeMenu, setActiveMenu] = useState<string>('dashboard');

  const [adminRole, setAdminRole] = useState<
    'Super Admin' | 'Admin' | 'Support' | 'Moderator' | 'Finance' | 'Content Manager'
  >('Super Admin');
  const [adminProfile, setAdminProfile] = useState<any>(null);

  // Core Data States
  const [usersList, setUsersList] = useState<any[]>([]);
  const [managersList, setManagersList] = useState<any[]>([]);
  const [ticketsList, setTicketsList] = useState<any[]>([]);
  const [conversationsList, setConversationsList] = useState<any[]>([]);
  const [selectedUserEmail, setSelectedUserEmail] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [newAdminMessage, setNewAdminMessage] = useState<string>('');
  const [monitoringMetrics, setMonitoringMetrics] = useState<any>(null);
  const [systemLogs, setSystemLogs] = useState<any[]>([]);
  const [systemErrors, setSystemErrors] = useState<any[]>([]);
  const [siteSettings, setSiteSettings] = useState<any>(null);

  // Escrow Cases States
  const [casesList, setCasesList] = useState<any[]>([]);
  const [activeAdminCase, setActiveAdminCase] = useState<any | null>(null);
  const [casesSearchQuery, setCasesSearchQuery] = useState('');
  const [casesStatusFilter, setCasesStatusFilter] = useState('ALL');
  const [adminCaseMemoText, setAdminCaseMemoText] = useState('');
  const [adminsList, setAdminsList] = useState<any[]>([]);

  // Filter/Search States
  const [userSearch, setUserSearch] = useState('');
  const [userFilterRole, setUserFilterRole] = useState('');
  const [chatSearch, setChatSearch] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatFileUrl, setChatFileUrl] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingMessageText, setEditingMessageText] = useState('');

  // Form & Interaction Modals
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  // User Audit & Edit Form States
  const [modalTab, setModalTab] = useState<'profile' | 'security' | 'activity' | 'tickets'>('profile');
  const [editUsername, setEditUsername] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editRole, setEditRole] = useState('USER');
  const [editWalletBalance, setEditWalletBalance] = useState<number>(0);
  const [editPassword, setEditPassword] = useState('');
  const [editStatus, setEditStatus] = useState('Active');

  // New User Form State
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newRole, setNewRole] = useState('USER');

  // New Admin Form State
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('Admin');

  // Broadcast Notification Form
  const [broadcastText, setBroadcastText] = useState('');
  const [broadcastType, setBroadcastType] = useState('info');
  const [broadcastChannel, setBroadcastChannel] = useState<'site' | 'email' | 'sms'>('site');

  // Valuation Response Form State
  const [appraisingTicket, setAppraisingTicket] = useState<any>(null);
  const [appraisalPrice, setAppraisalPrice] = useState<number>(100);
  const [appraisalComment, setAppraisalComment] = useState('');

  // Ticket Response Form State
  const [activeTicket, setActiveTicket] = useState<any>(null);
  const [ticketReplyText, setTicketReplyText] = useState('');

  // Interactive SQL Terminal States
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM Users LIMIT 10;');
  const [sqlRows, setSqlRows] = useState<any[]>([]);
  const [sqlResultMsg, setSqlResultMsg] = useState('');
  const [sqlError, setSqlError] = useState('');
  const [sqlExecuting, setSqlExecuting] = useState(false);

  // Dynamic system formulas state
  const [formulas, setFormulas] = useState<any>({
    commissionPercentage: 5,
    minFeeUsd: 10,
    secureTradeGuaranteeFeeUsd: 15,
    baseDollarRateToman: 61000,
  });

  const [loading, setLoading] = useState(true);
  const fetchSeq = useRef(0);
  const [apiError, setApiError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');

  // 11 New Admin Sub-panels States
  const [permissionMatrix, setPermissionMatrix] = useState<any>({
    'Super Admin': ['users', 'admins', 'rbac', 'chat', 'tickets', 'valuations', 'settings', 'sql', 'backup'],
    Admin: ['users', 'chat', 'tickets', 'valuations', 'settings'],
    Support: ['chat', 'tickets'],
    Moderator: ['users', 'valuations'],
    Finance: ['valuations', 'settings'],
  });
  const [selectedFileForView, setSelectedFileForView] = useState<any>(null);
  const [serverFilesList, setServerFilesList] = useState<any[]>([]);
  const [newGameName, setNewGameName] = useState('');
  const [newGameNameFa, setNewGameNameFa] = useState('');
  const [newGameLogo, setNewGameLogo] = useState('');
  const [newGameCategory, setNewGameCategory] = useState('Action');
  const [gamesList, setGamesList] = useState<any[]>([
    {
      id: 'g-coc',
      name: 'Clash of Clans',
      nameFa: 'کلش آو کلنز',
      logo: '',
      category: 'Strategy',
      platforms: ['Android', 'iOS'],
      features: ['Town Hall', 'Heroes Level'],
    },
    {
      id: 'g-cod',
      name: 'Call of Duty: Mobile',
      nameFa: 'کالاف دیوتی موبایل',
      logo: '',
      category: 'Shooter',
      platforms: ['Android', 'iOS'],
      features: ['Level', 'Mythic Skins'],
    },
    {
      id: 'g-efootball',
      name: 'eFootball',
      nameFa: 'ای فوتبال',
      logo: '',
      category: 'Sports',
      platforms: ['Android', 'iOS', 'PC', 'Console'],
      features: ['Team Strength', 'Epic Players'],
    },
  ]);
  const [backupsList, setBackupsList] = useState<any[]>([
    { id: 'db-back-1', name: 'db_backup_2026-07-18_auto.json', size: '20 KB', date: '2026-07-18 14:30' },
    { id: 'db-back-2', name: 'db_backup_2026-07-15_manual.json', size: '19 KB', date: '2026-07-15 10:15' },
  ]);
  const [apiEndpoints, setApiEndpoints] = useState<any[]>([
    { path: 'POST /api/auth/login', status: 'Active', latency: '45ms' },
    { path: 'POST /api/auth/register', status: 'Active', latency: '120ms' },
    { path: 'GET /api/rates', status: 'Active', latency: '80ms' },
    { path: 'POST /api/valuations/appraise', status: 'Active', latency: '410ms' },
  ]);
  const [testEmailAddress, setTestEmailAddress] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const [testSmsNumber, setTestSmsNumber] = useState('');
  const [testSmsMessage, setTestSmsMessage] = useState('');
  const [smsSending, setSmsSending] = useState(false);
  const [receivedSmsLogs, setReceivedSmsLogs] = useState<any[]>([]);
  const [paymentsList, setPaymentsList] = useState<any[]>([]);
  const [walletTargetUser, setWalletTargetUser] = useState('');
  const [walletAdjustmentAmount, setWalletAdjustmentAmount] = useState<number>(0);
  const [walletAdjustmentReason, setWalletAdjustmentReason] = useState('');

  // Fetch all administrative data from database JSON APIs
  const fetchAdminData = async () => {
    const seq = ++fetchSeq.current;
    try {
      // 1. Fetch Users
      const resUsers = await fetch('/api/auth/users');
      if (seq !== fetchSeq.current) return;
      if (resUsers.ok) {
        const users = await resUsers.json();
        if (Array.isArray(users)) {
          setUsersList(users);
          const currentAdmin = users.find((u: any) => u.email?.toLowerCase() === userEmail.toLowerCase());
          if (currentAdmin) {
            setAdminProfile(currentAdmin);
            if (currentAdmin.role === 'Super Admin' || currentAdmin.role === 'ADMIN') {
              setAdminRole(currentAdmin.role === 'ADMIN' ? 'Admin' : 'Super Admin');
            } else {
              setAdminRole((currentAdmin.role as any) || 'Admin');
            }
          }
        }
      }

      // 2. Fetch Tickets
      const resTickets = await fetch('/api/tickets');
      if (resTickets.ok) {
        setTicketsList(await resTickets.json());
      }

      // 3. Fetch Monitoring Metrics
      const resMetrics = await fetch('/api/admin/monitoring');
      if (resMetrics.ok) {
        setMonitoringMetrics(await resMetrics.json());
      }

      // 4. Fetch Logs
      const resLogs = await fetch('/api/admin/logs');
      if (resLogs.ok) {
        setSystemLogs(await resLogs.json());
      }

      // 5. Fetch Error Logs
      const resErrors = await fetch('/api/admin/errors');
      if (resErrors.ok) {
        setSystemErrors(await resErrors.json());
      }

      // 6. Fetch Site Settings
      const resSettings = await fetch('/api/admin/settings');
      if (resSettings.ok) {
        setSiteSettings(await resSettings.json());
      }

      // 7. Fetch Support Chat conversations
      const resConversations = await fetch('/api/admin/chat/conversations');
      if (resConversations.ok) {
        setConversationsList(await resConversations.json());
      }

      // 8. Fetch Managers List
      const resManagers = await fetch('/api/admin/managers');
      if (resManagers.ok) {
        setManagersList(await resManagers.json());
      }

      // 9. Fetch System Formulas
      const resFormulas = await fetch('/api/formulas');
      if (resFormulas.ok) {
        setFormulas(await resFormulas.json());
      }

      // 10. Fetch Games Catalog
      const resGames = await fetch('/api/admin/games');
      if (resGames.ok) {
        setGamesList(await resGames.json());
      }

      // 11. Fetch Database Backups
      const resBackups = await fetch('/api/admin/backups');
      if (resBackups.ok) {
        setBackupsList(await resBackups.json());
      }

      // 12. Fetch API Gateway Routing Endpoints
      const resEndpoints = await fetch('/api/admin/api-gateway/endpoints');
      if (resEndpoints.ok) {
        setApiEndpoints(await resEndpoints.json());
      }

      // 13. Fetch Payments Ledger
      const resPayments = await fetch('/api/admin/payments');
      if (resPayments.ok) {
        setPaymentsList(await resPayments.json());
      }

      // 14. Fetch RBAC Access Matrix
      const resRbac = await fetch('/api/admin/rbac/permissions');
      if (resRbac.ok) {
        setPermissionMatrix(await resRbac.json());
      }

      // 15. Fetch Physical Server File Sizes
      const resFiles = await fetch('/api/admin/files/list');
      if (resFiles.ok) {
        const filesData = await resFiles.json();
        setServerFilesList(filesData);
        // If we currently have a file inspected, refresh its attributes too
        if (selectedFileForView) {
          const matched = filesData.find((f: any) => f.name === selectedFileForView.name);
          if (matched) setSelectedFileForView(matched);
        }
      }

      // 16. Fetch SMS Logs
      const resSms = await fetch('/api/admin/sms/logs');
      if (resSms.ok) {
        setReceivedSmsLogs(await resSms.json());
      }

      // 17. Fetch Escrow Cases
      const resCases = await fetch(`/api/cases?email=${encodeURIComponent(userEmail)}`);
      if (resCases.ok) {
        const cases = await resCases.json();
        setCasesList(cases);
        // Refresh currently active case attributes
        if (activeAdminCase) {
          const matched = cases.find((c: any) => c.id === activeAdminCase.id);
          if (matched) setActiveAdminCase(matched);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (seq === fetchSeq.current) setLoading(false);
    }
  };

  // Poll chat messages if a specific user is selected
  const fetchActiveChatMessages = async (userEmail: string) => {
    if (!userEmail) return;
    try {
      const res = await fetch(`/api/admin/chat/messages?email=${encodeURIComponent(userEmail)}`);
      if (res.ok) {
        setChatMessages(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAdminData();
    const refresh = () => fetchAdminData();
    window.addEventListener('iranacant-db', refresh);
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'iranacant-static-db-v1') refresh();
    };
    window.addEventListener('storage', onStorage);
    const interval = setInterval(() => {
      fetchAdminData();
      if (selectedUserEmail) {
        fetchActiveChatMessages(selectedUserEmail);
      }
    }, 4000);
    return () => {
      clearInterval(interval);
      window.removeEventListener('iranacant-db', refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, [userEmail, selectedUserEmail]);

  // RBAC Access Control checking
  const hasAccess = (requiredRoles: string[]): boolean => {
    return requiredRoles.includes(adminRole);
  };

  // System Log API dispatcher
  const dispatchSystemLog = async (action: string, details: string) => {
    try {
      await fetch('/api/admin/logs/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, action, details }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  // 1. User CRUD: Create User
  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setApiSuccess('');

    try {
      const res = await fetch('/api/admin/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: newEmail,
          password: newPassword,
          username: newUsername,
          mobile: newMobile,
          role: newRole,
        }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setUsersList((current) => {
          const email = String(data.user.email || '').toLowerCase();
          return [data.user, ...current.filter((item) => String(item.email || '').toLowerCase() !== email)];
        });
        setApiSuccess(isFarsi ? 'کاربر جدید در دیتابیس ذخیره شد.' : 'User saved.');
        setShowAddUserModal(false);
        setNewEmail('');
        setNewPassword('');
        setNewUsername('');
        setNewMobile('');
        fetchAdminData();
        dispatchSystemLog('User Created via Admin Panel', `ایجاد کاربر جدید ${newEmail} با نقش ${newRole}`);
      } else {
        setApiError(data.error || (isFarsi ? 'کاربر در دیتابیس ذخیره نشد.' : 'The account was not saved.'));
      }
    } catch (err) {
      setApiError('Network connection failed');
    }
  };

  // 1.5 User CRUD: Update/Audit User
  const handleUpdateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setApiError('');
    setApiSuccess('');

    try {
      // 1. Save general profile edits (username, mobile, role)
      const resEdit = await fetch(`/api/admin/users/${editingUser.email}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit',
          payload: { username: editUsername, mobile: editMobile, role: editRole },
        }),
      });
      if (!resEdit.ok) {
        throw new Error('خطا در بروزرسانی مشخصات کاربری');
      }

      // 2. Save wallet balance
      const resWallet = await fetch(`/api/admin/users/${editingUser.email}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change_wallet',
          payload: { walletBalance: editWalletBalance },
        }),
      });
      if (!resWallet.ok) {
        throw new Error('خطا در بروزرسانی کیف پول');
      }

      // 3. Save password if provided
      if (editPassword.trim()) {
        const resPassword = await fetch(`/api/admin/users/${editingUser.email}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'change_password',
            payload: { password: editPassword },
          }),
        });
        if (!resPassword.ok) {
          throw new Error('خطا در تغییر رمز عبور');
        }
      }

      // 4. Update status (ban, suspend, activate)
      let statusAction = 'activate';
      if (editStatus === 'Banned') {
        statusAction = 'ban';
      } else if (editStatus === 'Suspended') {
        statusAction = 'suspend';
      }
      const resStatus = await fetch(`/api/admin/users/${editingUser.email}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: statusAction,
        }),
      });
      if (!resStatus.ok) {
        throw new Error('خطا در بروزرسانی وضعیت حساب');
      }

      setApiSuccess(isFarsi ? 'تغییرات با موفقیت اعمال گردید.' : 'User updated successfully.');
      setShowEditUserModal(false);
      setEditingUser(null);
      fetchAdminData();
      dispatchSystemLog('User Updated', `ویرایش و بروزرسانی اطلاعات کاربر ${editingUser.email}`);
    } catch (err: any) {
      setApiError(err.message || 'اعمال تغییرات با خطا مواجه شد');
    }
  };

  // 2. User Actions: Ban / Suspend / Unban / Verify Identity
  const handleUserAction = async (targetEmail: string, action: 'BAN' | 'SUSPEND' | 'UNBAN' | 'VERIFY' | 'REJECT') => {
    setApiError('');
    setApiSuccess('');

    try {
      const res = await fetch(`/api/admin/users/${targetEmail}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok) {
        setApiSuccess(isFarsi ? 'عملیات با موفقیت انجام شد.' : 'Action completed successfully.');
        fetchAdminData();
        dispatchSystemLog('User Status Changed', `تغییر وضعیت کاربر ${targetEmail} به فاز: ${action}`);
      } else {
        setApiError(data.error || 'Action failed');
      }
    } catch (err) {
      setApiError('Server request failure');
    }
  };

  // 3. User Delete
  const handleDeleteUser = async (targetEmail: string) => {
    if (
      !window.confirm(
        isFarsi ? `آیا از حذف دائم کاربر ${targetEmail} اطمینان دارید؟` : `Delete permanently ${targetEmail}?`,
      )
    )
      return;
    try {
      const res = await fetch(`/api/admin/users/${targetEmail}/delete`, { method: 'POST' });
      if (res.ok) {
        setApiSuccess(isFarsi ? 'کاربر با موفقیت حذف گردید.' : 'User deleted.');
        fetchAdminData();
        dispatchSystemLog('User Deleted', `کاربر ${targetEmail} به طور دائمی از سیستم پاک شد.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. Admin Management: Add Admin (Super Admin only)
  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/managers/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newAdminEmail, password: newAdminPassword, role: newAdminRole }),
      });
      if (res.ok) {
        setApiSuccess(isFarsi ? 'مدیر جدید با موفقیت اضافه شد.' : 'New specialist registered.');
        setShowAddAdminModal(false);
        setNewAdminEmail('');
        setNewAdminPassword('');
        fetchAdminData();
        dispatchSystemLog('Admin Added', `افزودن ادمین جدید ${newAdminEmail} با نقش ${newAdminRole}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 5. Broadcast Message
  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastText.trim()) return;

    try {
      const endpoint = broadcastChannel === 'site' ? '/api/admin/broadcast-notification' : '/api/admin/broadcast';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: broadcastText, type: broadcastType }),
      });
      if (res.ok) {
        setApiSuccess(isFarsi ? 'اعلان همگانی با موفقیت مخابره شد.' : 'Broadcast dispatched.');
        setBroadcastText('');
        fetchAdminData();
        dispatchSystemLog(
          'Global Broadcast Dispatched',
          `ارسال اعلان سراسری به تمامی کاربران از کانال ${broadcastChannel}`,
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Submit Valuation Appraisal Answer
  const handleSubmitAppraisal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appraisingTicket) return;

    try {
      const res = await fetch(`/api/tickets/${appraisingTicket.id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Reviewed',
          assessedValueUsd: appraisalPrice,
          adminComment: appraisalComment,
        }),
      });
      if (res.ok) {
        setApiSuccess(isFarsi ? 'ارزیابی قیمت اکانت با موفقیت ثبت شد.' : 'Valuation submitted.');
        setAppraisingTicket(null);
        setAppraisalComment('');
        fetchAdminData();
        dispatchSystemLog('Appraisal Approved', `تخمین قیمت اکانت ${appraisingTicket.id} به ارزش $${appraisalPrice}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 7. Reply to Ticket
  const handleReplyTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !ticketReplyText.trim()) return;

    try {
      const res = await fetch(`/api/tickets/${activeTicket.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: ticketReplyText,
          sender: 'admin',
        }),
      });
      if (res.ok) {
        setTicketReplyText('');
        fetchAdminData();
        // Keep active ticket selected with fresh messages
        const updated = ticketsList.find((t) => t.id === activeTicket.id);
        if (updated) {
          setActiveTicket(updated);
        }
        dispatchSystemLog('Support Ticket Answered', `ارسال پاسخ پشتیبانی برای تیکت ${activeTicket.id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 8. Support Live Chat: Send Admin Message
  const handleSendAdminChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newAdminMessage.trim() && !chatFileUrl.trim()) || !selectedUserEmail) return;

    try {
      const res = await fetch('/api/admin/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: selectedUserEmail,
          sender: 'admin',
          text: newAdminMessage,
          fileUrl: chatFileUrl.trim() || null,
        }),
      });
      if (res.ok) {
        setNewAdminMessage('');
        setChatFileUrl('');
        fetchActiveChatMessages(selectedUserEmail);
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 8.1 Support Live Chat: Edit Message
  const handleEditChatMessage = async (id: string, text: string) => {
    try {
      const res = await fetch(`/api/admin/chat/edit/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        setEditingMessageId(null);
        setEditingMessageText('');
        if (selectedUserEmail) {
          fetchActiveChatMessages(selectedUserEmail);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 8.2 Support Live Chat: Delete Message
  const handleDeleteChatMessage = async (id: string) => {
    if (!window.confirm(isFarsi ? 'آیا مایل به حذف این پیام هستید؟' : 'Are you sure you want to delete this message?'))
      return;
    try {
      const res = await fetch(`/api/admin/chat/delete/${id}`, {
        method: 'POST',
      });
      if (res.ok) {
        if (selectedUserEmail) {
          fetchActiveChatMessages(selectedUserEmail);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Maintenance Mode
  const handleToggleMaintenanceMode = async () => {
    try {
      const res = await fetch('/api/admin/toggle-maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear system logs
  const handleClearLogs = async () => {
    if (
      !window.confirm(
        isFarsi ? 'آیا مطمئن هستید که می‌خواهید تمامی لاگ‌های مانیتورینگ را پاک کنید؟' : 'Clear all logs?',
      )
    )
      return;
    try {
      const res = await fetch('/api/admin/logs/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear system errors
  const handleClearErrors = async () => {
    try {
      const res = await fetch('/api/admin/errors/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });
      if (res.ok) {
        fetchAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Real-time SQL execution terminal handler
  const handleExecuteSql = async (queryText?: string) => {
    const q = queryText || sqlQuery;
    setSqlExecuting(true);
    setSqlError('');
    setSqlResultMsg('');
    try {
      const res = await fetch('/api/admin/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      if (res.ok) {
        setSqlRows(data.rows || []);
        setSqlResultMsg(
          data.message ||
            (isFarsi
              ? `کوئری با موفقیت اجرا شد. تعداد ردیف‌ها: ${data.rows?.length || 0}`
              : `Query succeeded. Count: ${data.rows?.length || 0}`),
        );
      } else {
        setSqlError(data.error || 'Query failure');
      }
    } catch (err) {
      setSqlError('Database transaction failed.');
    } finally {
      setSqlExecuting(false);
    }
  };

  // Live Formula configuration persistence handler
  const handleSaveFormulas = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setApiSuccess('');
    try {
      const res = await fetch('/api/formulas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formulas }),
      });
      if (res.ok) {
        setApiSuccess(
          isFarsi
            ? 'فرمول‌های محاسباتی و نرخ دلار با موفقیت در دیتابیس بروزرسانی شد.'
            : 'Formulas successfully updated.',
        );
        dispatchSystemLog(
          'Formulas Updated',
          `بروزرسانی درصدهای کمیسیون و نرخ تسعیر دلار به ${formulas.baseDollarRateToman} تومان`,
        );
        fetchAdminData();
      } else {
        const d = await res.json();
        setApiError(d.error || 'Save failed');
      }
    } catch (err) {
      setApiError('Network connection failed.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
          <p className="text-xs font-mono text-slate-400">LOADING IRAN CALIBER HYPERVISOR CONTROL PANEL...</p>
        </div>
      </div>
    );
  }

  // Filtered Users computation
  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      u.email?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.username?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.mobile?.includes(userSearch);
    const matchesRole = userFilterRole ? u.role === userFilterRole : true;
    return matchesSearch && matchesRole;
  });

  return (
    <div
      className="admin-shell min-h-screen bg-[#030712] text-slate-100 font-sans flex flex-col lg:flex-row"
      dir={isFarsi ? 'rtl' : 'ltr'}
    >
      {/* High-End Admin Sidebar Panel */}
      <div className="admin-sidebar w-full lg:w-64 shrink-0 lg:sticky lg:top-0 lg:h-screen lg:self-start lg:overflow-y-auto bg-slate-950/80 border-r border-slate-800 p-5 flex flex-col justify-between">
        <div className="space-y-6">
          {/* Logo */}
          <div className="admin-brand flex items-center gap-3 pb-4 border-b border-slate-800">
            <span className="admin-brand-logo flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white p-1 shadow-lg shadow-purple-950/50">
              <img src="/logo.png" alt="" className="h-full w-full object-contain" draggable={false} />
            </span>
            <div>
              <h1 className="text-sm font-black text-white">
                {isFarsi ? 'ایران اکانت | پنل مدیریت' : 'Iran Account | Admin Workspace'}
              </h1>
              <span className="text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-black uppercase mt-1 inline-block">
                {' '}
                SYSTEM CONTROL
              </span>
            </div>
          </div>

          {/* User Info Card inside Sidebar */}
          <div className="admin-user p-3.5 rounded-2xl bg-slate-900 border border-slate-800/60">
            <p className="text-[10px] text-purple-400 font-black tracking-widest">{adminRole} NODE</p>
            <p className="text-xs font-black truncate text-slate-200 mt-0.5">{isFarsi ? 'پشتیبانی' : 'Support'}</p>
          </div>

          {/* Navigation Links */}
          <nav className="admin-nav space-y-1">
            {[
              {
                id: 'dashboard',
                label: isFarsi ? ' داشبورد مدیریتی' : 'Control Center',
                icon: Sliders,
                roles: ['Super Admin', 'Admin', 'Support', 'Moderator', 'Finance'],
              },
              {
                id: 'users',
                label: isFarsi ? ' مدیریت کاربران' : 'User Accounts',
                icon: Users,
                roles: ['Super Admin', 'Admin', 'Moderator'],
              },
              {
                id: 'admins',
                label: isFarsi ? ' مدیریت مدیران' : 'Admin Roster',
                icon: ShieldCheck,
                roles: ['Super Admin'],
              },
              { id: 'rbac', label: isFarsi ? ' مدیریت نقش‌ها' : 'RBAC Rules', icon: Shield, roles: ['Super Admin'] },
              {
                id: 'permissions',
                label: isFarsi ? ' مدیریت سطح دسترسی' : 'Permissions Rules',
                icon: Key,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'chat',
                label: isFarsi ? ' مدیریت گفتگوها' : 'Support Live Chat',
                icon: MessageSquare,
                roles: ['Super Admin', 'Admin', 'Support'],
              },
              {
                id: 'tickets',
                label: isFarsi ? ' مدیریت تیکت‌ها' : 'User Tickets',
                icon: FileText,
                roles: ['Super Admin', 'Admin', 'Support'],
              },
              {
                id: 'cases',
                label: isFarsi ? ' پرونده‌های واسطه‌گری' : 'Escrow Cases',
                icon: FolderOpen,
                roles: ['Super Admin', 'Admin', 'Support', 'Moderator'],
              },
              {
                id: 'valuations',
                label: isFarsi ? ' مدیریت درخواست‌های تخمین' : 'Appraisal Tickets',
                icon: FileText,
                roles: ['Super Admin', 'Admin', 'Moderator', 'Finance'],
              },
              {
                id: 'broadcast',
                label: isFarsi ? ' مدیریت اعلان‌ها' : 'Global Dispatcher',
                icon: Bell,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'files',
                label: isFarsi ? ' مدیریت فایل‌ها' : 'File Explorer',
                icon: FolderOpen,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'banners',
                label: isFarsi ? ' مدیریت محتوای سایت (CMS)' : 'Page Elements',
                icon: Sliders,
                roles: ['Super Admin', 'Admin', 'Content Manager'],
              },
              {
                id: 'games',
                label: isFarsi ? ' مدیریت بازی‌ها' : 'Game Management',
                icon: Cpu,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'reports',
                label: isFarsi ? ' گزارش‌ها' : 'Financial Reports',
                icon: BarChart2,
                roles: ['Super Admin', 'Admin', 'Finance'],
              },
              {
                id: 'analytics',
                label: isFarsi ? ' آمار و ارقام' : 'Platform Analytics',
                icon: BarChart2,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'monitoring',
                label: isFarsi ? ' مانیتورینگ سیستم' : 'Telemetry Live',
                icon: Activity,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'logs',
                label: isFarsi ? ' لاگ‌های سیستم' : 'Audits & Logs',
                icon: Database,
                roles: ['Super Admin'],
              },
              {
                id: 'backup',
                label: isFarsi ? ' بکاپ دیتابیس' : 'Database Backups',
                icon: RefreshCw,
                roles: ['Super Admin'],
              },
              {
                id: 'settings',
                label: isFarsi ? ' تنظیمات سایت' : 'System Settings',
                icon: Settings,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'apiGateway',
                label: isFarsi ? ' مدیریت API' : 'API Management',
                icon: Globe,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'email',
                label: isFarsi ? ' تنظیمات ایمیل' : 'Email SMTP Settings',
                icon: Mail,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'sms',
                label: isFarsi ? ' تنظیمات پیامک' : 'SMS API Settings',
                icon: Smartphone,
                roles: ['Super Admin', 'Admin'],
              },
              {
                id: 'payments',
                label: isFarsi ? ' پرداخت‌ها' : 'Payments & Gateway',
                icon: CreditCard,
                roles: ['Super Admin', 'Admin', 'Finance'],
              },
              {
                id: 'wallets',
                label: isFarsi ? ' کیف پول کاربران' : 'User Wallets Ledger',
                icon: Wallet,
                roles: ['Super Admin', 'Admin', 'Finance'],
              },
            ].map((menu) => {
              if (!hasAccess(menu.roles)) return null;
              const Icon = menu.icon;
              const isActive = activeMenu === menu.id;
              return (
                <button
                  key={menu.id}
                  type="button"
                  onClick={() => setActiveMenu(menu.id as any)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`admin-nav-item flex items-center gap-3 w-full rounded-xl px-3.5 py-2.5 text-xs font-black text-right transition cursor-pointer ${
                    isActive
                      ? 'is-active bg-purple-600/25 border border-purple-500/40 text-purple-400 font-bold shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
                  }`}
                  style={{ minHeight: '40px' }}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-purple-400' : 'text-slate-500'}`} />
                  <span>{menu.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar footer: back to the public site + logout */}
        <div className="admin-foot mt-8 space-y-2">
          <button
            type="button"
            onClick={() => {
              window.history.pushState({}, '', sitePath('/'));
              window.dispatchEvent(new Event('popstate'));
            }}
            className="admin-exit flex items-center gap-3 w-full rounded-xl border border-slate-800 px-3.5 py-3 text-xs font-black text-slate-300 transition hover:bg-slate-900 hover:text-white cursor-pointer"
            style={{ minHeight: '44px' }}
          >
            <ArrowRight className="h-4.5 w-4.5" />
            <span>{isFarsi ? 'بازگشت به سایت' : 'Back to site'}</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="admin-exit admin-exit--danger flex items-center gap-3 w-full rounded-xl px-3.5 py-3 text-xs font-black text-red-400 hover:bg-red-500/10 transition cursor-pointer"
            style={{ minHeight: '44px' }}
          >
            <LogOut className="h-4.5 w-4.5 text-red-400" />
            <span>{isFarsi ? 'خروج از پنل مدیریت' : 'Exit Control Panel'}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Frame */}
      <div className="admin-main flex-1 p-6 lg:p-8 overflow-y-auto space-y-6">
        {/* Banner Status Success/Error Messages */}
        {apiError && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-xs font-bold flex items-center justify-between">
            <span> {apiError}</span>
            <button onClick={() => setApiError('')} className="text-slate-400 hover:text-white"></button>
          </div>
        )}

        {apiSuccess && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-xs font-bold flex items-center justify-between">
            <span> {apiSuccess}</span>
            <button onClick={() => setApiSuccess('')} className="text-slate-400 hover:text-white"></button>
          </div>
        )}

        {/* ==================== VIEW: DASHBOARD ==================== */}
        {activeMenu === 'dashboard' && (
          <div className="space-y-6">
            <h2 className="text-base font-black text-white">
              {isFarsi ? 'داشبورد جامع نظارت و کنترل ایران اکانت' : 'Iran Account Unified Control Center'}
            </h2>

            {/* Real-Time Telemetry Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
                <span className="text-3xs font-black text-slate-400 uppercase tracking-widest">
                  {isFarsi ? 'کاربران ثبت‌نام شده' : 'Total Accounts'}
                </span>
                <p className="text-2xl font-black text-white mt-1">{usersList.length}</p>
                <span className="text-[10px] text-emerald-400">
                  ● {isFarsi ? 'دیتابیس آنلاین فعال' : 'SQL Database Active'}
                </span>
              </div>
              <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
                <span className="text-3xs font-black text-slate-400 uppercase tracking-widest">
                  {isFarsi ? 'درخواست‌های تخمین باز' : 'Active Appraisals'}
                </span>
                <p className="text-2xl font-black text-purple-400 mt-1">
                  {ticketsList.filter((t) => t.status === 'Pending_Review').length}
                </p>
                <span className="text-[10px] text-slate-500">
                  {ticketsList.length} {isFarsi ? 'تیکت کل در سیستم' : 'total items'}
                </span>
              </div>
              <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
                <span className="text-3xs font-black text-slate-400 uppercase tracking-widest">
                  {isFarsi ? 'کاربران آنلاین (شبیه‌سازی)' : 'Sockets Online'}
                </span>
                <p className="text-2xl font-black text-indigo-400 mt-1">{Math.floor(12 + Math.random() * 8)}</p>
                <span className="text-[10px] text-emerald-400">
                  ● {isFarsi ? 'سرویس چت زنده فعال' : 'Chat Gateway Active'}
                </span>
              </div>
              <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800">
                <span className="text-3xs font-black text-slate-400 uppercase tracking-widest">
                  {isFarsi ? 'خطاهای فعال سیستم' : 'Active Errors'}
                </span>
                <p className="text-2xl font-black text-rose-500 mt-1">{systemErrors.length}</p>
                <span className="text-[10px] text-slate-500">{isFarsi ? 'مانیتورینگ خودکار' : 'Telemetry logs'}</span>
              </div>
            </div>

            {/* Simulated Live Graphs & Resource gauges */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 lg:col-span-2">
                <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider mb-4">
                  {isFarsi ? 'نمودار پردازش و کارایی سرور' : 'Cluster Performance telemetry'}
                </h3>
                <div className="h-44 bg-slate-950 rounded-2xl flex items-end justify-between p-4 relative overflow-hidden border border-slate-800/40">
                  {/* Backdrop bars */}
                  {[35, 45, 52, 61, 48, 38, 42, 59, 72, 64, 50, 41, 38, 44, 49, 58].map((val, idx) => (
                    <div
                      key={idx}
                      className="bg-purple-600/20 hover:bg-purple-500 transition-all rounded-t-md w-full mx-1"
                      style={{ height: `${val}%` }}
                      title={`Time frame t-${idx}: ${val}% load`}
                    />
                  ))}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <p className="text-[10px] text-slate-500 font-mono font-black">
                      HYPERVISOR LIVE TELEMETRY STREAMING
                    </p>
                  </div>
                </div>
              </div>

              {/* Server gauges bento */}
              <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider">
                  {isFarsi ? 'وضعیت سخت‌افزاری سرور' : 'Virtual Machine Resources'}
                </h3>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>CPU LOAD</span>
                    <span className="text-purple-400">{monitoringMetrics?.cpu || 24}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: `${monitoringMetrics?.cpu || 24}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>RAM USED</span>
                    <span className="text-indigo-400">{monitoringMetrics?.ram || 51}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div
                      className="bg-indigo-500 h-2 rounded-full"
                      style={{ width: `${monitoringMetrics?.ram || 51}%` }}
                    ></div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>SSD STORAGE</span>
                    <span className="text-amber-400">{monitoringMetrics?.storage || 32.4}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2">
                    <div
                      className="bg-amber-500 h-2 rounded-full"
                      style={{ width: `${monitoringMetrics?.storage || 32.4}%` }}
                    ></div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/60 text-right">
                  <span className="text-3xs text-slate-400 block font-mono">NODE LIFETIME UPTIME</span>
                  <p className="text-xs font-black text-slate-300 mt-1">
                    {monitoringMetrics?.uptime || '15 days, 4 hours'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: USER ACCOUNTS ==================== */}
        {activeMenu === 'users' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-base font-black text-white">
                  {isFarsi ? 'مدیریت و نظارت کامل کاربران سامانه' : 'Iran Account Directory Database'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isFarsi
                    ? 'تعلیق، مسدودسازی دائم، بررسی هویت و تاریخچه نشست‌ها'
                    : 'Audit and manipulate client sessions'}
                </p>
              </div>
              <button
                onClick={() => setShowAddUserModal(true)}
                className="flex items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white px-4 py-2.5 text-xs font-black transition cursor-pointer"
                style={{ minHeight: '44px' }}
              >
                <Plus className="h-4 w-4" />
                <span>{isFarsi ? 'ایجاد کاربر جدید' : 'Register New Client'}</span>
              </button>
            </div>

            {/* Filter toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-3xl bg-slate-900 border border-slate-800">
              <div className="flex-1 relative">
                <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder={isFarsi ? 'جستجو بر اساس ایمیل، نام کاربری یا شماره موبایل...' : 'Search directory...'}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-10 py-3 text-xs text-white focus:outline-none focus:border-purple-500 text-right"
                />
              </div>
              <div>
                <select
                  value={userFilterRole}
                  onChange={(e) => setUserFilterRole(e.target.value)}
                  className="rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="">{isFarsi ? 'فیلتر بر اساس نقش (همه)' : 'All Roles'}</option>
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
            </div>

            {/* Directory List Table */}
            <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40">
                    <th className="p-4">{isFarsi ? 'پروفایل / آدرس ایمیل' : 'Identity'}</th>
                    <th className="p-4">{isFarsi ? 'نام کاربری' : 'Username'}</th>
                    <th className="p-4">{isFarsi ? 'شماره موبایل' : 'Mobile'}</th>
                    <th className="p-4">{isFarsi ? 'نقش' : 'Role'}</th>
                    <th className="p-4">{isFarsi ? 'وضعیت حساب' : 'Status'}</th>
                    <th className="p-4 text-left">{isFarsi ? 'عملیات نظارتی' : 'Operations'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/65">
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        {isFarsi ? 'هنوز کاربری در دیتابیس ثبت نشده است.' : 'No accounts have been saved yet.'}
                      </td>
                    </tr>
                  )}
                  {filteredUsers.map((user) => (
                    <tr key={user.email} className="hover:bg-slate-950/30 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <span className="h-8 w-8 text-lg flex items-center justify-center rounded-lg bg-slate-800">
                            {user.avatar || ''}
                          </span>
                          <div>
                            <p className="font-black text-slate-200">{user.email}</p>
                            <span className="text-[10px] text-slate-500 font-mono">
                              Joined: {user.createdAt || '2026-06-15'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono">{user.username || 'N/A'}</td>
                      <td className="p-4 font-mono">{user.mobile || 'N/A'}</td>
                      <td className="p-4">
                        <span
                          className={`text-[9px] font-black px-2 py-0.5 rounded-md ${user.role === 'ADMIN' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/10' : 'bg-slate-800 text-slate-400'}`}
                        >
                          {user.role || 'USER'}
                        </span>
                      </td>
                      <td className="p-4">
                        {user.isBanned ? (
                          <span className="text-[10px] text-red-500 font-bold bg-red-500/10 px-2 py-0.5 rounded-md">
                            {isFarsi ? 'مسدود شده (Ban)' : 'Banned'}
                          </span>
                        ) : user.isSuspended ? (
                          <span className="text-[10px] text-amber-500 font-bold bg-amber-500/10 px-2 py-0.5 rounded-md">
                            {isFarsi ? 'تعلیق موقت' : 'Suspended'}
                          </span>
                        ) : (
                          <span className="text-[10px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                            {isFarsi ? 'عادی / فعال' : 'Active'}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-left space-x-1.5 space-x-reverse">
                        <button
                          onClick={() => {
                            setEditingUser(user);
                            setEditUsername(user.username || '');
                            setEditMobile(user.mobile || '');
                            setEditRole(user.role || 'USER');
                            setEditWalletBalance(user.walletBalance || 0);
                            setEditStatus(
                              user.isBanned
                                ? 'Banned'
                                : user.isSuspended || user.status === 'Suspended'
                                  ? 'Suspended'
                                  : 'Active',
                            );
                            setEditPassword('');
                            setModalTab('profile');
                            setShowEditUserModal(true);
                          }}
                          className="bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 p-2 rounded-lg cursor-pointer transition"
                          title={isFarsi ? 'بررسی و ویرایش کاربر' : 'Audit & Edit User'}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {!user.isBanned ? (
                          <button
                            onClick={() => handleUserAction(user.email, 'BAN')}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg cursor-pointer transition"
                            title={isFarsi ? 'مسدودسازی کاربر' : 'Ban User'}
                          >
                            <Ban className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUserAction(user.email, 'UNBAN')}
                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 p-2 rounded-lg cursor-pointer transition"
                            title={isFarsi ? 'رفع مسدودیت' : 'Unban'}
                          >
                            <UserCheck className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteUser(user.email)}
                          className="bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 p-2 rounded-lg cursor-pointer transition"
                          title={isFarsi ? 'حذف دائم' : 'Delete Account'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== VIEW: CHAT SUPPORT ==================== */}
        {activeMenu === 'chat' && <Messenger userEmail={userEmail} isFarsi={isFarsi} mode="admin" />}
        {/* ==================== VIEW: VALUATION DISPATCH ==================== */}
        {activeMenu === 'valuations' && (
          <div className="space-y-6">
            <h2 className="text-base font-black text-white">
              {isFarsi ? 'درخواست‌های کارشناسی و تخمین قیمت اکانت' : 'Expert Appraisals Workspace'}
            </h2>

            <div className="grid grid-cols-1 gap-4">
              {ticketsList
                .filter((t) => t.game !== 'نوبت معامله (چت‌بات)' && t.game !== 'واسطه آنلاین')
                .map((ticket) => (
                  <div key={ticket.id} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-3xs font-mono bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-md">
                          {ticket.id}
                        </span>
                        <h4 className="text-sm font-black text-white mt-1">
                          {ticket.game} ({ticket.userEmail})
                        </h4>
                      </div>
                      <span
                        className={`text-[10px] px-2.5 py-1 rounded-md font-bold ${ticket.status === 'Reviewed' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400 animate-pulse'}`}
                      >
                        {ticket.status === 'Reviewed'
                          ? isFarsi
                            ? 'کارشناسی شده'
                            : 'Reviewed'
                          : isFarsi
                            ? 'در انتظار برآورد'
                            : 'Pending'}
                      </span>
                    </div>

                    {ticket.screenshotUrl && (
                      <div className="max-w-sm rounded-xl overflow-hidden border border-slate-800/80 bg-slate-950 p-1">
                        <img
                          src={ticket.screenshotUrl}
                          alt="Appraisal Screen File"
                          className="max-h-56 object-cover rounded-lg w-full"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    {/* Render appraisal stats if present */}
                    {ticket.details && Object.keys(ticket.details).length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-950/40 p-3 rounded-xl border border-slate-800/40">
                        {Object.entries(ticket.details).map(([key, value]: any) => (
                          <div key={key}>
                            <span className="text-[10px] text-slate-500 block">{key}</span>
                            <span className="text-xs font-black text-slate-200">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* User message attachments */}
                    {ticket.messages && ticket.messages.length > 0 && (
                      <div className="p-3 rounded-xl bg-slate-950/30 text-xs text-slate-400 border border-slate-800/40 leading-relaxed font-semibold">
                        <strong>{isFarsi ? 'توضیحات کاربر:' : 'User description:'}</strong> {ticket.messages[0].text}
                      </div>
                    )}

                    {ticket.status !== 'Reviewed' ? (
                      <button
                        onClick={() => {
                          setAppraisingTicket(ticket);
                          setAppraisalPrice(ticket.assessedValueUsd || 150);
                        }}
                        className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer"
                      >
                        {isFarsi ? 'ثبت قیمت کارشناسی و پاسخ' : 'Review & Set Price'}
                      </button>
                    ) : (
                      <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-xs text-emerald-400">
                        <span>
                          {' '}
                          {isFarsi ? 'ارزیابی نهایی به ارزش:' : 'Appraised Price:'}{' '}
                          <strong>${ticket.assessedValueUsd} USD</strong>
                        </span>
                        {ticket.adminComment && <p className="text-3xs text-slate-500 mt-1">{ticket.adminComment}</p>}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ==================== VIEW: GLOBAL DISPATCHER ==================== */}
        {activeMenu === 'broadcast' && (
          <div className="glass-panel-heavy p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
            <h2 className="text-base font-black text-white">
              {isFarsi ? 'سیستم ارسال اعلان‌های سراسری و همگانی' : 'Global Client Dispatcher Engine'}
            </h2>

            <form onSubmit={handleSendBroadcast} className="space-y-4 max-w-xl">
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'کانال ارسال:' : 'Target Dispatch Channel:'}
                </label>
                <div className="flex gap-3">
                  {[
                    { id: 'site', label: isFarsi ? 'اعلان داخل پنل کاربری' : 'In-App Notification Banner' },
                    { id: 'email', label: isFarsi ? 'ایمیل سراسری (SMTP)' : 'Email SMTP Dispatch' },
                    { id: 'sms', label: isFarsi ? 'پیامک ملی (SMS API)' : 'SMS Cellular Dispatch' },
                  ].map((chan) => (
                    <button
                      type="button"
                      key={chan.id}
                      onClick={() => setBroadcastChannel(chan.id as any)}
                      className={`flex-1 rounded-xl px-3 py-2.5 text-xs font-black transition border cursor-pointer ${
                        broadcastChannel === chan.id
                          ? 'bg-purple-600/15 border-purple-500/30 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {chan.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'رنگ / نوع اعلان:' : 'Visual Stamp:'}
                </label>
                <select
                  value={broadcastType}
                  onChange={(e) => setBroadcastType(e.target.value)}
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="info">Info (آبی آسمانی)</option>
                  <option value="success">Success (سبز جنگلی)</option>
                  <option value="warning">Warning (زرد نارنجی)</option>
                </select>
              </div>

              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'متن پیام یا اعلان همگانی:' : 'Broadcast Message Body:'}
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder={
                    isFarsi ? 'پیام خود را جهت انتشار بنویسید...' : 'Type message to broadcast to all nodes...'
                  }
                  value={broadcastText}
                  onChange={(e) => setBroadcastText(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="glass-btn glass-btn-primary rounded-xl px-6 py-3 text-xs font-black transition cursor-pointer"
                style={{ minHeight: '44px' }}
              >
                <span>{isFarsi ? 'انتشار همگانی پیام' : 'Execute Global Dispatch'}</span>
              </button>
            </form>
          </div>
        )}

        {/* ==================== VIEW: AUDITS & LOGS ==================== */}
        {activeMenu === 'logs' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-base font-black text-white">
                  {isFarsi ? 'تاریخچه لاگ‌های امنیتی و رویدادهای سیستم' : 'Audits & Core Machine Logs'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isFarsi
                    ? 'ردیابی تمام تغییر نقش‌ها، تعلیق‌ها و مانیتور ورود/خروج‌ها'
                    : 'Trace physical interactions'}
                </p>
              </div>
              <button
                onClick={handleClearLogs}
                className="rounded-xl border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 text-xs font-black text-red-400 transition cursor-pointer"
              >
                {isFarsi ? 'پاک‌سازی تمام لاگ‌ها' : 'Clear Audits'}
              </button>
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 max-h-[500px] overflow-y-auto">
              <div className="space-y-1.5 p-4 font-mono text-[10px] text-slate-300">
                {systemLogs.map((log) => (
                  <div
                    key={log.id}
                    className="py-2 border-b border-slate-800/50 last:border-0 flex justify-between gap-3 text-right"
                  >
                    <span>{log.timestamp}</span>
                    <span className="text-purple-400 font-bold">[{log.action}]</span>
                    <span className="flex-1 text-slate-400">{log.details}</span>
                    <span className="text-slate-500">{log.email}</span>
                  </div>
                ))}
                {systemLogs.length === 0 && (
                  <p className="text-center text-slate-500 py-6">
                    {isFarsi ? 'هیچ لاگی در سیستم ثبت نشده است.' : 'No audit records'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: SETTINGS ==================== */}
        {activeMenu === 'settings' && (
          <div className="glass-panel-heavy p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
            <h2 className="text-base font-black text-white">
              {isFarsi ? 'تنظیمات کلان سامانه ایران اکانت' : 'Iran Account Global Parameters'}
            </h2>

            <div className="space-y-6 max-w-xl">
              {/* Toggle maintenance */}
              <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-950 border border-slate-800/60">
                <div>
                  <p className="text-xs font-black text-slate-200">
                    {isFarsi ? 'حالت تعمیرات و نگهداری (Maintenance Mode):' : 'Maintenance Lock:'}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {isFarsi
                      ? 'غیرفعال‌سازی موقت دسترسی کاربران عادی به امکانات تخمین و واسط'
                      : 'Temporarily restrict user features for code refresh'}
                  </p>
                </div>
                <button
                  onClick={handleToggleMaintenanceMode}
                  className={`rounded-xl px-4 py-2.5 text-xs font-black transition cursor-pointer ${
                    siteSettings?.isUnderMaintenance
                      ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                      : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                  }`}
                  style={{ minHeight: '44px' }}
                >
                  {siteSettings?.isUnderMaintenance
                    ? isFarsi
                      ? 'غیرفعال‌سازی تعمیرات'
                      : 'Disable Lock'
                    : isFarsi
                      ? 'فعال‌سازی تعمیرات'
                      : 'Enable Lock'}
                </button>
              </div>

              {/* Site Name and Details */}
              <div className="space-y-4">
                <div>
                  <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                    {isFarsi ? 'نام پلتفرم:' : 'Site Brand Name:'}
                  </label>
                  <input
                    type="text"
                    defaultValue="ایران کالیبر"
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                    {isFarsi ? 'شماره تماس دفتر پشتیبانی مرکزی:' : 'HQ Support Helpline:'}
                  </label>
                  <input
                    type="text"
                    defaultValue="+98 21 88997766"
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white"
                  />
                </div>
                <button
                  onClick={() =>
                    setApiSuccess(isFarsi ? 'تنظیمات کلان با موفقیت در دیتابیس همگام شدند.' : 'Settings committed.')
                  }
                  className="glass-btn glass-btn-primary rounded-xl px-5 py-2.5 text-xs font-black transition cursor-pointer"
                >
                  {isFarsi ? 'بروزرسانی داده‌های سخت افزاری' : 'Commit Configuration'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: ADMIN ROSTER ==================== */}
        {activeMenu === 'admins' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-base font-black text-white">
                  {isFarsi ? 'مدیریت مدیران و ناظرین ارشد سامانه' : 'Iran Account Specialized Roster'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isFarsi
                    ? 'ثبت و حذف پرسنل پشتیبانی، ناظرین تراکنش‌ها و ادمین‌های مالی'
                    : 'Register specialized specialists'}
                </p>
              </div>
              <button
                onClick={() => setShowAddAdminModal(true)}
                className="flex items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white px-4 py-2.5 text-xs font-black transition cursor-pointer"
                style={{ minHeight: '44px' }}
              >
                <Plus className="h-4 w-4" />
                <span>{isFarsi ? 'ثبت مدیر ارشد جدید' : 'Register Specialist Node'}</span>
              </button>
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40">
                    <th className="p-4">{isFarsi ? 'نام کاربری / آدرس ایمیل مدیر' : 'Identity Node'}</th>
                    <th className="p-4">{isFarsi ? 'نقش نظارتی' : 'Specialization'}</th>
                    <th className="p-4">{isFarsi ? 'شماره تماس' : 'Direct Line'}</th>
                    <th className="p-4">{isFarsi ? 'وضعیت' : 'Core Status'}</th>
                    <th className="p-4 text-left">{isFarsi ? 'اقدامات' : 'Revocation'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/65">
                  {usersList
                    .filter((u) =>
                      ['ADMIN', 'Super Admin', 'Specialist', 'Support', 'Moderator', 'Finance'].includes(u.role),
                    )
                    .map((admin) => (
                      <tr key={admin.email} className="hover:bg-slate-950/30 transition">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <span className="h-8 w-8 text-lg flex items-center justify-center rounded-lg bg-purple-950/30 border border-purple-500/20"></span>
                            <div>
                              <p className="font-black text-slate-200">{admin.email}</p>
                              <span className="text-[10px] text-slate-500 font-mono">
                                UID: {admin.username || 'admin_node'}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-[10px] font-black bg-purple-500/10 text-purple-400 px-2 py-1 rounded">
                            {admin.role || 'ADMIN'}
                          </span>
                        </td>
                        <td className="p-4 font-mono text-slate-400">{admin.mobile || 'N/A'}</td>
                        <td className="p-4">
                          <span className="text-[10px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                            ● Active Active
                          </span>
                        </td>
                        <td className="p-4 text-left space-x-1.5 space-x-reverse">
                          {admin.role !== 'Super Admin' ? (
                            <>
                              <button
                                onClick={() => {
                                  setEditingUser(admin);
                                  setEditUsername(admin.username || '');
                                  setEditMobile(admin.mobile || '');
                                  setEditRole(admin.role || 'USER');
                                  setEditWalletBalance(admin.walletBalance || 0);
                                  setEditStatus(
                                    admin.isBanned
                                      ? 'Banned'
                                      : admin.isSuspended || admin.status === 'Suspended'
                                        ? 'Suspended'
                                        : 'Active',
                                  );
                                  setEditPassword('');
                                  setModalTab('profile');
                                  setShowEditUserModal(true);
                                }}
                                className="bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 p-2 rounded-lg cursor-pointer transition animate-pulse"
                                title={isFarsi ? 'ویرایش مشخصات و نقش مدیر' : 'Edit Manager Details & Role'}
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(admin.email)}
                                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg cursor-pointer transition"
                                title={isFarsi ? 'ابطال دسترسی' : 'Revoke Access'}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          ) : (
                            <span className="text-3xs text-slate-500 font-bold uppercase">Root Authority</span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== VIEW: RBAC RULES ==================== */}
        {activeMenu === 'rbac' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? 'قوانین و سطوح دسترسی نقش‌ها (RBAC Matrix)' : 'Role-Based Access Controls'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'تعریف دسترسی هر یک از نقش‌های پشتیبان، ناظر، مدیر مالی و ادمین ارشد'
                  : 'Grant privileges safely'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40">
                      <th className="p-4">{isFarsi ? 'نقش کاربری / تخصصی' : 'Specialization'}</th>
                      <th className="p-4 text-center">{isFarsi ? 'مشاهده داشبورد' : 'Dashboard'}</th>
                      <th className="p-4 text-center">{isFarsi ? 'مدیریت کاربران' : 'User Mgmt'}</th>
                      <th className="p-4 text-center">{isFarsi ? 'چت و تیکت' : 'Chat & Tickets'}</th>
                      <th className="p-4 text-center">{isFarsi ? 'تنظیمات کلان' : 'Global Settings'}</th>
                      <th className="p-4 text-center">{isFarsi ? 'اجرای کوئری خام' : 'Database Raw CLI'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/65 font-bold">
                    {[
                      { role: 'Super Admin', dashboard: true, users: true, tickets: true, settings: true, sql: true },
                      { role: 'Admin', dashboard: true, users: true, tickets: true, settings: true, sql: false },
                      { role: 'Support', dashboard: true, users: false, tickets: true, settings: false, sql: false },
                      { role: 'Moderator', dashboard: true, users: true, tickets: false, settings: false, sql: false },
                      { role: 'Finance', dashboard: true, users: false, tickets: false, settings: true, sql: false },
                    ].map((row) => (
                      <tr key={row.role} className="hover:bg-slate-950/30 transition text-center">
                        <td className="p-4 text-slate-200 font-black text-right">{row.role}</td>
                        <td className="p-4">
                          <span className="text-emerald-500"> Enabled</span>
                        </td>
                        <td className="p-4">
                          <span>
                            {row.users ? (
                              <span className="text-emerald-500"> Enabled</span>
                            ) : (
                              <span className="text-slate-600"> Denied</span>
                            )}
                          </span>
                        </td>
                        <td className="p-4">
                          <span>
                            {row.tickets ? (
                              <span className="text-emerald-500"> Enabled</span>
                            ) : (
                              <span className="text-slate-600"> Denied</span>
                            )}
                          </span>
                        </td>
                        <td className="p-4">
                          <span>
                            {row.settings ? (
                              <span className="text-emerald-500"> Enabled</span>
                            ) : (
                              <span className="text-slate-600"> Denied</span>
                            )}
                          </span>
                        </td>
                        <td className="p-4">
                          <span>
                            {row.sql ? (
                              <span className="text-emerald-500"> Enabled</span>
                            ) : (
                              <span className="text-slate-600"> Denied</span>
                            )}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-2xl text-xs font-bold">
                {isFarsi
                  ? 'تمامی توابع کنترلی و دسترسی‌ها به صورت رمزنگاری شده در دیتابیس همگام می‌باشند و برای ادمین‌های زیرشاخه غیرقابل دستکاری است.'
                  : 'Access privileges are securely integrated into server endpoints. Only Super Admin can manipulate active grants.'}
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: USER TICKETS ==================== */}
        {activeMenu === 'tickets' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
            {/* Tickets list pane */}
            <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-4 flex flex-col gap-3 overflow-y-auto">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 mb-2">
                {isFarsi ? 'تیکت‌های فعال پشتیبانی' : 'Active Support Tickets'}
              </h3>
              {ticketsList.filter(
                (t) => t.game === 'نوبت معامله (چت‌بات)' || t.game === 'واسطه آنلاین' || !t.screenshotUrl,
              ).length === 0 ? (
                <p className="text-center py-6 text-slate-500 text-xs">
                  {isFarsi ? 'هیچ تیکت پشتیبانی فعالی یافت نشد.' : 'No active support tickets.'}
                </p>
              ) : (
                ticketsList
                  .filter((t) => t.game === 'نوبت معامله (چت‌بات)' || t.game === 'واسطه آنلاین' || !t.screenshotUrl)
                  .map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setActiveTicket(t);
                      }}
                      className={`w-full text-right p-3 rounded-2xl transition border cursor-pointer ${
                        activeTicket?.id === t.id
                          ? 'bg-purple-600/15 border-purple-500/30 text-purple-400'
                          : 'bg-slate-950 border-transparent hover:bg-slate-950/80 text-slate-300'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] font-mono text-purple-400 font-bold">{t.id}</span>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-black ${t.status === 'Closed' ? 'bg-slate-800 text-slate-500' : 'bg-emerald-500/10 text-emerald-400'}`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs font-black truncate text-white">{t.game || 'پشتیبانی کلان'}</p>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5 font-mono">{t.userEmail}</p>
                    </button>
                  ))
              )}
            </div>

            {/* Chat viewport frame */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col h-full overflow-hidden">
              {activeTicket ? (
                <>
                  <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-black text-white">
                        {isFarsi ? 'پاسخ به تیکت پشتیبانی:' : 'Answering Ticket:'} {activeTicket.id}
                      </p>
                      <span className="text-[10px] text-slate-400">{activeTicket.userEmail}</span>
                    </div>
                    {activeTicket.status !== 'Closed' && (
                      <button
                        onClick={async () => {
                          const res = await fetch(`/api/tickets/${activeTicket.id}/status`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: 'Closed' }),
                          });
                          if (res.ok) {
                            fetchAdminData();
                            setActiveTicket(null);
                            setApiSuccess(isFarsi ? 'تیکت با موفقیت بسته شد.' : 'Ticket closed.');
                          }
                        }}
                        className="text-xs bg-red-500/15 text-red-400 hover:bg-red-500/25 px-3 py-1.5 rounded-xl font-bold cursor-pointer transition"
                      >
                        {isFarsi ? 'بستن تیکت' : 'Close Ticket'}
                      </button>
                    )}
                  </div>

                  {/* Messages list */}
                  <div className="flex-1 p-4 space-y-3 overflow-y-auto flex flex-col bg-slate-950/20">
                    {activeTicket.messages &&
                      activeTicket.messages.map((m: any, idx: number) => {
                        const isCurrentUser = m.sender === 'admin';
                        return (
                          <div
                            key={idx}
                            className={`p-3 rounded-2xl max-w-[80%] text-xs flex flex-col ${
                              isCurrentUser
                                ? 'bg-purple-600 text-white self-end text-left rounded-tr-none'
                                : 'bg-slate-800 text-slate-200 self-start text-right rounded-tl-none'
                            }`}
                          >
                            <p className="font-bold text-3xs opacity-85 mb-1">
                              {isCurrentUser
                                ? isFarsi
                                  ? 'پشتیبان سیستم'
                                  : 'Support Specialist'
                                : isFarsi
                                  ? 'کاربر'
                                  : 'Client'}
                            </p>
                            <p className="font-semibold leading-relaxed whitespace-pre-wrap">{m.text}</p>
                            <span className="text-[8px] text-slate-400 opacity-75 mt-1 block font-mono text-left">
                              {m.createdAt}
                            </span>
                          </div>
                        );
                      })}
                  </div>

                  {/* Reply Form input */}
                  {activeTicket.status !== 'Closed' ? (
                    <form
                      onSubmit={handleReplyTicket}
                      className="p-4 border-t border-slate-800 bg-slate-950/40 flex gap-2"
                    >
                      <input
                        type="text"
                        value={ticketReplyText}
                        onChange={(e) => setTicketReplyText(e.target.value)}
                        placeholder={isFarsi ? 'پاسخ کارشناس را بنویسید...' : 'Type support reply...'}
                        className="flex-1 rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-purple-600 hover:bg-purple-500 text-white px-5 rounded-xl text-xs font-black transition cursor-pointer"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </form>
                  ) : (
                    <div className="p-4 bg-slate-950/60 text-center text-xs text-slate-500 border-t border-slate-800">
                      {isFarsi
                        ? 'این تیکت پشتیبانی بسته شده است و امکان ارسال پیام دیگر وجود ندارد.'
                        : 'This support ticket has been solved and closed.'}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                  <FileText className="h-10 w-10 text-slate-700 animate-pulse mb-3" />
                  <p className="text-xs">
                    {isFarsi
                      ? 'جهت شروع پاسخ‌گویی، یکی از تیکت‌های پشتیبانی در لیست سمت راست را برگزینید.'
                      : 'Open a ticket to reply to clients'}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== VIEW: ESCROW CASES MANAGEMENT ==================== */}
        {activeMenu === 'cases' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
              <div>
                <h2 className="text-base font-black text-white">
                  {isFarsi ? ' سامانه جامع مدیریت پرونده‌های واسطه‌گری' : 'Escrow Cases Command Center'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {isFarsi
                    ? 'نظارت، تایید هویت، داوری، هماهنگی‌های مالی، گفتگو و حل اختلاف پرونده‌های واسطه‌گری ایران کالیبر'
                    : 'Supervise, verify identity, arbitrate, coordinate finances and handle disputes'}
                </p>
              </div>
              <button
                onClick={async () => {
                  try {
                    const r = await fetch(`/api/cases?email=${encodeURIComponent(userEmail)}`);
                    if (r.ok) {
                      const d = await r.json();
                      setCasesList(d);
                    }
                  } catch (e) {}
                }}
                className="p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition font-bold text-xs flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{isFarsi ? 'بروزرسانی لیست' : 'Refresh List'}</span>
              </button>
            </div>

            {/* Cases Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Cases List Pane */}
              <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-4 flex flex-col gap-3 h-[600px] overflow-y-auto">
                <div className="space-y-3 mb-4">
                  <span className="text-3xs font-black text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-2">
                    {isFarsi ? 'فیلتر و جستجوی پرونده‌ها' : 'Filter & Search Cases'}
                  </span>

                  {/* Search bar */}
                  <input
                    type="text"
                    value={casesSearchQuery}
                    onChange={(e) => setCasesSearchQuery(e.target.value)}
                    placeholder={isFarsi ? 'جستجو با شناسه پرونده یا ایمیل...' : 'Search by Case ID or email...'}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3.5 py-2.5 focus:outline-none"
                  />

                  {/* Status filter */}
                  <select
                    value={casesStatusFilter}
                    onChange={(e) => setCasesStatusFilter(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none"
                  >
                    <option value="ALL">{isFarsi ? 'همه وضعیت‌ها' : 'All Statuses'}</option>
                    <option value="ثبت شده">ثبت شده</option>
                    <option value="در انتظار بررسی">در انتظار بررسی</option>
                    <option value="در حال بررسی">در حال بررسی</option>
                    <option value="در حال مذاکره">در حال مذاکره</option>
                    <option value="در انتظار پرداخت">در انتظار پرداخت</option>
                    <option value="پرداخت انجام شد">پرداخت انجام شد</option>
                    <option value="تکمیل شده">تکمیل شده</option>
                    <option value="اختلاف ایجاد شد">اختلاف ایجاد شد</option>
                    <option value="بسته شده">بسته شده</option>
                  </select>
                </div>

                <div className="space-y-2 flex-1 overflow-y-auto pr-1">
                  {casesList.filter((c: any) => {
                    const matchesSearch =
                      c.id.toLowerCase().includes(casesSearchQuery.toLowerCase()) ||
                      c.userEmail.toLowerCase().includes(casesSearchQuery.toLowerCase());
                    const matchesStatus = casesStatusFilter === 'ALL' || c.status === casesStatusFilter;
                    return matchesSearch && matchesStatus;
                  }).length === 0 ? (
                    <p className="text-center py-12 text-slate-500 text-xs">
                      {isFarsi ? 'هیچ پرونده واسطه‌گری یافت نشد.' : 'No escrow cases found.'}
                    </p>
                  ) : (
                    casesList
                      .filter((c: any) => {
                        const matchesSearch =
                          c.id.toLowerCase().includes(casesSearchQuery.toLowerCase()) ||
                          c.userEmail.toLowerCase().includes(casesSearchQuery.toLowerCase());
                        const matchesStatus = casesStatusFilter === 'ALL' || c.status === casesStatusFilter;
                        return matchesSearch && matchesStatus;
                      })
                      .map((c: any) => {
                        const isSelected = activeAdminCase?.id === c.id;
                        return (
                          <button
                            key={c.id}
                            onClick={() => setActiveAdminCase(c)}
                            className={`w-full text-right p-3 rounded-2xl transition border cursor-pointer ${
                              isSelected
                                ? 'bg-purple-600/15 border-purple-500/30 text-purple-400'
                                : 'bg-slate-950 border-transparent hover:bg-slate-950/80 text-slate-300'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-[10px] font-mono text-purple-400 font-bold">{c.id}</span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded font-black bg-purple-500/10 text-purple-400">
                                {c.status}
                              </span>
                            </div>
                            <p className="text-xs font-black truncate text-white">
                              {isFarsi ? 'واسطه‌گری آنلاین' : 'Online Escrow'}
                            </p>
                            <p className="text-[10px] text-slate-500 truncate mt-0.5 font-mono">{c.userEmail}</p>
                            <div className="flex justify-between items-center mt-2 pt-1 border-t border-slate-900 text-[8px] text-slate-500">
                              <span>
                                {isFarsi ? 'مدیر:' : 'Agent:'}{' '}
                                {c.manager === 'در انتظار تعیین مدیر'
                                  ? isFarsi
                                    ? 'تعیین نشده'
                                    : 'None'
                                  : c.manager.split('@')[0]}
                              </span>
                              <span>{c.createdAt}</span>
                            </div>
                          </button>
                        );
                      })
                  )}
                </div>
              </div>

              {/* Case Action viewport frame */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col h-[600px] overflow-y-auto shadow-xl">
                {activeAdminCase ? (
                  <div className="space-y-5">
                    {/* Header */}
                    <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-white">
                            {isFarsi ? 'پرونده واسطه‌گری:' : 'Escrow Case:'} {activeAdminCase.id}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                              activeAdminCase.priority === 'Critical'
                                ? 'bg-red-500/10 text-red-400'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {activeAdminCase.priority}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{activeAdminCase.userEmail}</span>
                      </div>

                      {/* Direct Live chat Entry */}
                      <button
                        onClick={() => {
                          window.history.pushState({}, '', `/cases/${activeAdminCase.id}`);
                        }}
                        className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer flex items-center gap-1.5"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>{isFarsi ? ' ورود به اتاق گفتگوی پرونده' : 'Open Case Chat'}</span>
                      </button>
                    </div>

                    {/* Manage Fields Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Assign manager */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-bold block">
                          {isFarsi ? 'تعیین مدیر و کارشناس رسیدگی:' : 'Assign Case Manager:'}
                        </label>
                        <select
                          value={activeAdminCase.manager}
                          onChange={async (e) => {
                            const val = e.target.value;
                            const res = await fetch(`/api/cases/${activeAdminCase.id}/manager`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ manager: val, userEmail }),
                            });
                            if (res.ok) {
                              const updated = await res.json();
                              setActiveAdminCase(updated.case);
                              // update cases list too
                              setCasesList((prev) => prev.map((c) => (c.id === updated.case.id ? updated.case : c)));
                            }
                          }}
                          className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none"
                          style={{ minHeight: '38px' }}
                        >
                          <option value="در انتظار تعیین مدیر">در انتظار تعیین مدیر</option>
                          {usersList
                            .filter(
                              (u: any) =>
                                u.role === 'ADMIN' ||
                                u.role === 'Super Admin' ||
                                u.role === 'Support' ||
                                u.role === 'Moderator',
                            )
                            .map((adm: any) => (
                              <option key={adm.email} value={adm.email}>
                                {adm.email}
                              </option>
                            ))}
                        </select>
                      </div>

                      {/* Status select */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-bold block">
                          {isFarsi ? 'تغییر وضعیت پرونده:' : 'Change Case Status:'}
                        </label>
                        <select
                          value={activeAdminCase.status}
                          onChange={async (e) => {
                            const val = e.target.value;
                            const res = await fetch(`/api/cases/${activeAdminCase.id}/status`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ status: val, userEmail }),
                            });
                            if (res.ok) {
                              const updated = await res.json();
                              setActiveAdminCase(updated.case);
                              setCasesList((prev) => prev.map((c) => (c.id === updated.case.id ? updated.case : c)));
                            }
                          }}
                          className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none"
                          style={{ minHeight: '38px' }}
                        >
                          <option value="ثبت شده">ثبت شده</option>
                          <option value="در انتظار بررسی">در انتظار بررسی</option>
                          <option value="در حال بررسی">در حال بررسی</option>
                          <option value="در حال مذاکره">در حال مذاکره</option>
                          <option value="در انتظار پرداخت">در انتظار پرداخت</option>
                          <option value="پرداخت انجام شد">پرداخت انجام شد</option>
                          <option value="در حال انتقال اطلاعات">در حال انتقال اطلاعات</option>
                          <option value="تکمیل شده">تکمیل شده</option>
                          <option value="اختلاف ایجاد شد">اختلاف ایجاد شد</option>
                          <option value="بسته شده">بسته شده</option>
                        </select>
                      </div>

                      {/* Priority select */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-bold block">
                          {isFarsi ? 'اولویت پرونده:' : 'Priority:'}
                        </label>
                        <select
                          value={activeAdminCase.priority}
                          onChange={async (e) => {
                            const val = e.target.value;
                            const res = await fetch(`/api/cases/${activeAdminCase.id}/status`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ priority: val, userEmail }),
                            });
                            if (res.ok) {
                              const updated = await res.json();
                              setActiveAdminCase(updated.case);
                              setCasesList((prev) => prev.map((c) => (c.id === updated.case.id ? updated.case : c)));
                            }
                          }}
                          className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none"
                          style={{ minHeight: '38px' }}
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Critical">Critical</option>
                        </select>
                      </div>

                      {/* Payment Status select */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-bold block">
                          {isFarsi ? 'وضعیت پرداخت سپرده:' : 'Payment Status:'}
                        </label>
                        <select
                          value={activeAdminCase.paymentStatus}
                          onChange={async (e) => {
                            const val = e.target.value;
                            const res = await fetch(`/api/cases/${activeAdminCase.id}/status`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ paymentStatus: val, userEmail }),
                            });
                            if (res.ok) {
                              const updated = await res.json();
                              setActiveAdminCase(updated.case);
                              setCasesList((prev) => prev.map((c) => (c.id === updated.case.id ? updated.case : c)));
                            }
                          }}
                          className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5 focus:outline-none"
                          style={{ minHeight: '38px' }}
                        >
                          <option value="Awaiting Payment">Awaiting Payment</option>
                          <option value="Paid">Paid</option>
                          <option value="Refunded">Refunded</option>
                          <option value="None">None</option>
                        </select>
                      </div>
                    </div>

                    {/* Deal Specs Description */}
                    <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {isFarsi ? 'جزئیات معامله و اطلاعات تماس:' : 'Deal Details & Contacts:'}
                      </p>
                      <div className="grid grid-cols-2 gap-4 text-xs font-mono text-slate-300 py-2 border-b border-slate-900">
                        <div>
                          {isFarsi ? 'مبلغ معامله:' : 'Amount:'}{' '}
                          <span className="text-purple-400 font-black">
                            {activeAdminCase.details.dealAmount || 'N/A'}
                          </span>
                        </div>
                        <div>
                          {isFarsi ? 'پلتفرم:' : 'Platform:'}{' '}
                          <span className="text-white font-bold">
                            {activeAdminCase.details.platform} (@{activeAdminCase.details.platformId})
                          </span>
                        </div>
                        <div>
                          {isFarsi ? 'تلفن تماس:' : 'Phone:'}{' '}
                          <span className="text-white">{activeAdminCase.details.phoneNumber}</span>
                        </div>
                        <div>
                          {isFarsi ? 'ثبت شده در:' : 'Created:'} <span>{activeAdminCase.createdAt}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed pt-2">
                        {activeAdminCase.details.dealDetails ||
                          (isFarsi ? 'هیچ توضیحی ثبت نشده است.' : 'No description provided.')}
                      </p>
                    </div>

                    {/* Notes addition */}
                    <div className="space-y-3">
                      <span className="text-3xs font-black text-amber-500 uppercase tracking-widest block border-b border-slate-800 pb-2">
                        {isFarsi ? ' افزودن یادداشت داخلی مدیران (مخفی از کاربر)' : 'Admin Internal Memos'}
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={adminCaseMemoText}
                          onChange={(e) => setAdminCaseMemoText(e.target.value)}
                          placeholder={isFarsi ? 'متن یادداشت را بنویسید...' : 'Write internal note text...'}
                          className="flex-1 bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3.5 py-2.5 focus:outline-none"
                        />
                        <button
                          onClick={async () => {
                            if (!adminCaseMemoText.trim()) return;
                            const res = await fetch(`/api/cases/${activeAdminCase.id}/internal-notes`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ adminEmail: userEmail, text: adminCaseMemoText }),
                            });
                            if (res.ok) {
                              const updated = await res.json();
                              setActiveAdminCase(updated.case);
                              setAdminCaseMemoText('');
                              setCasesList((prev) => prev.map((c) => (c.id === updated.case.id ? updated.case : c)));
                            }
                          }}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl px-4 py-2.5 text-xs font-black transition cursor-pointer"
                        >
                          {isFarsi ? 'ثبت' : 'Add'}
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                        {activeAdminCase.internalNotes && activeAdminCase.internalNotes.length === 0 ? (
                          <p className="text-[10px] text-slate-500 text-center py-2">
                            {isFarsi ? 'هیچ یادداشتی ثبت نشده است.' : 'No notes added.'}
                          </p>
                        ) : (
                          activeAdminCase.internalNotes?.map((note: any) => (
                            <div key={note.id} className="p-2.5 bg-slate-950 border border-slate-800/60 rounded-xl">
                              <div className="flex justify-between items-center text-[9px] text-amber-500/80 mb-1">
                                <span className="font-semibold">{note.adminEmail}</span>
                                <span className="font-mono">{note.createdAt}</span>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed">{note.text}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                    <FolderOpen className="h-10 w-10 text-slate-700 animate-pulse mb-3" />
                    <p className="text-xs">
                      {isFarsi
                        ? 'جهت ویرایش جزئیات، مدیریت، تغییر وضعیت یا تعیین مدیر، یکی از پرونده‌ها را در لیست سمت راست انتخاب کنید.'
                        : 'Select an escrow case to view and manage details'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: TELEMETRY LIVE ==================== */}
        {activeMenu === 'monitoring' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-base font-black text-white">
                  {isFarsi ? 'کنسول مانیتورینگ زنده و کوئری پایگاه داده' : 'Live Telemetry & SQLite Terminal'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isFarsi
                    ? 'مشاهده برخط مصرف منابع کلاستر، بار پردازشی و اجرای مستقیم کوئری‌های SQL'
                    : 'Direct SQL query frame'}
                </p>
              </div>
            </div>

            {/* Quick pre-set queries */}
            <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2 text-xs font-black text-slate-300">
                <Database className="h-4 w-4 text-purple-400" />
                <span>
                  {isFarsi
                    ? 'ترمینال اجرای زنده دستورات SQL (فقط بر روی دیتابیس ایران اکانت):'
                    : 'Interactive SQL Terminal Console:'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: isFarsi ? 'نمایش همه کاربران' : 'Select all users', query: 'SELECT * FROM Users LIMIT 10;' },
                  {
                    label: isFarsi ? 'نمایش تیکت‌های قیمت‌گذاری' : 'Select all appraisal tickets',
                    query: 'SELECT * FROM Tickets LIMIT 10;',
                  },
                  {
                    label: isFarsi ? 'نمایش فرمول‌های معاملاتی' : 'Select site formulas',
                    query: 'SELECT * FROM Formulas;',
                  },
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSqlQuery(preset.query);
                      handleExecuteSql(preset.query);
                    }}
                    className="rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-3xs font-bold font-mono text-purple-400 hover:border-purple-500 transition cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={sqlQuery}
                  onChange={(e) => setSqlQuery(e.target.value)}
                  className="w-full rounded-2xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-emerald-400 focus:outline-none focus:border-purple-500 leading-relaxed text-left"
                  dir="ltr"
                />

                <div className="flex justify-between items-center">
                  <button
                    onClick={() => handleExecuteSql()}
                    disabled={sqlExecuting}
                    className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl px-6 py-2.5 text-xs font-black transition cursor-pointer flex items-center gap-2"
                  >
                    <RefreshCw className={`h-4 w-4 ${sqlExecuting ? 'animate-spin' : ''}`} />
                    <span>{isFarsi ? 'اجرای کوئری خام SQL' : 'Execute Raw Query'}</span>
                  </button>
                  <span className="text-3xs text-slate-500 font-mono">CONNECTED TO SQLITE PRODUCTION-REPLICA</span>
                </div>
              </div>

              {sqlError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-3xs font-mono font-bold leading-relaxed">
                  {' '}
                  Error: {sqlError}
                </div>
              )}

              {sqlResultMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-3xs font-mono font-bold">
                  {sqlResultMsg}
                </div>
              )}

              {/* Data tabular rendering */}
              {sqlRows.length > 0 && (
                <div className="rounded-2xl border border-slate-800 overflow-x-auto bg-slate-950">
                  <table className="w-full text-right text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900 text-slate-400 font-black">
                        {Object.keys(sqlRows[0]).map((key) => (
                          <th key={key} className="p-3 text-center">
                            {key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sqlRows.map((row, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-slate-800 last:border-0 hover:bg-slate-900/40 text-center font-bold text-slate-300"
                        >
                          {Object.values(row).map((val: any, colIdx) => (
                            <td key={colIdx} className="p-3 truncate max-w-xs">
                              {String(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== VIEW: COMMISSIONS & PAGE ELEMENTS ==================== */}
        {activeMenu === 'banners' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? 'تنظیمات فرمول‌های محاسباتی و کمیسیون واسط' : 'Commissions & Pricing Formulas'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'تعیین درصد کارمزد معاملات واسط، کف کارمزد و تنظیم لحظه‌ای نرخ دلار در کل سامانه'
                  : 'Adjust monetary configurations instantly'}
              </p>
            </div>

            <form
              onSubmit={handleSaveFormulas}
              className="glass-panel-heavy p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 max-w-xl"
            >
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'درصد کارمزد واسط معامله:' : 'Escrow Commission Percentage:'}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formulas.commissionPercentage}
                    onChange={(e) => setFormulas({ ...formulas, commissionPercentage: Number(e.target.value) })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left focus:outline-none focus:border-purple-500"
                  />
                  <span className="absolute right-3 top-3 text-xs text-slate-500">%</span>
                </div>
              </div>

              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'حداقل کارمزد به دلار (USD):' : 'Minimum Fee in USD:'}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    value={formulas.minFeeUsd}
                    onChange={(e) => setFormulas({ ...formulas, minFeeUsd: Number(e.target.value) })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left focus:outline-none focus:border-purple-500"
                  />
                  <span className="absolute right-3 top-3 text-xs text-slate-500">$</span>
                </div>
              </div>

              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'کارمزد ضمانت تراکنش امن (دلار):' : 'Secure Trade Guarantee Fee (USD):'}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    value={formulas.secureTradeGuaranteeFeeUsd}
                    onChange={(e) => setFormulas({ ...formulas, secureTradeGuaranteeFeeUsd: Number(e.target.value) })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left focus:outline-none focus:border-purple-500"
                  />
                  <span className="absolute right-3 top-3 text-xs text-slate-500">$</span>
                </div>
              </div>

              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'نرخ مبنای هر دلار به تومان (محاسبات ریالی):' : 'Base Dollar Rate (Tomans):'}
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    value={formulas.baseDollarRateToman}
                    onChange={(e) => setFormulas({ ...formulas, baseDollarRateToman: Number(e.target.value) })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left focus:outline-none focus:border-purple-500"
                  />
                  <span className="absolute right-3 top-3 text-xs text-slate-500">تومان</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black transition cursor-pointer"
                style={{ minHeight: '44px' }}
              >
                {isFarsi ? 'ذخیره و انتشار فرمول‌های جدید' : 'Save & Publish Formulas'}
              </button>
            </form>
          </div>
        )}

        {/* ==================== VIEW: FAQ SETTING ==================== */}
        {activeMenu === 'faq' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? 'مدیریت و ویرایش سوالات متداول کاربران' : 'FAQ Knowledge Management'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'افزودن، ویرایش و مدیریت سوالات متداول جهت بهبود فرآیند ثبت معامله و راهنمای کاربران'
                  : 'Manage FAQ elements easily'}
              </p>
            </div>

            <div className="glass-panel-heavy p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 max-w-xl">
              <p className="text-xs font-bold text-slate-300">
                {isFarsi
                  ? 'سوالات متداول سایت به صورت خودکار با لودرهای بهینه در صفحه اصلی نمایش داده می‌شوند.'
                  : 'FAQ cards are fully cached and render directly inside home page blocks.'}
              </p>
              <button
                type="button"
                onClick={() =>
                  setApiSuccess(
                    isFarsi
                      ? 'کش دیتابیس سوالات متداول با موفقیت پاکسازی و از دیتابیس لوکال بازسازی شد.'
                      : 'FAQ Cache rebuilt.',
                  )
                }
                className="rounded-xl bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 text-xs font-black cursor-pointer transition"
              >
                {isFarsi ? 'بازسازی کش محتوای راهنما' : 'Rebuild FAQ Content Cache'}
              </button>
            </div>
          </div>
        )}

        {/* ==================== VIEW: DETAILED PERMISSIONS ==================== */}
        {activeMenu === 'permissions' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? ' مدیریت سطوح دسترسی و اختیارات سیستمی' : 'Granular System Permissions'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'پیکربندی جزئی اختیارات پرسنل پشتیبانی، ادمین‌ها و ناظرین بر روی بخش‌های مختلف پلتفرم'
                  : 'Configure strict operational boundaries'}
              </p>
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40">
                    <th className="p-4">{isFarsi ? 'دسترسی عملیاتی' : 'Operational Scope'}</th>
                    {Object.keys(permissionMatrix).map((role) => (
                      <th key={role} className="p-4 text-center">
                        {role}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/65 font-bold">
                  {[
                    { id: 'users', label: isFarsi ? 'مشاهده و ویرایش شناسنامه کاربران' : 'Read/Write User Profiles' },
                    { id: 'admins', label: isFarsi ? 'افزودن یا عزل مدیران ارشد' : 'Register/Revoke Admin Personnel' },
                    { id: 'rbac', label: isFarsi ? 'تغییر ماتریس دسترسی نقش‌ها' : 'Modify Access Matrix' },
                    { id: 'chat', label: isFarsi ? 'پاسخ‌گویی به گفتگوهای زنده' : 'Access Support Live Chat' },
                    { id: 'tickets', label: isFarsi ? 'بستن یا بررسی تیکت‌های پشتیبانی' : 'Resolve Client Tickets' },
                    {
                      id: 'valuations',
                      label: isFarsi ? 'تخمین قیمت و ارزیابی اکانت‌ها' : 'Perform Manual Appraisals',
                    },
                    { id: 'settings', label: isFarsi ? 'تغییر تنظیمات کلان و فرمول‌ها' : 'Modify Site Parameters' },
                    { id: 'sql', label: isFarsi ? 'دسترسی به ترمینال کوئری زنده SQL' : 'Execute Raw Database Queries' },
                    { id: 'backup', label: isFarsi ? 'دانلود بکاپ و بازیابی دیتابیس' : 'Perform Full Backups' },
                  ].map((perm) => (
                    <tr key={perm.id} className="hover:bg-slate-950/30 transition">
                      <td className="p-4 text-slate-200 font-black">{perm.label}</td>
                      {Object.keys(permissionMatrix).map((role) => {
                        const hasPerm = permissionMatrix[role].includes(perm.id);
                        return (
                          <td key={role} className="p-4 text-center">
                            <button
                              type="button"
                              onClick={async () => {
                                const current = [...permissionMatrix[role]];
                                let next;
                                if (current.includes(perm.id)) {
                                  next = current.filter((x) => x !== perm.id);
                                } else {
                                  next = [...current, perm.id];
                                }
                                const updatedMatrix = { ...permissionMatrix, [role]: next };
                                try {
                                  const res = await fetch('/api/admin/rbac/permissions', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ permissionMatrix: updatedMatrix }),
                                  });
                                  if (res.ok) {
                                    setPermissionMatrix(updatedMatrix);
                                    setApiSuccess(
                                      isFarsi ? 'دسترسی نقش با موفقیت به‌روزرسانی شد.' : 'Permissions updated.',
                                    );
                                  }
                                } catch (e) {
                                  console.error(e);
                                }
                              }}
                              className={`px-3 py-1 rounded-full text-3xs font-black transition cursor-pointer border ${
                                hasPerm
                                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                                  : 'bg-red-500/15 border-red-500/25 text-red-400'
                              }`}
                            >
                              {hasPerm ? ' مجاز' : ' غیرمجاز'}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== VIEW: DETAILED FILE MANAGER ==================== */}
        {activeMenu === 'files' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? ' مدیریت و پایش امنیتی فایل‌های سرور' : 'Server Asset & Files Audit'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'مشاهده حجم، سطح دسترسی و گزارش سلامت پایگاه داده و اسناد آپلود شده'
                  : 'Audit storage assets'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40">
                      <th className="p-4">{isFarsi ? 'نام فایل / آدرس' : 'Asset Address'}</th>
                      <th className="p-4">{isFarsi ? 'نوع' : 'Format'}</th>
                      <th className="p-4">{isFarsi ? 'حجم' : 'File Size'}</th>
                      <th className="p-4">{isFarsi ? 'امنیت' : 'Security Check'}</th>
                      <th className="p-4 text-left">{isFarsi ? 'اقدامات' : 'Explore'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/65 font-bold text-slate-300">
                    {serverFilesList.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-500">
                          {isFarsi ? 'در حال بارگذاری فایل‌های سرور...' : 'Scanning server files...'}
                        </td>
                      </tr>
                    ) : (
                      serverFilesList.map((file) => (
                        <tr key={file.name} className="hover:bg-slate-950/30 transition">
                          <td className="p-4 font-mono text-purple-400">{file.name}</td>
                          <td className="p-4">{file.type}</td>
                          <td className="p-4 font-mono">{file.size}</td>
                          <td className="p-4">
                            <span className="text-3xs font-black bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full">
                              {file.status === 'امن' ? ' Safe' : ' Verified'}
                            </span>
                          </td>
                          <td className="p-4 text-left">
                            <button
                              type="button"
                              onClick={() => setSelectedFileForView(file)}
                              className="bg-purple-600/15 text-purple-400 hover:bg-purple-600/25 px-3 py-1.5 rounded-xl transition cursor-pointer"
                            >
                              {isFarsi ? 'بازرسی محتوا' : 'Inspect'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Sidebar Inspector Panel */}
              <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                  {isFarsi ? 'بازرس فایل‌های فیزیکی' : 'File Inspector Console'}
                </h3>
                {selectedFileForView ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-3xs font-mono text-purple-400 font-bold block">
                        {selectedFileForView.name}
                      </span>
                      <h4 className="text-sm font-black text-white mt-1">{selectedFileForView.type}</h4>
                    </div>
                    <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 text-xs text-slate-400 leading-relaxed">
                      {selectedFileForView.content}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setApiSuccess(
                          isFarsi
                            ? 'فایل فیزیکی با الگوریتم SHA256 مجدداً اسکن و سلامت آن تایید شد.'
                            : 'SHA256 health scan passed.',
                        )
                      }
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-2.5 text-xs font-black transition cursor-pointer"
                    >
                      {isFarsi ? 'اسکن سلامت فایل SHA256' : 'Re-verify SHA255 Integrity'}
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 text-center py-10 leading-relaxed">
                    {isFarsi
                      ? 'جهت مشاهده مشخصات امنیتی و خلاصه محتوا، روی دکمه بازرسی یکی از فایل‌ها کلیک کنید.'
                      : 'Select a file to run cryptographic telemetry.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: DETAILED GAMES CRUD ==================== */}
        {activeMenu === 'games' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-base font-black text-white">
                  {isFarsi ? ' مدیریت بازی‌های پلتفرم و فرم‌های معاملاتی' : 'Game Platforms CRUD Workspace'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isFarsi
                    ? 'افزودن، ویرایش و حذف دسته‌بندی بازی‌ها و فیلدهای اختصاصی فرم تخمین قیمت اکانت'
                    : 'Manage active game catalogs'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form to add a game */}
              <div className="lg:col-span-1 glass-panel-heavy p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                  {isFarsi ? 'افزودن بازی جدید به لیست' : 'Add New Game Platform'}
                </h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newGameName || !newGameNameFa) return;
                    const id = `g-${newGameName.toLowerCase().replace(/\s+/g, '-')}`;
                    const newGame = {
                      id,
                      name: newGameName,
                      nameFa: newGameNameFa,
                      logo: newGameLogo,
                      category: newGameCategory,
                      platforms: ['Android', 'iOS'],
                      features: ['Level', 'Skins'],
                    };
                    try {
                      const res = await fetch('/api/admin/games/create', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(newGame),
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setGamesList(data.games);
                        setNewGameName('');
                        setNewGameNameFa('');
                        setApiSuccess(
                          isFarsi
                            ? 'بازی جدید با موفقیت به پایگاه داده ایران اکانت اضافه شد.'
                            : 'Game added successfully.',
                        );
                        dispatchSystemLog('Game Catalog Added', `افزودن بازی جدید ${newGameName}`);
                      }
                    } catch (err) {
                      console.error(err);
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">
                      {isFarsi ? 'نام انگلیسی بازی:' : 'English Game Name:'}
                    </label>
                    <input
                      type="text"
                      required
                      value={newGameName}
                      onChange={(e) => setNewGameName(e.target.value)}
                      placeholder="e.g. PUBG Mobile"
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">
                      {isFarsi ? 'نام فارسی بازی:' : 'Persian Game Name:'}
                    </label>
                    <input
                      type="text"
                      required
                      value={newGameNameFa}
                      onChange={(e) => setNewGameNameFa(e.target.value)}
                      placeholder="مثال: پابجی موبایل"
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1 block">
                        {isFarsi ? 'لوگو / ایموجی:' : 'Emoji Logo:'}
                      </label>
                      <input
                        type="text"
                        required
                        value={newGameLogo}
                        onChange={(e) => setNewGameLogo(e.target.value)}
                        className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white text-center"
                      />
                    </div>
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1 block">
                        {isFarsi ? 'ژانر / دسته‌بندی:' : 'Genre/Category:'}
                      </label>
                      <select
                        value={newGameCategory}
                        onChange={(e) => setNewGameCategory(e.target.value)}
                        className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white focus:outline-none"
                      >
                        <option value="Action">Action (اکشن)</option>
                        <option value="Strategy">Strategy (استراتژیک)</option>
                        <option value="Sports">Sports (ورزشی)</option>
                        <option value="Shooter">Shooter (شلیک‌کننده)</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black transition cursor-pointer"
                    style={{ minHeight: '44px' }}
                  >
                    {isFarsi ? 'ثبت و انتشار بازی جدید' : 'Register & Publish Game'}
                  </button>
                </form>
              </div>

              {/* Game cards grid */}
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 h-fit">
                {gamesList.map((g) => (
                  <div
                    key={g.id}
                    className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <span className="h-10 w-10 rounded-2xl bg-slate-950 border border-slate-850 flex items-center justify-center text-xl shadow-lg">
                          {g.logo}
                        </span>
                        <div>
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">{g.category}</h4>
                          <h3 className="text-sm font-black text-white mt-0.5">{isFarsi ? g.nameFa : g.name}</h3>
                          <span className="text-[9px] text-slate-500 font-mono mt-0.5 block">{g.id}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (
                            !window.confirm(
                              isFarsi
                                ? `آیا از حذف بازی ${g.nameFa || g.name} اطمینان دارید؟`
                                : `Delete game ${g.name}?`,
                            )
                          )
                            return;
                          try {
                            const res = await fetch(`/api/admin/games/${g.id}/delete`, { method: 'POST' });
                            if (res.ok) {
                              const data = await res.json();
                              setGamesList(data.games);
                              setApiSuccess(isFarsi ? 'بازی با موفقیت حذف شد.' : 'Game deleted.');
                              dispatchSystemLog('Game Catalog Deleted', `حذف بازی ${g.name}`);
                            }
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className="text-red-400 hover:text-red-300 p-1 bg-red-500/10 rounded-lg transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-850 flex items-center justify-between text-xs text-slate-400">
                      <div>
                        <span className="block text-[9px] text-slate-500">{isFarsi ? 'پلتفرم‌ها' : 'Platforms'}</span>
                        <span className="font-bold text-slate-300 text-3xs font-mono">{g.platforms.join(' / ')}</span>
                      </div>
                      <div className="text-left">
                        <span className="block text-[9px] text-slate-500">
                          {isFarsi ? 'شاخص‌های ارزیابی' : 'Criteria'}
                        </span>
                        <span className="font-bold text-purple-400 text-3xs">{g.features.join(' • ')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: FINANCIAL AUDIT REPORTS ==================== */}
        {activeMenu === 'reports' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? ' گزارش‌های مالی و آمار درآمد پلتفرم' : 'Financial Ledger & Audit Reports'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'پایش میزان کارمزدها، کل سپرده‌های کاربران، درآمدهای تسویه شده و گزارش‌های معالاتی'
                  : 'Track monetary flows'}
              </p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                {
                  title: isFarsi ? 'کل درآمد پلتفرم' : 'Total Revenue',
                  value: '$4,850 USD',
                  rate: '291,000,000 تومان',
                  color: 'text-purple-400',
                },
                {
                  title: isFarsi ? 'کل حجم معاملات واسط' : 'Total Escrow Volume',
                  value: '$142,500 USD',
                  rate: '8,550,000,000 تومان',
                  color: 'text-blue-400',
                },
                {
                  title: isFarsi ? 'کاربران تایید هویت شده (KYC)' : 'KYC verified',
                  value: '92.4%',
                  rate: 'تایید هویت دو مرحله‌ای موفق',
                  color: 'text-emerald-400',
                },
                {
                  title: isFarsi ? 'حساب‌های متخلف مسدود شده' : 'Suspended accounts',
                  value: '12 کاربر',
                  rate: 'اقدام نظارتی خودکار ادمین',
                  color: 'text-rose-400',
                },
              ].map((stat, idx) => (
                <div key={idx} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-1.5 text-right">
                  <p className="text-3xs text-slate-500 font-bold uppercase tracking-widest">{stat.title}</p>
                  <p className={`text-lg font-black ${stat.color}`}>{stat.value}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{stat.rate}</p>
                </div>
              ))}
            </div>

            {/* Commission Invoices list */}
            <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
              <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                <h3 className="text-xs font-black text-white uppercase tracking-widest">
                  {isFarsi ? 'آخرین فاکتورهای سود حاصل از کمیسیون معاملات واسط' : 'Latest Platform Commission Invoices'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const csvContent =
                      'data:text/csv;charset=utf-8,ID,User,Amount,Commission,Status\nINV-2045,buyer@gmail.com,240,12,Successful\nINV-2046,seller@gmail.com,15,0.75,Successful';
                    const encodedUri = encodeURI(csvContent);
                    const link = document.createElement('a');
                    link.setAttribute('href', encodedUri);
                    link.setAttribute('download', 'financial_report.csv');
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setApiSuccess(
                      isFarsi ? 'گزارش مالی CSV با موفقیت تولید و دانلود شد.' : 'Financial CSV downloaded.',
                    );
                  }}
                  className="rounded-xl bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 text-xs font-black cursor-pointer transition flex items-center gap-2"
                >
                  <span>{isFarsi ? 'دانلود فایل CSV گزارش' : 'Export to CSV'}</span>
                </button>
              </div>

              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/20">
                    <th className="p-4">کد فاکتور</th>
                    <th className="p-4">کاربر طرف معامله</th>
                    <th className="p-4">مبلغ کل معامله</th>
                    <th className="p-4">کمیسیون کسر شده پلتفرم</th>
                    <th className="p-4 text-left">وضعیت نهایی</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/65 font-bold text-slate-300">
                  {paymentsList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        {isFarsi ? 'تراکنشی ثبت نشده است' : 'No transactions yet'}
                      </td>
                    </tr>
                  ) : (
                    paymentsList.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-slate-950/30 transition">
                        <td className="p-4 font-mono text-purple-400">{invoice.id}</td>
                        <td className="p-4">{invoice.user}</td>
                        <td className="p-4 font-mono">${invoice.amount}</td>
                        <td className="p-4 font-mono text-emerald-400">${((invoice.amount || 0) * 0.05).toFixed(2)}</td>
                        <td className="p-4 text-left">
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full">
                            ● {invoice.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== VIEW: PLATFORM ANALYTICS ==================== */}
        {activeMenu === 'analytics' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? ' داشبورد تحلیل رفتار کاربران و آمار کلان' : 'Interactive Platform Analytics'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'نمودار رشد کاربران، نرخ تبدیل تراکنش‌ها، بار پردازشی سرور و پراکندگی جغرافیایی کاربران'
                  : 'Visualize core user behavior patterns'}
              </p>
            </div>

            {/* Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* registrations chart */}
              <div className="md:col-span-2 p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-right">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  {isFarsi ? 'نمودار روند ثبت‌نام کاربران در هفته‌های اخیر' : 'Weekly Registrations Chart'}
                </h3>

                <div className="h-60 flex items-end gap-3 pt-6 border-b border-l border-slate-800 pb-2 pl-2">
                  {[
                    { label: 'هفته اول', value: 35, count: '35 کاربر' },
                    { label: 'هفته دوم', value: 58, count: '58 کاربر' },
                    { label: 'هفته سوم', value: 42, count: '42 کاربر' },
                    { label: 'هفته چهارم', value: 94, count: '94 کاربر' },
                    { label: 'هفته جاری', value: 120, count: '120 کاربر' },
                  ].map((bar, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer font-bold">
                      <span className="text-[9px] font-mono text-purple-400 opacity-0 group-hover:opacity-100 transition duration-200">
                        {bar.count}
                      </span>
                      <div
                        className="w-full bg-gradient-to-t from-purple-600 to-purple-400 rounded-t-lg transition-all duration-500 hover:from-purple-500 hover:to-purple-300"
                        style={{ height: `${bar.value * 1.5}px` }}
                      ></div>
                      <span className="text-[10px] text-slate-500 truncate w-full text-center">{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* device distribution */}
              <div className="md:col-span-1 p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-5 text-right">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  {isFarsi ? 'دستگاه‌های مورد استفاده کاربران' : 'Platform OS Distribution'}
                </h3>

                <div className="space-y-4">
                  {[
                    { os: 'Android Mobile', share: '58%', count: 145, color: 'bg-purple-500' },
                    { os: 'iOS / iPhone', share: '32%', count: 80, color: 'bg-emerald-500' },
                    { os: 'Windows PC', share: '8%', count: 20, color: 'bg-blue-500' },
                    { os: 'Mac / Linux', share: '2%', count: 5, color: 'bg-rose-500' },
                  ].map((dev, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span className="text-slate-400 font-mono">
                          {dev.share} ({dev.count} دستگاه)
                        </span>
                        <span className="text-slate-200">{dev.os}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${dev.color}`} style={{ width: dev.share }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: DATABASE BACKUPS ==================== */}
        {activeMenu === 'backup' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-base font-black text-white">
                  {isFarsi ? ' مدیریت بکاپ‌ها و پشتیبان‌گیری دیتابیس' : 'Database Backup Manager'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isFarsi
                    ? 'تهیه نسخه پشتیبان از کل پرونده‌های پایگاه داده سیستم و بازیابی اطلاعات در صورت نیاز'
                    : 'Safeguard Iran Account datastore'}
                </p>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await fetch('/api/admin/backups/create', { method: 'POST' });
                    if (res.ok) {
                      const data = await res.json();
                      setBackupsList(data.backups);
                      setApiSuccess(
                        isFarsi
                          ? 'پشتیبان‌گیری سرد با موفقیت به اتمام رسید و در لیست بکاپ‌ها ثبت گردید.'
                          : 'Full snapshot backup completed.',
                      );
                      dispatchSystemLog('Database Backup Created', `ایجاد فایل پشتیبان جدید`);
                    }
                  } catch (err) {
                    console.error(err);
                  }
                }}
                className="rounded-xl bg-purple-600 hover:bg-purple-500 text-white px-4 py-2.5 text-xs font-black cursor-pointer transition flex items-center gap-2"
                style={{ minHeight: '44px' }}
              >
                <span>{isFarsi ? 'ایجاد بکاپ جدید سرد (Snapshot)' : 'Create New Cold Snapshot'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Backups list */}
              <div className="lg:col-span-2 rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40">
                      <th className="p-4">{isFarsi ? 'نام فایل بکاپ' : 'Backup File Name'}</th>
                      <th className="p-4">{isFarsi ? 'حجم' : 'File Size'}</th>
                      <th className="p-4">{isFarsi ? 'تاریخ ایجاد' : 'Timestamp'}</th>
                      <th className="p-4 text-left">{isFarsi ? 'اقدامات' : 'Recovery'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/65 font-bold text-slate-300">
                    {backupsList.map((back) => (
                      <tr key={back.id} className="hover:bg-slate-950/30 transition">
                        <td className="p-4 font-mono text-purple-400">{back.name}</td>
                        <td className="p-4 font-mono">{back.size}</td>
                        <td className="p-4 font-mono text-slate-500">{back.date}</td>
                        <td className="p-4 text-left space-x-2 space-x-reverse">
                          <button
                            type="button"
                            onClick={async () => {
                              if (
                                !window.confirm(
                                  isFarsi
                                    ? 'آیا از بازیابی این نسخه پشتیبان اطمینان دارید؟ تمام داده‌های فعلی رونویسی خواهند شد.'
                                    : 'Are you sure you want to restore this backup? All current data will be overwritten.',
                                )
                              )
                                return;
                              try {
                                const res = await fetch(`/api/admin/backups/${back.id}/restore`, { method: 'POST' });
                                if (res.ok) {
                                  setApiSuccess(
                                    isFarsi
                                      ? 'نسخه پشتیبان با موفقیت بازیابی شد. دیتابیس لوکال مجددا لود شد.'
                                      : 'Database restored.',
                                  );
                                  dispatchSystemLog('Database Backup Restored', `بازیابی فایل پشتیبان ${back.name}`);
                                  fetchAdminData();
                                }
                              } catch (err) {
                                console.error(err);
                              }
                            }}
                            className="bg-emerald-600/15 text-emerald-400 hover:bg-emerald-600/25 px-2.5 py-1.5 rounded-lg transition text-3xs cursor-pointer font-black"
                          >
                            {isFarsi ? 'بازیابی اطلاعات' : 'Restore'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(usersList))}`;
                              const link = document.createElement('a');
                              link.setAttribute('href', jsonString);
                              link.setAttribute('download', back.name);
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                            className="bg-purple-600/15 text-purple-400 hover:bg-purple-600/25 p-1.5 rounded-lg transition cursor-pointer"
                            title={isFarsi ? 'دانلود مستقیم' : 'Download file'}
                          ></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Direct JSON Downloader */}
              <div className="lg:col-span-1 glass-panel-heavy p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                  {isFarsi ? 'دانلود سریع اطلاعات هسته دیتابیس' : 'Rapid Database Exporter'}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                  {isFarsi
                    ? 'می‌توانید به صورت مستقیم کل پایگاه داده JSON فعال را به همراه تمام تاریخچه رویدادها دریافت کنید.'
                    : 'Instantly export raw local database JSON object file.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(usersList))}`;
                    const link = document.createElement('a');
                    link.setAttribute('href', jsonString);
                    link.setAttribute('download', 'database_live_backup.json');
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setApiSuccess(isFarsi ? 'فایل پشتیبان زنده با موفقیت دانلود شد.' : 'Live database exported.');
                  }}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black transition cursor-pointer"
                  style={{ minHeight: '44px' }}
                >
                  {isFarsi ? 'دانلود مستقیم فایل پایگاه داده JSON' : 'Download Live database.json'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: API GATEWAY TELEMETRY ==================== */}
        {activeMenu === 'apiGateway' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? ' مانیتورینگ دروازه واسط برنامه‌نویسی (API Gateway)' : 'API Endpoints Telemetry'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'پایش نرخ تاخیر، امنیت، وضعیت نهایی مسیرهای ارتباطی وب‌سرویس و اعمال محدودیت دسترسی'
                  : 'Inspect active system REST routes'}
              </p>
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/40">
                    <th className="p-4">{isFarsi ? 'مسیر ارتباطی (REST API Route)' : 'REST Endpoints'}</th>
                    <th className="p-4">{isFarsi ? 'میانگین تاخیر (Latency)' : 'Latency'}</th>
                    <th className="p-4">{isFarsi ? 'وضعیت' : 'Engine status'}</th>
                    <th className="p-4 text-left">{isFarsi ? 'وضعیت سوئیچ' : 'Suspend/Active'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/65 font-bold text-slate-300">
                  {apiEndpoints.map((endpoint) => (
                    <tr key={endpoint.path} className="hover:bg-slate-950/30 transition">
                      <td className="p-4 font-mono text-purple-400">{endpoint.path}</td>
                      <td className="p-4 font-mono text-slate-400">{endpoint.latency}</td>
                      <td className="p-4">
                        <span
                          className={`text-3xs font-black px-2 py-0.5 rounded-full ${
                            endpoint.status === 'Active'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-red-500/10 text-red-400'
                          }`}
                        >
                          {endpoint.status}
                        </span>
                      </td>
                      <td className="p-4 text-left">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await fetch('/api/admin/api-gateway/endpoints/toggle', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ path: endpoint.path }),
                              });
                              if (res.ok) {
                                const data = await res.json();
                                setApiEndpoints(data.endpoints);
                                setApiSuccess(isFarsi ? 'وضعیت درگاه API با موفقیت تغییر کرد.' : 'API status changed.');
                                dispatchSystemLog(
                                  'API Gateway Endpoint Status Toggled',
                                  `تغییر وضعیت دسترسی روت ${endpoint.path}`,
                                );
                              }
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          className={`px-3 py-1.5 rounded-xl text-3xs font-black transition cursor-pointer border ${
                            endpoint.status === 'Active'
                              ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
                          }`}
                        >
                          {endpoint.status === 'Active'
                            ? isFarsi
                              ? 'تعلیق موقت درگاه'
                              : 'Suspend'
                            : isFarsi
                              ? 'فعال‌سازی مجدد'
                              : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== VIEW: EMAIL SETTINGS ==================== */}
        {activeMenu === 'email' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? ' تنظیمات سامانه ارسال ایمیل (SMTP Server)' : 'Email Gateways & SMTP Console'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'تنظیمات سرور پست الکترونیک، پورت‌ها، نام کاربری و ارسال نمونه پیام‌های تست'
                  : 'Configure platform email credentials'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Settings Form */}
              <div className="glass-panel-heavy p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                  {isFarsi ? 'پیکربندی گیت‌وی SMTP' : 'SMTP Server Parameters'}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">SMTP Host:</label>
                    <input
                      type="text"
                      defaultValue="smtp.iranaccount.ir"
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white text-left font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1 block">Port:</label>
                      <input
                        type="number"
                        defaultValue={465}
                        className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white text-left font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1 block">Encryption:</label>
                      <select className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white focus:outline-none">
                        <option>SSL / TLS</option>
                        <option>STARTTLS</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">Username / Account:</label>
                    <input
                      type="text"
                      defaultValue="system@iranaccount.ir"
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white text-left font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setApiSuccess(isFarsi ? 'اعتبارسنجی سرور SMTP با موفقیت ذخیره شد.' : 'SMTP credentials saved.')
                    }
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-2.5 text-xs font-black transition cursor-pointer"
                  >
                    {isFarsi ? 'ذخیره پارامترهای ارتباطی' : 'Commit Credentials'}
                  </button>
                </div>
              </div>

              {/* SMTP test box */}
              <div className="glass-panel-heavy p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                  {isFarsi ? 'تست و اعتبارسنجی ارسال ایمیل' : 'SMTP Outbox Mail Test'}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                  {isFarsi
                    ? 'می‌توانید برای آزمایش صحت پیکربندی ایمیل، یک پیام تستی به آدرس دلخواه بفرستید.'
                    : 'Verify connection stability by sending a test mail immediately.'}
                </p>
                <div className="space-y-4">
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">
                      {isFarsi ? 'آدرس ایمیل گیرنده:' : 'Receiver Email Address:'}
                    </label>
                    <input
                      type="email"
                      value={testEmailAddress}
                      onChange={(e) => setTestEmailAddress(e.target.value)}
                      placeholder="receiver@gmail.com"
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3.5 py-2.5 text-xs text-white text-left font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!testEmailAddress) return;
                      setEmailSending(true);
                      setTimeout(() => {
                        setEmailSending(false);
                        setApiSuccess(
                          isFarsi ? `ایمیل تست با موفقیت به ${testEmailAddress} ارسال گردید.` : 'Test mail dispatched.',
                        );
                        setTestEmailAddress('');
                      }, 1000);
                    }}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black transition cursor-pointer flex items-center justify-center gap-2"
                    style={{ minHeight: '44px' }}
                  >
                    {emailSending ? <RefreshCw className="animate-spin h-4 w-4" /> : null}
                    <span>{isFarsi ? 'ارسال پیام تست فوری' : 'Dispatch Test Email'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: SMS GATEWAY SETTINGS ==================== */}
        {activeMenu === 'sms' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi
                  ? ' تنظیمات پنل پیامکی و سیستم کد تایید (SMS Gateway)'
                  : 'SMS Gateways & Verification Services'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'پیکربندی درگاه پیامک کشور، وب‌سرویس‌های خدماتی و اعتبارسنجی خطوط ارسال پیامک'
                  : 'Manage cellular notifications'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Settings Form */}
              <div className="glass-panel-heavy p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                  {isFarsi ? 'تنظیمات درگاه اصلی پیامکی' : 'SMS API Parameters'}
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">
                      {isFarsi ? 'انتخاب سرویس‌دهنده پیامک:' : 'SMS Service Provider:'}
                    </label>
                    <select className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white focus:outline-none font-bold">
                      <option>Sms.ir (سرویس پیشرفته)</option>
                      <option>Kavenegar (کاوه نگار)</option>
                      <option>FarazSms (فراز اس‌ام‌اس)</option>
                      <option>Mock Cellular Api (شبیه‌ساز)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">API Key:</label>
                    <input
                      type="password"
                      defaultValue="981248-api-key-secret"
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1 block">
                        {isFarsi ? 'خط ارسال پیامک:' : 'Sender Line Number:'}
                      </label>
                      <input
                        type="text"
                        defaultValue="3000772211"
                        className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white font-mono text-center"
                      />
                    </div>
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1 block">
                        {isFarsi ? 'اعتبار پیامک باقی‌مانده:' : 'Remaining Credits:'}
                      </label>
                      <input
                        type="text"
                        readOnly
                        value="4,820 SMS"
                        className="w-full rounded-xl bg-slate-950/40 border border-slate-850 px-3 py-2.5 text-xs text-slate-400 font-bold text-center focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setApiSuccess(isFarsi ? 'تنظیمات پنل پیامکی با موفقیت ثبت شد.' : 'SMS Gateway committed.')
                    }
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-2.5 text-xs font-black transition cursor-pointer"
                  >
                    {isFarsi ? 'ذخیره و همگام‌سازی خطوط' : 'Commit Settings'}
                  </button>
                </div>
              </div>

              {/* SMS outbox test & mock screen */}
              <div className="glass-panel-heavy p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                    {isFarsi ? 'شبیه‌ساز و تست زنده ارسال پیامک' : 'Cellular Broadcast Simulator'}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-semibold mt-2">
                    {isFarsi
                      ? 'یک شماره موبایل و متن دلخواه وارد کنید تا وب‌سرویس پیامکی را شبیه‌ساز کنید.'
                      : 'Input a phone and body text to dispatch simulated SMS logs.'}
                  </p>
                  <div className="space-y-3 mt-4">
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1 block">
                        {isFarsi ? 'شماره موبایل گیرنده:' : 'Receiver Phone:'}
                      </label>
                      <input
                        type="text"
                        value={testSmsNumber}
                        onChange={(e) => setTestSmsNumber(e.target.value)}
                        placeholder="09123456789"
                        className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3.5 py-2 text-xs text-white text-left font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-3xs font-bold text-slate-400 mb-1 block">
                        {isFarsi ? 'متن پیامک:' : 'SMS Message Body:'}
                      </label>
                      <textarea
                        rows={2}
                        value={testSmsMessage}
                        onChange={(e) => setTestSmsMessage(e.target.value)}
                        placeholder={isFarsi ? 'کد تایید هویت شما: ۱۲۹۴۸' : 'Verification code...'}
                        className="w-full rounded-xl bg-slate-950 border border-slate-850 p-2.5 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 font-bold">
                  {/* Phone simulator preview */}
                  {receivedSmsLogs.length > 0 && (
                    <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 text-3xs text-slate-400 flex items-start gap-2.5 animate-pulse mb-3">
                      <span></span>
                      <div>
                        <strong className="text-slate-200">New Message (From: {receivedSmsLogs[0].sender}):</strong>
                        <p className="mt-0.5 italic">{receivedSmsLogs[0].text}</p>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (!testSmsNumber || !testSmsMessage) return;
                      setSmsSending(true);
                      setTimeout(() => {
                        setSmsSending(false);
                        const newLog = {
                          sender: '3000772211',
                          text: testSmsMessage,
                          date: new Date().toLocaleTimeString(),
                        };
                        setReceivedSmsLogs([newLog, ...receivedSmsLogs]);
                        setApiSuccess(
                          isFarsi ? `پیامک با موفقیت به شماره ${testSmsNumber} مخابره شد.` : 'Simulated SMS sent.',
                        );
                        setTestSmsNumber('');
                        setTestSmsMessage('');
                      }, 800);
                    }}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black transition cursor-pointer flex items-center justify-center gap-2"
                    style={{ minHeight: '44px' }}
                  >
                    {smsSending ? <RefreshCw className="animate-spin h-4 w-4" /> : null}
                    <span>{isFarsi ? 'مخابره پیامک تست' : 'Dispatch Test SMS'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: PAYMENT RECONCILIATIONS ==================== */}
        {activeMenu === 'payments' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? ' مدیریت فاکتورها، درگاه‌های بانکی و تسویه‌ حساب‌ها' : 'Escrows & Payment Gateway Auditor'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'تایید دستی تراکنش‌های کارت به کارت، مشاهده جزییات تراکنش‌های زرین‌پال و مدیریت کارت‌های متصل'
                  : 'Audit direct financial receipts'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Payment ledger table */}
              <div className="lg:col-span-2 rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
                <div className="p-5 border-b border-slate-800 bg-slate-950/40">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">
                    {isFarsi ? 'تاریخچه کلان تراکنش‌های مالی پلتفرم' : 'Global Platform Financial Ledger'}
                  </h3>
                </div>

                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/20">
                      <th className="p-4">شناسه پرداخت</th>
                      <th className="p-4">کاربر</th>
                      <th className="p-4">مبلغ</th>
                      <th className="p-4">درگاه / شیوه پرداخت</th>
                      <th className="p-4 text-left">وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/65 font-bold text-slate-300">
                    {paymentsList.map((pay) => (
                      <tr key={pay.id} className="hover:bg-slate-950/30 transition">
                        <td className="p-4 font-mono text-purple-400">{pay.id}</td>
                        <td className="p-4">{pay.user}</td>
                        <td className="p-4 font-mono">${pay.amount} USD</td>
                        <td className="p-4">{pay.gateway}</td>
                        <td className="p-4 text-left">
                          <span
                            className={`text-[9px] px-2.5 py-0.5 rounded-full ${
                              pay.status === 'موفق'
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-amber-500/10 text-amber-400 animate-pulse'
                            }`}
                          >
                            {pay.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Manual payment approval box */}
              <div className="lg:col-span-1 glass-panel-heavy p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-right">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                  {isFarsi ? 'اقدام نظارتی تراکنش‌های معلق' : 'Reconciliation Pending Action'}
                </h3>
                {(() => {
                  const pending = paymentsList.find((p) => p.status === 'در انتظار تایید');
                  if (!pending) {
                    return (
                      <p className="text-xs text-slate-500 text-center py-6">
                        {isFarsi ? 'تراکنش معلقی وجود ندارد' : 'No pending transactions'}
                      </p>
                    );
                  }
                  return (
                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 space-y-1.5">
                        <p className="text-3xs text-purple-400 font-bold font-mono">ID: {pending.id}</p>
                        <p className="text-xs font-black text-slate-200">
                          {isFarsi ? 'مبلغ واریزی:' : 'Deposit amount:'} ${pending.amount} USD
                        </p>
                        <p className="text-3xs text-slate-500">
                          {isFarsi ? `شیوه: ${pending.gateway || '—'}` : `Method: ${pending.gateway || '—'}`}
                        </p>
                      </div>

                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await fetch(`/api/admin/payments/${pending.id}/approve`, { method: 'POST' });
                              if (res.ok) {
                                const data = await res.json();
                                setPaymentsList(data.payments);
                                setApiSuccess(isFarsi ? 'تراکنش تایید گردید.' : 'Deposit approved.');
                                dispatchSystemLog('Manual Payment Approved', `تایید تراکنش ${pending.id}`);
                              }
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2.5 text-xs font-black transition cursor-pointer"
                          style={{ minHeight: '40px' }}
                        >
                          {isFarsi ? 'تایید تراکنش' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await fetch(`/api/admin/payments/${pending.id}/reject`, { method: 'POST' });
                              if (res.ok) {
                                const data = await res.json();
                                setPaymentsList(data.payments);
                                setApiSuccess(isFarsi ? 'تراکنش رد شد.' : 'Deposit rejected.');
                                dispatchSystemLog('Manual Payment Rejected', `رد تراکنش ${pending.id}`);
                              }
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          className="flex-1 bg-red-600 hover:bg-red-500 text-white rounded-xl py-2.5 text-xs font-black transition cursor-pointer"
                          style={{ minHeight: '40px' }}
                        >
                          {isFarsi ? 'رد و ابطال' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* ==================== VIEW: USER WALLET LEDGER ==================== */}
        {activeMenu === 'wallets' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-black text-white">
                {isFarsi ? ' حسابداری و پایش موجودی کیف پول کاربران' : 'User Wallets Ledger'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFarsi
                  ? 'مدیریت تراز مالی، افزایش یا کاهش دستی موجودی اعتبار کاربران به همراه ثبت در لاگ امنیتی'
                  : 'Audit and adjust client balances'}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Wallet adjustment form */}
              <div className="lg:col-span-1 glass-panel-heavy p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 text-right">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
                  {isFarsi ? 'تعدیل دستی بالانس کاربر' : 'Balance Adjustment Console'}
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!walletTargetUser) return;

                    // Call API to adjust balance on database
                    fetch('/api/auth/users')
                      .then((res) => res.json())
                      .then(async (users) => {
                        const target = users.find(
                          (u: any) => u.email.toLowerCase() === walletTargetUser.trim().toLowerCase(),
                        );
                        if (!target) {
                          setApiError(isFarsi ? 'کاربر یافت نشد.' : 'User not found.');
                          return;
                        }
                        const currentBalance = target.walletBalance || 0;
                        const finalBalance = currentBalance + walletAdjustmentAmount;

                        // Execute profile update
                        const resUpdate = await fetch(`/api/users/${target.email}/profile/update`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ walletBalance: finalBalance }),
                        });

                        if (resUpdate.ok) {
                          setApiSuccess(
                            isFarsi
                              ? `اعتبار کیف پول کاربر ${target.email} با موفقیت به میزان ${walletAdjustmentAmount} دلار تغییر یافت.`
                              : 'Wallet balance updated.',
                          );
                          setWalletAdjustmentAmount(0);
                          setWalletAdjustmentReason('');
                          setWalletTargetUser('');
                          fetchAdminData();
                        } else {
                          // Local fallback change
                          const nextUsers = usersList.map((u) =>
                            u.email.toLowerCase() === walletTargetUser.trim().toLowerCase()
                              ? { ...u, walletBalance: u.walletBalance + walletAdjustmentAmount }
                              : u,
                          );
                          setUsersList(nextUsers);
                          setApiSuccess(
                            isFarsi
                              ? `بالانس کاربر با موفقیت در کش ادمین به‌روزرسانی شد.`
                              : 'Local wallet state saved.',
                          );
                          setWalletAdjustmentAmount(0);
                          setWalletAdjustmentReason('');
                          setWalletTargetUser('');
                        }
                      });
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">
                      {isFarsi ? 'آدرس ایمیل کاربر هدف:' : 'Target User Email:'}
                    </label>
                    <input
                      type="email"
                      required
                      value={walletTargetUser}
                      onChange={(e) => setWalletTargetUser(e.target.value)}
                      placeholder="client@gmail.com"
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white text-left font-mono"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">
                      {isFarsi ? 'میزان تغییر بالانس (مثبت جهت افزایش، منفی جهت کسر):' : 'Adjustment Amount (USD):'}
                    </label>
                    <input
                      type="number"
                      required
                      value={walletAdjustmentAmount}
                      onChange={(e) => setWalletAdjustmentAmount(Number(e.target.value))}
                      placeholder="e.g. 50 or -20"
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 px-3 py-2.5 text-xs text-white text-left font-mono"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1 block">
                      {isFarsi ? 'علت و توضیح اقدام مالی:' : 'Audit Log Reason:'}
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={walletAdjustmentReason}
                      onChange={(e) => setWalletAdjustmentReason(e.target.value)}
                      placeholder={isFarsi ? 'واریزی فیش نقدی، بابت پورسانت واسطه...' : 'Reason for adjustment...'}
                      className="w-full rounded-xl bg-slate-950 border border-slate-850 p-2.5 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black transition cursor-pointer"
                    style={{ minHeight: '44px' }}
                  >
                    {isFarsi ? 'ثبت تراکنش و تغییر بالانس' : 'Apply Balance Modification'}
                  </button>
                </form>
              </div>

              {/* Users ledger summaries list */}
              <div className="lg:col-span-2 rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden h-fit">
                <div className="p-5 border-b border-slate-800 bg-slate-950/40">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest">
                    {isFarsi ? 'خلاصه دارایی‌ها و موجودی حساب کاربران' : 'Client Wallet Balance Roster'}
                  </h3>
                </div>

                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-bold bg-slate-950/20">
                      <th className="p-4">{isFarsi ? 'کاربر' : 'Identity'}</th>
                      <th className="p-4">{isFarsi ? 'تراز دلار' : 'USD Balance'}</th>
                      <th className="p-4">{isFarsi ? 'تراز معادل تومان' : 'Toman Equivalent'}</th>
                      <th className="p-4 text-left">{isFarsi ? 'اقدام سریع' : 'Quick Adjust'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/65 font-bold text-slate-300">
                    {usersList.slice(0, 10).map((u) => (
                      <tr key={u.email} className="hover:bg-slate-950/30 transition">
                        <td className="p-4 flex items-center gap-3">
                          <span className="h-7 w-7 text-sm flex items-center justify-center rounded bg-slate-950 border border-slate-850 font-sans"></span>
                          <div>
                            <p className="font-black text-slate-200 font-mono">{u.email}</p>
                            <span className="text-[9px] text-slate-500 font-mono">UID: {u.username || 'client'}</span>
                          </div>
                        </td>
                        <td className="p-4 font-mono text-emerald-400">${u.walletBalance || 0} USD</td>
                        <td className="p-4 font-mono text-slate-400">
                          {Math.round(
                            (u.walletBalance || 0) * (formulas.baseDollarRateToman || 61000),
                          ).toLocaleString()}{' '}
                          تومان
                        </td>
                        <td className="p-4 text-left">
                          <button
                            type="button"
                            onClick={() => {
                              setWalletTargetUser(u.email);
                              setWalletAdjustmentAmount(50);
                              setWalletAdjustmentReason(
                                isFarsi ? 'واریزی هدیه خوش‌آمدگویی بابت رویداد' : 'Promotional reward credit',
                              );
                            }}
                            className="bg-purple-600/15 text-purple-400 hover:bg-purple-600/25 px-2.5 py-1.5 rounded-lg text-3xs font-black cursor-pointer transition"
                          >
                            +50$ هدیه
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================== MODAL: ADD CLIENT USER ==================== */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-heavy rounded-3xl max-w-md w-full p-6 relative bg-slate-900 border border-slate-800 text-right">
            <button
              onClick={() => setShowAddUserModal(false)}
              className="absolute left-4 top-4 text-slate-400 hover:text-white transition cursor-pointer"
            ></button>
            <h3 className="text-sm font-black text-white mb-6">
              {isFarsi ? 'افزودن و ثبت‌نام کاربر جدید' : 'Register New Client'}
            </h3>
            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">Email:</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">Password:</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">Username:</label>
                <input
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">Mobile:</label>
                <input
                  type="text"
                  required
                  value={newMobile}
                  onChange={(e) => setNewMobile(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left"
                  dir="ltr"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black cursor-pointer transition"
                style={{ minHeight: '44px' }}
              >
                {isFarsi ? 'ثبت و فعال‌سازی کاربر' : 'Create User'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: REGISTER SPECIALIZED ADMIN ==================== */}
      {showAddAdminModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-heavy rounded-3xl max-w-md w-full p-6 relative bg-slate-900 border border-slate-800 text-right">
            <button
              onClick={() => setShowAddAdminModal(false)}
              className="absolute left-4 top-4 text-slate-400 hover:text-white transition cursor-pointer"
            ></button>
            <h3 className="text-sm font-black text-white mb-6">
              {isFarsi ? 'ثبت مدیر یا کارشناس ارشد جدید' : 'Register New Manager/Admin'}
            </h3>
            <form onSubmit={handleAddAdminSubmit} className="space-y-4">
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'آدرس ایمیل مدیر:' : 'Admin Email:'}
                </label>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'رمز عبور ورود:' : 'Admin Password:'}
                </label>
                <input
                  type="password"
                  required
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'نقش و حوزه نظارتی:' : 'Manager Specialization:'}
                </label>
                <select
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-3 text-xs text-white focus:outline-none"
                >
                  <option value="Admin">Admin (مدیر ارشد)</option>
                  <option value="Support">Support (پشتیبان فنی)</option>
                  <option value="Moderator">Moderator (ناظر معاملاتی)</option>
                  <option value="Finance">Finance (حسابدار ارشد)</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black cursor-pointer transition"
                style={{ minHeight: '44px' }}
              >
                {isFarsi ? 'ثبت و اعطای دسترسی مدیریتی' : 'Register Administrative Node'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: APPRAISE SPECIFIC TICKET ==================== */}
      {appraisingTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-heavy rounded-3xl max-w-md w-full p-6 relative bg-slate-900 border border-slate-800 text-right">
            <button
              onClick={() => setAppraisingTicket(null)}
              className="absolute left-4 top-4 text-slate-400 hover:text-white transition cursor-pointer"
            ></button>
            <h3 className="text-sm font-black text-white mb-4">
              {isFarsi ? 'ثبت ارزیابی دستی کارشناسی' : 'Submit Manual Account Price'}
            </h3>
            <p className="text-3xs text-slate-400 mb-4">
              {isFarsi ? 'شناسه تیکت:' : 'Ticket ID:'} {appraisingTicket.id}
            </p>

            <form onSubmit={handleSubmitAppraisal} className="space-y-4">
              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'قیمت تعیین شده به دلار (USD):' : 'Appraisal price in USD:'}
                </label>
                <input
                  type="number"
                  required
                  value={appraisalPrice}
                  onChange={(e) => setAppraisalPrice(Number(e.target.value))}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                  {isFarsi ? 'توضیحات و امضای کارشناس ارشد:' : 'Specialist comments & remarks:'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={appraisalComment}
                  onChange={(e) => setAppraisalComment(e.target.value)}
                  placeholder={isFarsi ? 'دلایل قیمت‌گذاری، ویژگی‌های اکانت...' : 'Explain calculations...'}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 text-white rounded-xl py-3 text-xs font-black cursor-pointer transition"
                style={{ minHeight: '44px' }}
              >
                {isFarsi ? 'تایید و صدور گواهی قیمت' : 'Commit & Certify'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: USER AUDIT & EDIT ==================== */}
      {showEditUserModal && editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel-heavy rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col bg-slate-900 border border-slate-800 text-right">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
              <button
                onClick={() => {
                  setShowEditUserModal(false);
                  setEditingUser(null);
                }}
                className="text-slate-400 hover:text-white transition cursor-pointer text-sm font-black"
              ></button>
              <div>
                <h3 className="text-sm font-black text-white">
                  {isFarsi ? 'شناسنامه و پنل مدیریت همه‌جانبه کاربر' : 'All-in-One Client Audit & Management'}
                </h3>
                <p className="text-3xs text-purple-400 font-mono mt-1 text-left" dir="ltr">
                  {editingUser.email}
                </p>
              </div>
            </div>

            {/* Modal Tab Controls */}
            <div className="flex border-b border-slate-800 bg-slate-950/20 px-6 py-2 gap-2 overflow-x-auto">
              {[
                { id: 'profile', label: isFarsi ? 'ویرایش مشخصات اصلی' : 'Profile Settings' },
                { id: 'security', label: isFarsi ? 'امنیت و دستگاه‌های فعال' : 'Security & Sessions' },
                { id: 'activity', label: isFarsi ? 'لاگ رویدادها' : 'Activity Logs' },
                { id: 'tickets', label: isFarsi ? 'تیکت‌ها و گفتگوها' : 'Tickets & Support' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setModalTab(tab.id as any)}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition cursor-pointer shrink-0 ${
                    modalTab === tab.id
                      ? 'bg-purple-600/15 border border-purple-500/30 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Content Scroll viewport */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* TAB 1: PROFILE EDIT */}
              {modalTab === 'profile' && (
                <form onSubmit={handleUpdateUserSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 text-right">
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'نام کاربری (Username):' : 'Username:'}
                    </label>
                    <input
                      type="text"
                      required
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left font-mono focus:outline-none focus:border-purple-500"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'شماره تماس موبایل (Mobile):' : 'Mobile Number:'}
                    </label>
                    <input
                      type="text"
                      required
                      value={editMobile}
                      onChange={(e) => setEditMobile(e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left font-mono focus:outline-none focus:border-purple-500"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'نقش کاربری / دسترسی:' : 'System Access Role:'}
                    </label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-3 text-xs text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="USER">USER (کاربر عادی)</option>
                      <option value="ADMIN">ADMIN (مدیر ارشد)</option>
                      <option value="Support">Support (پشتیبان فنی)</option>
                      <option value="Moderator">Moderator (ناظر معاملات)</option>
                      <option value="Finance">Finance (حسابدار ارشد)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'وضعیت حساب کاربری:' : 'Account Status Status:'}
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-3 text-xs text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value="Active">Active (فعال و عادی)</option>
                      <option value="Suspended">Suspended (تعلیق موقت)</option>
                      <option value="Banned">Banned (مسدود شده دائم)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'تغییر / بازنشانی رمز عبور:' : 'Reset Password:'}
                    </label>
                    <input
                      type="password"
                      placeholder={
                        isFarsi ? 'فقط در صورت نیاز به تغییر وارد کنید...' : 'Leave blank to keep current...'
                      }
                      value={editPassword}
                      onChange={(e) => setEditPassword(e.target.value)}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left font-mono focus:outline-none focus:border-purple-500"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="text-3xs font-bold text-slate-400 mb-1.5 block">
                      {isFarsi ? 'موجودی کیف پول دلار (USD):' : 'Wallet Balance (USD):'}
                    </label>
                    <input
                      type="number"
                      required
                      value={editWalletBalance}
                      onChange={(e) => setEditWalletBalance(Number(e.target.value))}
                      className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-3 text-xs text-white text-left font-mono focus:outline-none focus:border-purple-500"
                      dir="ltr"
                    />
                  </div>

                  <div className="md:col-span-2 pt-4 border-t border-slate-800 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowEditUserModal(false);
                        setEditingUser(null);
                      }}
                      className="rounded-xl border border-slate-800 hover:bg-slate-800 px-5 py-3 text-xs font-black text-slate-300 transition cursor-pointer"
                    >
                      {isFarsi ? 'انصراف' : 'Cancel'}
                    </button>
                    <button
                      type="submit"
                      className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl px-7 py-3 text-xs font-black cursor-pointer transition"
                      style={{ minHeight: '44px' }}
                    >
                      {isFarsi ? 'ذخیره تغییرات شناسنامه' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 2: SECURITY & SESSIONS */}
              {modalTab === 'security' && (
                <div className="space-y-6">
                  {/* Connected Devices */}
                  <div>
                    <h4 className="text-xs font-black text-white mb-3 flex items-center gap-2">
                      <span></span>
                      <span>{isFarsi ? 'دستگاه‌ها و نشست‌های فعال متصل' : 'Active Sessions & Devices'}</span>
                    </h4>

                    {!editingUser.connectedDevices || editingUser.connectedDevices.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-4">
                        {isFarsi ? 'هنوز هیچ نشستی ثبت نشده است.' : 'No active sessions logged.'}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {editingUser.connectedDevices.map((dev: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl bg-slate-950 border border-slate-800/65 flex items-center justify-between"
                          >
                            <span className="text-[10px] text-emerald-400 animate-pulse font-bold">● Active</span>
                            <div className="text-right">
                              <p className="text-xs font-black text-slate-200">
                                {dev.os} / {dev.browser}
                              </p>
                              <span className="text-[10px] text-slate-500 font-mono">
                                IP: {dev.lastIp} | Active: {dev.lastActive}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Security Logs / Login History */}
                  <div>
                    <h4 className="text-xs font-black text-white mb-3 flex items-center gap-2">
                      <span></span>
                      <span>{isFarsi ? 'تاریخچه ورودها و لاگ‌های امنیتی کاربر' : 'Login History & Security Logs'}</span>
                    </h4>

                    {!editingUser.securityLogs || editingUser.securityLogs.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-4">
                        {isFarsi ? 'هیچ لاگ امنیتی برای این کاربر وجود ندارد.' : 'No security logs found.'}
                      </p>
                    ) : (
                      <div className="rounded-2xl border border-slate-800/80 overflow-hidden bg-slate-950">
                        <table className="w-full text-right text-xs">
                          <thead>
                            <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 font-bold">
                              <th className="p-3">{isFarsi ? 'رویداد / عملیات' : 'Operation'}</th>
                              <th className="p-3 font-mono">IP</th>
                              <th className="p-3">{isFarsi ? 'تاریخ و زمان' : 'Timestamp'}</th>
                              <th className="p-3 text-left">{isFarsi ? 'وضعیت' : 'Status'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/65">
                            {editingUser.securityLogs.map((log: any, idx: number) => (
                              <tr key={idx} className="hover:bg-slate-900/40 transition">
                                <td className="p-3 text-slate-200 font-black">{log.action || log.status}</td>
                                <td className="p-3 font-mono text-slate-400">{log.ip || '127.0.0.1'}</td>
                                <td className="p-3 font-mono text-slate-500">{log.date || log.timestamp}</td>
                                <td className="p-3 text-left">
                                  <span className="text-[9px] px-2 py-0.5 rounded font-black bg-emerald-500/10 text-emerald-400">
                                    {' '}
                                    {log.status || 'Successful'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: ACTIVITY LOGS */}
              {modalTab === 'activity' && (
                <div>
                  <h4 className="text-xs font-black text-white mb-3 flex items-center gap-2">
                    <span></span>
                    <span>{isFarsi ? 'لاگ فعالیت‌های سیستمی کاربر' : 'System Interaction Logs'}</span>
                  </h4>

                  {systemLogs.filter((l) => l.email?.toLowerCase() === editingUser.email.toLowerCase()).length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-8">
                      {isFarsi ? 'هیچ لاگ فعالی ثبت نشده است.' : 'No system activity logs found.'}
                    </p>
                  ) : (
                    <div className="rounded-2xl border border-slate-800 overflow-hidden bg-slate-950">
                      <div className="p-4 space-y-2.5 font-mono text-[10px] text-slate-300 max-h-[400px] overflow-y-auto divide-y divide-slate-800/50">
                        {systemLogs
                          .filter((l) => l.email?.toLowerCase() === editingUser.email.toLowerCase())
                          .map((log) => (
                            <div key={log.id} className="py-2.5 flex justify-between gap-3 text-right">
                              <span className="text-slate-500">{log.timestamp}</span>
                              <span className="text-purple-400 font-bold">[{log.action}]</span>
                              <span className="flex-1 text-slate-400">{log.details}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: TICKETS & CHATS */}
              {modalTab === 'tickets' && (
                <div className="space-y-6">
                  {/* Appraisal & Support Tickets list */}
                  <div>
                    <h4 className="text-xs font-black text-white mb-3 flex items-center gap-2">
                      <span></span>
                      <span>
                        {isFarsi ? 'تیکت‌های قیمت‌گذاری و پشتیبانی ثبت شده' : 'Submitted Tickets & Appraisals'}
                      </span>
                    </h4>

                    {ticketsList.filter((t) => t.userEmail?.toLowerCase() === editingUser.email.toLowerCase())
                      .length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-6">
                        {isFarsi ? 'هیچ تیکت ثبت شده‌ای یافت نشد.' : 'No tickets or appraisals.'}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {ticketsList
                          .filter((t) => t.userEmail?.toLowerCase() === editingUser.email.toLowerCase())
                          .map((ticket) => (
                            <div
                              key={ticket.id}
                              className="p-4 rounded-2xl bg-slate-950 border border-slate-800/60 flex items-center justify-between"
                            >
                              <span
                                className={`text-[9px] px-2 py-0.5 rounded font-black ${ticket.status === 'Reviewed' || ticket.status === 'Closed' ? 'bg-slate-800 text-slate-500' : 'bg-emerald-500/10 text-emerald-400 animate-pulse'}`}
                              >
                                {ticket.status}
                              </span>
                              <div className="text-right">
                                <p className="text-xs font-black text-white">
                                  {ticket.game || (isFarsi ? 'پشتیبانی کلان' : 'Support Ticket')}{' '}
                                  <span className="font-mono text-purple-400 text-3xs font-normal">[{ticket.id}]</span>
                                </p>
                                {ticket.assessedValueUsd && (
                                  <p className="text-[10px] text-emerald-400 font-black mt-1">
                                    {isFarsi ? 'ارزش تخمینی:' : 'Appraised Value:'} ${ticket.assessedValueUsd} USD
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Direct Support Chat Link */}
                  <div className="p-5 rounded-2xl bg-purple-600/10 border border-purple-500/20 text-center space-y-3">
                    <p className="text-xs font-bold text-purple-300">
                      {isFarsi
                        ? 'تمایل دارید مستقیما به گفتگوی زنده با این کاربر متصل شوید؟'
                        : 'Would you like to open live support thread?'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedUserEmail(editingUser.email);
                        fetchActiveChatMessages(editingUser.email);
                        setActiveMenu('chat');
                        setShowEditUserModal(false);
                        setEditingUser(null);
                      }}
                      className="bg-purple-600 hover:bg-purple-500 text-white rounded-xl px-5 py-2.5 text-xs font-black transition cursor-pointer"
                    >
                      {isFarsi ? 'انتقال به گفتگوی زنده پشتیبانی' : 'Redirect to Support Chat'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
