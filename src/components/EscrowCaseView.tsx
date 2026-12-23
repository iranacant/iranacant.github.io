import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  User,
  Shield,
  FileText,
  Send,
  Paperclip,
  AlertTriangle,
  ArrowRight,
  Lock,
  Plus,
  Phone,
  ExternalLink,
  MessageSquare,
  Download,
  CornerUpLeft,
  Mic,
  Volume2,
  FileArchive,
  Trash,
  RefreshCw,
} from 'lucide-react';
import { isAdminRole } from '../lib/auth';

interface EscrowCaseViewProps {
  caseId: string;
  userEmail: string | null;
  isFarsi: boolean;
  onBack: () => void;
}

export default function EscrowCaseView({ caseId, userEmail, isFarsi, onBack }: EscrowCaseViewProps) {
  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [messageText, setMessageText] = useState('');
  const [replyToMsg, setReplyToMsg] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);

  // Admin states
  const [newNoteText, setNewNoteText] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [adminsList, setAdminsList] = useState<any[]>([]);

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const chatScrollerRef = useRef<HTMLDivElement>(null);
  const hasCaseRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check if logged-in user is admin/moderator/support
  const adminRole = typeof window !== 'undefined' ? localStorage.getItem('userRole') : null;
  const isAdmin = isAdminRole(adminRole) || (userEmail && caseData?.manager === userEmail);

  // Fetch case details
  const fetchCaseDetails = async () => {
    try {
      const res = await fetch(`/api/cases/${caseId}?email=${encodeURIComponent(userEmail || '')}`);
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'خطا در دریافت اطلاعات پرونده.');
      }
      const data = await res.json();
      hasCaseRef.current = true;
      setCaseData(data);
      setError(null);
    } catch (err: any) {
      if (!hasCaseRef.current) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch admins list for assignment
  const fetchAdmins = async () => {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const users = await res.json();
        const admins = users.filter((u: any) => u.role === 'ADMIN' || u.role === 'Super Admin' || u.role === 'Support');
        setAdminsList(admins);
      }
    } catch (e) {
      console.error('Error fetching admins:', e);
    }
  };

  useEffect(() => {
    fetchCaseDetails();
    fetchAdmins();

    // Auto poll for updates every 4 seconds
    const interval = setInterval(() => {
      fetchCaseDetails();
    }, 4000);

    return () => clearInterval(interval);
  }, [caseId]);

  // Scroll to bottom of chat when new messages arrive
  useEffect(() => {
    const node = chatScrollerRef.current;
    if (!node) return;
    const nearBottom = node.scrollHeight - node.scrollTop - node.clientHeight < 120;
    if (nearBottom) node.scrollTop = node.scrollHeight;
  }, [caseData?.chat]);

  // Handle message sending
  const handleSendMessage = async (fileInfo?: { url: string; name: string; type: string }) => {
    if (!messageText.trim() && !fileInfo) return;

    try {
      const payload: any = {
        sender: userEmail,
        text: messageText,
        replyToId: replyToMsg ? replyToMsg.id : undefined,
      };

      if (fileInfo) {
        payload.fileUrl = fileInfo.url;
        payload.fileName = fileInfo.name;
        payload.fileType = fileInfo.type;
      }

      const res = await fetch(`/api/cases/${caseId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setCaseData(data.case);
        setMessageText('');
        setReplyToMsg(null);
      }
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  // Handle file uploading
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = reader.result as string;
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            base64Data,
          }),
        });

        if (res.ok) {
          const uploadResult = await res.json();
          let fType = 'other';
          if (file.type.startsWith('image/')) fType = 'image';
          else if (file.type.startsWith('video/')) fType = 'video';
          else if (file.type.includes('pdf')) fType = 'pdf';
          else if (file.type.includes('zip') || file.type.includes('rar')) fType = 'zip';

          await handleSendMessage({
            url: uploadResult.url,
            name: file.name,
            type: fType,
          });
        }
      } catch (err) {
        console.error('Upload failed:', err);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Handle Voice Recording Simulation
  const handleVoiceRecord = () => {
    if (recording) {
      setRecording(false);
      setError(isFarsi ? 'ضبط صدا نیازمند آپلود فایل واقعی است.' : 'Voice notes require a real file upload.');
    } else {
      setRecording(true);
      setTimeout(() => {
        if (recording) setRecording(false);
      }, 10000); // safety timeout
    }
  };

  // Handle internal notes
  const handleAddInternalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    try {
      const res = await fetch(`/api/cases/${caseId}/internal-notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminEmail: userEmail,
          text: newNoteText,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCaseData(data.case);
        setNewNoteText('');
      }
    } catch (err) {
      console.error('Error adding internal note:', err);
    }
  };

  // Handle status/attributes update by Admin
  const handleUpdateCaseStatus = async (fields: {
    status?: string;
    priority?: string;
    paymentStatus?: string;
    authStatus?: string;
  }) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/cases/${caseId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fields,
          userEmail,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCaseData(data.case);
      }
    } catch (err) {
      console.error('Error updating status:', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Handle assigning manager
  const handleAssignManager = async (managerEmail: string) => {
    try {
      const res = await fetch(`/api/cases/${caseId}/manager`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          manager: managerEmail,
          userEmail,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCaseData(data.case);
      }
    } catch (err) {
      console.error('Error assigning manager:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <RefreshCw className="h-8 w-8 text-purple-500 animate-spin mb-4" />
        <p className="text-xs text-slate-500 font-mono">
          {isFarsi ? 'در حال بارگذاری اطلاعات پرونده واسطه‌گری...' : 'Loading escrow case folder...'}
        </p>
      </div>
    );
  }

  if (error || !caseData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6 bg-red-500/5 border border-red-500/20 rounded-3xl">
        <AlertTriangle className="h-10 w-10 text-red-500 mb-3" />
        <p className="text-sm font-bold text-slate-900 dark:text-white mb-2">
          {isFarsi ? 'دسترسی غیرمجاز یا پرونده یافت نشد.' : 'Unauthorized access or case not found.'}
        </p>
        <p className="text-xs text-slate-500 max-w-md leading-relaxed">
          {isFarsi
            ? 'شما اجازه دسترسی به این پرونده را ندارید یا لینک پرونده صحیح نمی‌باشد.'
            : 'You are not authorized to view this escrow case. Please check the Case ID.'}
        </p>
        <button
          onClick={onBack}
          className="mt-6 flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2 text-xs font-bold cursor-pointer transition"
        >
          <ArrowRight className="h-4 w-4" />
          <span>{isFarsi ? 'بازگشت به پنل کاربری' : 'Back to Dashboard'}</span>
        </button>
      </div>
    );
  }

  // Find referenced reply message
  const getReplyMessage = (replyId: string) => {
    return caseData.chat.find((m: any) => m.id === replyId);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.05)]">
        <div className="absolute top-[-20%] left-[-10%] w-[30%] h-[150%] rounded-full bg-purple-600/5 blur-[50px] pointer-events-none" />

        <div>
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 font-bold mb-2.5 transition cursor-pointer"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>{isFarsi ? 'بازگشت به تاریخچه تیکت‌ها و معاملات' : 'Back to Dashboard'}</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-white">
                  {isFarsi ? 'پرونده امن واسطه‌گری آنلاین' : 'Secure Online Escrow Case'}
                </h1>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono font-bold">
                  {isFarsi ? 'چنل رمزگذاری شده' : 'Secured'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 font-mono">
                {isFarsi ? 'شناسه یکتا:' : 'Case ID:'} <span className="text-purple-400 font-black">{caseData.id}</span>{' '}
                • {isFarsi ? 'تاریخ ثبت:' : 'Created:'} {caseData.createdAt}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchCaseDetails}
            className="p-3 bg-slate-950 hover:bg-slate-950/80 text-slate-300 rounded-xl border border-slate-800 hover:border-slate-700 transition cursor-pointer"
            title={isFarsi ? 'بروزرسانی زنده' : 'Refresh'}
          >
            <RefreshCw className="h-4.5 w-4.5" />
          </button>
          <div className="px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-center">
            <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
              {isFarsi ? 'وضعیت پرونده' : 'STATUS'}
            </p>
            <p className="text-xs font-black text-purple-400 mt-0.5">{caseData.status}</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Chat, Right Details & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Chat Panel & Internal Notes */}
        <div className="lg:col-span-2 space-y-6 flex flex-col h-[750px]">
          {/* Chat Window Frame */}
          <div className="flex-1 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col overflow-hidden shadow-xl">
            {/* Chat header */}
            <div className="p-4 bg-slate-950/60 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-xs font-bold text-slate-200">
                  {isFarsi ? 'گفتگوی امن سه طرفه (خریدار • فروشنده • کارشناس واسطه)' : 'Secured Triple-way Live Room'}
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                {isFarsi ? 'مدیر رسیدگی:' : 'Escrow Agent:'}{' '}
                <span className="text-slate-300 font-semibold">{caseData.manager}</span>
              </span>
            </div>

            {/* Messages container */}
            <div ref={chatScrollerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {caseData.chat.map((msg: any) => {
                const isSystem = msg.sender === 'system';
                const isMe = msg.sender.toLowerCase() === userEmail?.toLowerCase();
                const isAgent = caseData.manager && msg.sender.toLowerCase() === caseData.manager.toLowerCase();

                const replyTo = msg.replyToId ? getReplyMessage(msg.replyToId) : null;

                return (
                  <div
                    key={msg.id}
                    className={`flex w-full flex-col ${isSystem ? 'items-center' : isMe ? 'items-end' : 'items-start'}`}
                    dir="ltr"
                  >
                    {isSystem ? (
                      <div className="my-2 px-4 py-1.5 rounded-full bg-slate-950/80 border border-slate-800 text-[10px] text-slate-400 max-w-[80%] text-center leading-relaxed">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="max-w-[85%] sm:max-w-[75%] space-y-1">
                        {/* Sender tag */}
                        <div
                          className={`flex items-center gap-1.5 px-1 text-[10px] ${isMe ? 'justify-end text-purple-400' : 'text-slate-400'}`}
                        >
                          <span className="font-black">{msg.senderName}</span>
                          {isAgent && (
                            <span className="text-[8px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1 rounded">
                              {isFarsi ? 'کارشناس رسمی' : 'Middleman Agent'}
                            </span>
                          )}
                        </div>

                        {/* Message body */}
                        <div
                          className={`p-3.5 rounded-2xl border text-xs relative group ${
                            isMe
                              ? 'bg-[#244A70] border-[#3B82F6]/40 text-white rounded-tr-none'
                              : isAgent
                                ? 'bg-[#243342] border-indigo-500/20 text-slate-100 rounded-tl-none'
                                : 'bg-[#17212B] border-[#243342] text-slate-100 rounded-tl-none'
                          }`}
                        >
                          {/* Render Reply link */}
                          {replyTo && (
                            <div className="p-2 mb-2 bg-slate-900/80 rounded-lg border-l-2 border-purple-500 text-[10px] text-slate-400 text-right truncate">
                              <span className="font-semibold block text-[8px] text-purple-400">
                                {replyTo.senderName}
                              </span>
                              {replyTo.text}
                            </div>
                          )}

                          {/* Text content */}
                          {msg.text && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>}

                          {/* File / Attachment content */}
                          {msg.fileUrl && (
                            <div className="mt-2.5 p-3.5 bg-slate-900/90 rounded-xl border border-slate-800 flex items-center justify-between gap-3 text-right">
                              <div className="flex items-center gap-2 truncate">
                                {msg.fileType === 'image' && (
                                  <Paperclip className="h-4 w-4 text-emerald-400 shrink-0" />
                                )}
                                {msg.fileType === 'pdf' && <FileText className="h-4 w-4 text-red-400 shrink-0" />}
                                {msg.fileType === 'zip' && <FileArchive className="h-4 w-4 text-amber-400 shrink-0" />}
                                {msg.fileType === 'voice' && <Volume2 className="h-4 w-4 text-purple-400 shrink-0" />}
                                <div className="truncate">
                                  <p className="text-[10px] font-black text-slate-200 truncate">{msg.fileName}</p>
                                  <p className="text-[8px] text-slate-500 uppercase font-mono mt-0.5">{msg.fileType}</p>
                                </div>
                              </div>
                              <a
                                href={msg.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 bg-slate-950 hover:bg-slate-800 text-purple-400 rounded-lg border border-slate-800 hover:border-purple-500/30 transition shrink-0 cursor-pointer"
                                title={isFarsi ? 'دانلود فایل' : 'Download'}
                              >
                                <Download className="h-3.5 w-3.5" />
                              </a>
                            </div>
                          )}

                          {/* micro actions */}
                          <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-slate-800/40 text-[9px] text-slate-500">
                            <span>
                              {msg.createdAt}
                              {msg.editedAt ? (isFarsi ? ' · ویرایش' : ' · edited') : ''}
                              {(msg.readBy || []).some((r: string) => r !== msg.sender) ? ' · ' : ''}
                            </span>
                            <span className="flex items-center gap-2 opacity-0 group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={() => setReplyToMsg(msg)}
                                className="text-purple-300 font-bold"
                              >
                                {isFarsi ? 'پاسخ' : 'Reply'}
                              </button>
                              <button
                                type="button"
                                onClick={() => navigator.clipboard?.writeText(msg.text || '')}
                                className="text-slate-300 font-bold"
                              >
                                {isFarsi ? 'کپی' : 'Copy'}
                              </button>
                              {isMe && (
                                <>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const next = window.prompt(isFarsi ? 'متن جدید' : 'New text', msg.text);
                                      if (!next) return;
                                      const res = await fetch(`/api/cases/${caseId}/message/${msg.id}/edit`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ email: userEmail, text: next }),
                                      });
                                      if (res.ok) setCaseData((await res.json()).case);
                                    }}
                                    className="text-slate-300 font-bold"
                                  >
                                    {isFarsi ? 'ویرایش' : 'Edit'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      const res = await fetch(`/api/cases/${caseId}/message/${msg.id}/delete`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ email: userEmail }),
                                      });
                                      if (res.ok) setCaseData((await res.json()).case);
                                    }}
                                    className="text-red-300 font-bold"
                                  >
                                    {isFarsi ? 'حذف' : 'Delete'}
                                  </button>
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={chatBottomRef} />
            </div>

            {/* File uploading overlay */}
            {uploading && (
              <div className="p-3 bg-slate-950 border-t border-slate-800 text-center text-xs text-purple-400 font-mono animate-pulse">
                ⏳ {isFarsi ? 'در حال آپلود و رمزگذاری فایل پیوست...' : 'Encrypting & uploading document...'}
              </div>
            )}

            {/* Recording notification overlay */}
            {recording && (
              <div className="p-3 bg-red-500/15 border-t border-red-500/20 text-center text-xs text-red-400 font-bold flex items-center justify-center gap-2 animate-pulse">
                <Mic className="h-4.5 w-4.5 text-red-500 animate-bounce" />
                <span>
                  {isFarsi
                    ? 'صدا در حال ضبط است... (کلیک مجدد جهت ارسال)'
                    : 'Recording voice note... (click mic again to send)'}
                </span>
              </div>
            )}

            {/* Message Reply Indicator */}
            {replyToMsg && (
              <div className="p-3 bg-purple-600/10 border-t border-purple-500/20 flex justify-between items-center text-xs text-purple-300">
                <div className="truncate">
                  <span className="font-bold block text-[9px] text-purple-400">
                    {isFarsi ? 'پاسخ به:' : 'Replying to:'} {replyToMsg.senderName}
                  </span>
                  <span className="truncate block mt-0.5">{replyToMsg.text || replyToMsg.fileName}</span>
                </div>
                <button
                  onClick={() => setReplyToMsg(null)}
                  className="text-[10px] text-slate-500 hover:text-white font-bold cursor-pointer"
                >
                  {isFarsi ? 'لغو پاسخ' : 'Cancel'}
                </button>
              </div>
            )}

            {/* Chat Input controls */}
            <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-xl transition cursor-pointer shrink-0"
                title={isFarsi ? 'افزودن فایل / مدرک' : 'Attach file'}
              >
                <Paperclip className="h-4.5 w-4.5" />
              </button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />

              <button
                type="button"
                onClick={handleVoiceRecord}
                className={`p-3 rounded-xl border transition shrink-0 cursor-pointer ${
                  recording
                    ? 'bg-red-500/20 border-red-500 text-red-400 animate-bounce'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white'
                }`}
                title={isFarsi ? 'ارسال پیام صوتی' : 'Voice message'}
              >
                <Mic className="h-4.5 w-4.5" />
              </button>

              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={isFarsi ? 'پیام خود را تایپ کنید...' : 'Type safe message...'}
                className="flex-1 bg-slate-900 border border-slate-800 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-purple-500/60 transition"
                style={{ minHeight: '44px' }}
              />

              <button
                type="button"
                onClick={() => handleSendMessage()}
                className="p-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl transition cursor-pointer shrink-0"
              >
                <Send className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {/* Internal Admin Notes (Only visible to admin/moderator) */}
          {isAdmin && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-black text-amber-400 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Shield className="h-4 w-4" />
                <span> یادداشت‌های داخلی مدیران (مخفی از خریدار و فروشنده)</span>
              </h3>

              <form onSubmit={handleAddInternalNote} className="flex gap-2">
                <input
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="افزودن یادداشت جدید..."
                  className="flex-1 bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl px-4 py-2 text-xs font-black transition cursor-pointer"
                >
                  {' '}
                  افزودن
                </button>
              </form>

              <div className="space-y-2 max-h-[150px] overflow-y-auto">
                {caseData.internalNotes && caseData.internalNotes.length === 0 ? (
                  <p className="text-[10px] text-slate-500 text-center py-2">
                    هیچ یادداشت داخلی برای این پرونده ثبت نشده است.
                  </p>
                ) : (
                  caseData.internalNotes?.map((note: any) => (
                    <div key={note.id} className="p-3 bg-slate-950 border border-slate-800/60 rounded-xl">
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
          )}
        </div>

        {/* Right column: Details, Timeline, Admin management */}
        <div className="space-y-6">
          {/* Timeline Visualizer */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 mb-4">
              {isFarsi ? '⏱ تایملاین و مراحل کار پرونده' : 'Milestone Timeline'}
            </h3>

            <div className="space-y-3.5 relative border-r border-slate-800 mr-2.5 pr-4">
              {caseData.timeline.map((step: any, idx: number) => {
                const isCurrent = !step.done && (idx === 0 || caseData.timeline[idx - 1].done);
                return (
                  <div key={step.key} className="relative flex items-start gap-3 text-right">
                    {/* Circle Indicator */}
                    <span
                      className={`absolute right-[-21px] top-1.5 w-2.5 h-2.5 rounded-full z-10 border ${
                        step.done
                          ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                          : isCurrent
                            ? 'bg-purple-500 border-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.5)] animate-pulse'
                            : 'bg-slate-800 border-slate-700'
                      }`}
                    />

                    <div className="flex-1">
                      <p
                        className={`text-xs font-bold ${
                          step.done ? 'text-slate-200' : isCurrent ? 'text-purple-400 font-extrabold' : 'text-slate-500'
                        }`}
                      >
                        {step.title}
                      </p>
                      {step.done && step.date && (
                        <span className="text-[9px] text-slate-500 font-mono block mt-0.5">{step.date}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2">
              {isFarsi ? ' جزئیات معامله' : 'Deal Details Folder'}
            </h3>

            <div className="space-y-3 font-mono text-[11px]">
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-500">{isFarsi ? 'مبلغ معامله:' : 'Deal Amount:'}</span>
                <span className="text-purple-400 font-bold">{caseData.details.dealAmount || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-500">{isFarsi ? 'پلتفرم معامله:' : 'Platform:'}</span>
                <span className="text-slate-300 font-semibold">{caseData.details.platform}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-500">{isFarsi ? 'آیدی پلتفرم:' : 'Platform ID:'}</span>
                <span className="text-slate-300 font-semibold">@{caseData.details.platformId}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-500">{isFarsi ? 'تلفن تماس:' : 'Phone Number:'}</span>
                <span className="text-slate-300">{caseData.details.phoneNumber}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-500">{isFarsi ? 'اولویت پرونده:' : 'Priority:'}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    caseData.priority === 'Critical'
                      ? 'bg-red-500/10 text-red-400'
                      : caseData.priority === 'High'
                        ? 'bg-amber-500/10 text-amber-400'
                        : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {caseData.priority}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800">
                <span className="text-slate-500">{isFarsi ? 'پرداخت سپرده:' : 'Payment:'}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    caseData.paymentStatus === 'Paid'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-red-500/10 text-red-400'
                  }`}
                >
                  {caseData.paymentStatus === 'Paid'
                    ? isFarsi
                      ? 'پرداخت شده'
                      : 'Paid'
                    : isFarsi
                      ? 'معلق'
                      : 'Awaiting'}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-500">{isFarsi ? 'احراز هویت طرفین:' : 'KYC Verification:'}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    caseData.authStatus === 'Verified'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {caseData.authStatus === 'Verified'
                    ? isFarsi
                      ? 'تایید شده'
                      : 'Verified'
                    : isFarsi
                      ? 'تایید نشده'
                      : 'Not Verified'}
                </span>
              </div>
            </div>

            {/* General Description */}
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
              <p className="text-[10px] text-slate-400 font-bold mb-1">
                {isFarsi ? 'شرح توافق و جزئیات:' : 'Agreement Details:'}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                {caseData.details.dealDetails || (isFarsi ? 'هیچ توضیحی ثبت نشده است.' : 'No description provided.')}
              </p>
            </div>

            {/* Security Notice Card */}
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-2.5 text-right font-sans">
              <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-amber-500">
                  {isFarsi ? 'دستورالعمل امنیتی واسطه‌گری' : 'Escrow Security Guidelines'}
                </p>
                <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                  {isFarsi
                    ? '۱. هرگز اطلاعات اکانت را قبل از تایید پرداخت توسط کارشناس ارسال نکنید.\n۲. احراز هویت دو مرحله‌ای الزامی است.\n۳. تمام ارتباطات باید در این پرونده ثبت گردد.'
                    : '1. Never share credentials until the agent confirms deposit.\n2. Double factor authorization is required.\n3. All agreements must be documented here.'}
                </p>
              </div>
            </div>
          </div>

          {/* Admin Action Box (Only visible to Authorized Administrator) */}
          {isAdmin && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <h3 className="text-xs font-black text-purple-400 border-b border-slate-800 pb-2 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span> ابزارها و پنل مدیریتی پرونده</span>
              </h3>

              {/* Status Update Select */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 font-bold block">وضعیت فعلی پرونده:</label>
                <select
                  value={caseData.status}
                  onChange={(e) => handleUpdateCaseStatus({ status: e.target.value })}
                  disabled={updatingStatus}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2 focus:outline-none"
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

              {/* Priority Select */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 font-bold block">اولویت پرونده:</label>
                <select
                  value={caseData.priority}
                  onChange={(e) => handleUpdateCaseStatus({ priority: e.target.value })}
                  disabled={updatingStatus}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2 focus:outline-none"
                  style={{ minHeight: '38px' }}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              {/* Payment Select */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 font-bold block">وضعیت پرداخت سپرده:</label>
                <select
                  value={caseData.paymentStatus}
                  onChange={(e) => handleUpdateCaseStatus({ paymentStatus: e.target.value })}
                  disabled={updatingStatus}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2 focus:outline-none"
                  style={{ minHeight: '38px' }}
                >
                  <option value="Awaiting Payment">Awaiting Payment</option>
                  <option value="Paid">Paid</option>
                  <option value="Refunded">Refunded</option>
                  <option value="None">None</option>
                </select>
              </div>

              {/* KYC Select */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 font-bold block">وضعیت احراز هویت (KYC):</label>
                <select
                  value={caseData.authStatus}
                  onChange={(e) => handleUpdateCaseStatus({ authStatus: e.target.value })}
                  disabled={updatingStatus}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2 focus:outline-none"
                  style={{ minHeight: '38px' }}
                >
                  <option value="Not Verified">Not Verified</option>
                  <option value="Verified">Verified</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              {/* Assign Manager Select */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-500 font-bold block">تعیین مدیر و کارشناس رسیدگی:</label>
                <select
                  value={caseData.manager}
                  onChange={(e) => handleAssignManager(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2 focus:outline-none"
                  style={{ minHeight: '38px' }}
                >
                  <option value="در انتظار تعیین مدیر">در انتظار تعیین مدیر</option>
                  {adminsList.map((adm: any) => (
                    <option key={adm.email} value={adm.email}>
                      {adm.email}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
