import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCheck, Copy, Pencil, Reply, Search, Send, Trash2 } from 'lucide-react';
import { isSupportIdentity } from '../lib/static-api';

type ChatMessage = {
  id: string;
  clientMessageId?: string;
  conversationId: string;
  sender: string;
  receiver: string;
  senderName?: string;
  text: string;
  replyToId?: string | null;
  createdAt?: string;
  createdAtIso: string;
  editedAt?: string | null;
  deleted?: boolean;
  readBy?: string[];
  status?: 'pending' | 'delivered' | 'read' | 'failed';
  failed?: boolean;
};

type Conversation = {
  id: string;
  email: string;
  username: string;
  lastMessage: string;
  lastAt: string;
  unread: number;
  online?: boolean;
};

interface MessengerProps {
  userEmail: string;
  isFarsi: boolean;
  mode: 'user' | 'admin';
}

const EDIT_WINDOW_MS = 15 * 60 * 1000;

export default function Messenger({ userEmail, isFarsi, mode }: MessengerProps) {
  const email = userEmail.trim().toLowerCase();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(mode === 'user' ? `support:${email}` : null);
  const activeIdRef = useRef<string | null>(activeId);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const [showList, setShowList] = useState(mode === 'admin');
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const seenIds = useRef<Set<string>>(new Set());
  const draftRef = useRef('');

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    if (mode !== 'admin') return;
    const incoming = conversations.find((item) => item.unread > 0);
    const target = incoming || (!activeIdRef.current ? conversations.find((item) => item.lastMessage) : undefined);
    if (!target || activeIdRef.current === target.id) return;
    if (incoming && draftRef.current.trim()) return;
    activeIdRef.current = target.id;
    setActiveId(target.id);
    setShowList(false);
  }, [conversations, mode]);

  const loadConversations = async () => {
    const res = await fetch(`/api/chat/conversations?email=${encodeURIComponent(email)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data)) return;
    setConversations(data);
    if (mode === 'user' && !activeIdRef.current) {
      setActiveId(`support:${email}`);
    }
  };

  const loadMessages = async (conversationId: string, after = '') => {
    const query = new URLSearchParams({ email, conversationId });
    if (after) query.set('after', after);
    const res = await fetch(`/api/chat/messages?${query.toString()}`);
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data)) return;
    setMessages((current) => mergeMessages(current, data));
    data.forEach((m) => seenIds.current.add(m.id));
    await fetch('/api/chat/read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, conversationId }),
    });
  };

  useEffect(() => {
    let closed = false;
    const boot = async () => {
      await loadConversations();
      if (activeIdRef.current) await loadMessages(activeIdRef.current);
      if (!closed) setLoading(false);
    };
    boot();
    const refresh = () => {
      loadConversations();
      if (activeIdRef.current) loadMessages(activeIdRef.current);
    };
    const poll = setInterval(refresh, 2000);
    const onLocalChat = () => refresh();
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'iranacant-static-db-v1') refresh();
    };
    window.addEventListener('iranacant-chat', onLocalChat);
    window.addEventListener('storage', onStorage);
    const staticHost = window.location.hostname.endsWith('github.io');
    const stream = staticHost ? null : new EventSource(`/api/chat/stream?email=${encodeURIComponent(email)}`);
    if (stream) {
      stream.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (!payload || payload.type === 'ready') return;
          if (payload.type === 'message' || payload.type === 'edit' || payload.type === 'delete') {
            const message = payload.message as ChatMessage;
            if (message && payload.conversationId === activeIdRef.current) {
              setMessages((current) => mergeMessages(current, [message]));
              fetch('/api/chat/read', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, conversationId: payload.conversationId }),
              });
            }
          }
          if (payload.type === 'read' && payload.conversationId === activeIdRef.current && Array.isArray(payload.messages)) {
            const updates = new Map((payload.messages as ChatMessage[]).map((m) => [m.id, m]));
            setMessages((current) => current.map((m) => updates.get(m.id) || m));
          }
          loadConversations();
        } catch {
          /* ignore a malformed event and keep the open conversation */
        }
      };
    }
    return () => {
      closed = true;
      clearInterval(poll);
      window.removeEventListener('iranacant-chat', onLocalChat);
      window.removeEventListener('storage', onStorage);
      stream?.close();
    };
  }, [email]);

  useEffect(() => {
    if (!activeId) return;
    stickToBottom.current = true;
    loadMessages(activeId);
  }, [activeId]);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node || !stickToBottom.current) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, activeId]);

  const supportLabel = isFarsi ? 'پشتیبانی' : 'Support';
  const conversationTitle = (conv: { id: string; username?: string; email?: string }) => {
    const counterpartIsSupport = mode === 'user' || isSupportIdentity(conv.email) || isSupportIdentity(conv.username) || conv.id === `support:${email}`;
    if (counterpartIsSupport) return supportLabel;
    return conv.username || (conv.email ? conv.email.split('@')[0] : supportLabel);
  };
  const active = conversations.find((c) => c.id === activeId) || (activeId ? {
    id: activeId,
    email: mode === 'admin' && activeId.startsWith('support:') && activeId.slice(8) !== email ? activeId.slice(8) : '',
    username: mode === 'user' ? supportLabel : (activeId.startsWith('support:') ? activeId.slice(8).split('@')[0] : activeId),
    lastMessage: '',
    lastAt: '',
    unread: 0,
  } : null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = Array.isArray(conversations) ? conversations : [];
    if (!q) return list;
    return list.filter((c) => (c.username || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) || (c.lastMessage || '').toLowerCase().includes(q));
  }, [conversations, search]);

  const openConversation = (id: string) => {
    setActiveId(id);
    activeIdRef.current = id;
    setShowList(false);
    setReplyTo(null);
    setEditing(null);
  };

  const send = async (retry?: ChatMessage) => {
    const text = (retry?.text || draft).trim();
    if (!text || !activeId) return;
    const clientMessageId = retry?.clientMessageId || `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const optimistic: ChatMessage = retry || {
      id: clientMessageId,
      clientMessageId,
      conversationId: activeId,
      sender: email,
      receiver: active?.email || '',
      senderName: isSupportIdentity(email) ? (isFarsi ? 'پشتیبانی' : 'Support') : email.split('@')[0],
      text,
      replyToId: replyTo?.id || null,
      createdAtIso: new Date().toISOString(),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      readBy: [email],
    };
    setMessages((current) => mergeMessages(current, [optimistic]));
    if (!retry) {
      setDraft('');
      setReplyTo(null);
    }
    stickToBottom.current = true;
    try {
      const res = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          conversationId: activeId,
          text,
          replyToId: optimistic.replyToId,
          clientMessageId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.message) throw new Error(data?.error || 'send failed');
      setMessages((current) => mergeMessages(current, [data.message]));
      loadConversations();
    } catch {
      setMessages((current) => current.map((m) => m.clientMessageId === clientMessageId ? { ...m, status: 'failed', failed: true } : m));
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    const text = draft.trim();
    const res = await fetch(`/api/chat/messages/${editing.id}/edit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, text }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessages((current) => current.map((m) => m.id === data.message.id ? data.message : m));
      setEditing(null);
      setDraft('');
    }
  };

  const remove = async (message: ChatMessage) => {
    const res = await fetch(`/api/chat/messages/${message.id}/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (res.ok) setMessages((current) => current.map((m) => m.id === data.message.id ? data.message : m));
    setMenu(null);
  };

  const jumpTo = (id: string) => {
    const node = document.getElementById(`msg-${id}`);
    node?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    setHighlightId(id);
    setTimeout(() => setHighlightId(null), 1400);
  };

  return (
    <div className="grid h-[min(72vh,680px)] min-h-[460px] grid-cols-1 overflow-hidden rounded-3xl border border-[#243342] bg-[#10161C] text-[#F1F5F9] md:grid-cols-[300px_1fr]" dir={isFarsi ? 'rtl' : 'ltr'}>
      <aside className={`${showList || !activeId ? 'flex' : 'hidden'} min-h-0 flex-col border-[#243342] bg-[#17212B] md:flex ${isFarsi ? 'md:border-l' : 'md:border-r'}`}>
        <div className="border-b border-[#243342] p-3">
          <p className="mb-2 text-xs font-black">{isFarsi ? 'گفتگوها' : 'Conversations'}</p>
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 h-3.5 w-3.5 text-[#94A3B8] start-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isFarsi ? 'جستجوی گفتگو' : 'Search'}
              className="w-full rounded-xl border border-[#243342] bg-[#10161C] py-2 pe-3 ps-8 text-xs outline-none"
            />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <p className="p-4 text-center text-xs text-[#94A3B8]">{isFarsi ? 'گفتگویی نیست.' : 'No conversations.'}</p>
          )}
          {filtered.map((conv) => (
            <button
              key={conv.id}
              type="button"
              onClick={() => openConversation(conv.id)}
              className={`flex w-full items-center gap-3 border-b border-[#243342]/70 px-3 py-3 text-start ${activeId === conv.id ? 'bg-[#1C2732]' : 'hover:bg-[#1C2732]/70'}`}
            >
              <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#244A70] text-sm font-black">
                {(conversationTitle(conv) || '?')[0]?.toUpperCase()}
                {conv.online && <span className="absolute bottom-0 end-0 h-2.5 w-2.5 rounded-full border border-[#17212B] bg-emerald-400" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-black">{conversationTitle(conv)}</span>
                  <span className="shrink-0 text-[10px] text-[#94A3B8]">{formatTime(conv.lastAt)}</span>
                </span>
                <span className="mt-0.5 flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-[#94A3B8]">{conv.lastMessage || (isFarsi ? 'بدون پیام' : 'No messages')}</span>
                  {conv.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#3B82F6] px-1 text-[10px] font-black">{conv.unread}</span>}
                </span>
              </span>
            </button>
          ))}
        </div>
      </aside>

      <section className={`${!showList || activeId ? 'flex' : 'hidden'} min-h-0 flex-col md:flex`}>
        {active ? (
          <>
            <header className="flex items-center gap-3 border-b border-[#243342] bg-[#17212B] px-3 py-3">
              <button type="button" className="grid h-9 w-9 place-items-center rounded-xl bg-[#1C2732] md:hidden" onClick={() => setShowList(true)} aria-label={isFarsi ? 'بازگشت به فهرست' : 'Back to conversations'}>
                <ArrowRight className={`h-4 w-4 ${isFarsi ? '' : 'rotate-180'}`} />
              </button>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#243342] font-black">{(conversationTitle(active) || '?')[0]?.toUpperCase()}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-black">{conversationTitle(active)}</p>
                {mode === 'admin' && active.email && !isSupportIdentity(active.email) && (
                  <p className="truncate text-[11px] text-[#94A3B8]">{active.email}</p>
                )}
              </div>
            </header>
            <div
              ref={scrollerRef}
              className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-[#10161C] px-3 py-3"
              onScroll={(e) => {
                const node = e.currentTarget;
                stickToBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 80;
              }}
              onClick={() => setMenu(null)}
            >
              {loading && messages.length === 0 && <p className="py-8 text-center text-xs text-[#94A3B8]">{isFarsi ? 'در حال بارگذاری گفتگو...' : 'Loading conversation...'}</p>}
              {!loading && messages.length === 0 && <p className="py-8 text-center text-xs text-[#94A3B8]">{isFarsi ? 'هنوز پیامی نیست. اولین پیام را بنویسید.' : 'No messages yet.'}</p>}
              {messages.map((message, index) => {
                const mine = (message.sender || '').toLowerCase() === email;
                const fromSupport = mode === 'user' || isSupportIdentity(message.sender) || isSupportIdentity(message.senderName);
                const senderLabel = mine ? '' : (fromSupport ? supportLabel : (message.senderName && !message.senderName.includes('@') ? message.senderName : (isFarsi ? 'کاربر' : 'User')));
                const previous = messages[index - 1];
                const showDate = !previous || dayKey(previous.createdAtIso) !== dayKey(message.createdAtIso);
                const replied = message.replyToId ? messages.find((m) => m.id === message.replyToId) : null;
                return (
                  <React.Fragment key={message.id}>
                    {showDate && <div className="mx-auto w-fit rounded-full bg-[#1C2732] px-3 py-1 text-[10px] text-[#94A3B8]">{dayKey(message.createdAtIso)}</div>}
                    <div id={`msg-${message.id}`} className={`flex ${mine ? 'justify-end' : 'justify-start'} ${highlightId === message.id ? 'rounded-2xl ring-2 ring-[#3B82F6]' : ''}`}>
                      <div className={`max-w-[85%] sm:max-w-[70%] ${mine ? '' : 'flex items-end gap-2'}`}>
                        {!mine && <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#243342] text-[10px] font-black">{(senderLabel || '?')[0]?.toUpperCase()}</span>}
                        <button
                          type="button"
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setMenu({ id: message.id, x: e.clientX, y: e.clientY });
                          }}
                          onClick={(e) => setMenu({ id: message.id, x: e.clientX, y: e.clientY })}
                          className={`rounded-2xl px-3 py-2 text-start text-xs leading-relaxed ${mine ? 'bg-[#244A70] text-white' : 'bg-[#243342] text-[#F1F5F9]'}`}
                        >
                          {!mine && <span className="mb-1 block text-[10px] font-black text-[#93C5FD]">{senderLabel}</span>}
                          {replied && (
                            <span className="mb-1 block cursor-pointer rounded-lg bg-black/20 px-2 py-1 text-[10px] text-[#CBD5E1]" onClick={(e) => { e.stopPropagation(); jumpTo(replied.id); }}>
                              {replied.deleted ? (isFarsi ? 'پیام حذف شده' : 'Deleted') : replied.text}
                            </span>
                          )}
                          <span className="block whitespace-pre-wrap break-words">{message.deleted ? (isFarsi ? 'این پیام حذف شد' : 'This message was deleted') : message.text}</span>
                          <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#CBD5E1]">
                            {message.editedAt && <span>{isFarsi ? 'ویرایش‌شده' : 'edited'}</span>}
                            <span>{message.createdAt || formatTime(message.createdAtIso)}</span>
                            {mine && !message.deleted && (message.status === 'failed' ? <span className="text-red-300">{isFarsi ? 'ناموفق' : 'failed'}</span> : (message.readBy || []).some((r) => r !== email) || message.status === 'read' ? <CheckCheck className="h-3 w-3" /> : <Check className="h-3 w-3" />)}
                          </span>
                        </button>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
            {(replyTo || editing) && (
              <div className="flex items-center justify-between gap-3 border-t border-[#243342] bg-[#17212B] px-3 py-2 text-[11px]">
                <span className="truncate">{editing ? (isFarsi ? 'ویرایش پیام' : 'Editing') : (isFarsi ? 'پاسخ به: ' : 'Reply: ') + (replyTo?.text || '')}</span>
                <button type="button" onClick={() => { setReplyTo(null); setEditing(null); setDraft(''); }}>{isFarsi ? 'لغو' : 'Cancel'}</button>
              </div>
            )}
            <form
              className="flex items-end gap-2 border-t border-[#243342] bg-[#17212B] p-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (editing) saveEdit();
                else send();
              }}
            >
              <textarea
                value={draft}
                rows={1}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (editing) saveEdit();
                    else send();
                  }
                }}
                placeholder={isFarsi ? 'پیام بنویسید' : 'Write a message'}
                className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-[#243342] bg-[#10161C] px-3 py-3 text-xs outline-none"
              />
              <button type="submit" className="grid h-11 w-11 place-items-center rounded-2xl bg-[#3B82F6] text-white" aria-label={isFarsi ? 'ارسال' : 'Send'}>
                <Send className="h-4 w-4" />
              </button>
            </form>
            {messages.some((m) => m.failed) && (
              <div className="bg-[#17212B] px-3 pb-3">
                {messages.filter((m) => m.failed).map((m) => (
                  <button key={m.id} type="button" className="text-[11px] text-red-300" onClick={() => send(m)}>{isFarsi ? 'ارسال ناموفق بود. تلاش دوباره' : 'Failed. Retry'}</button>
                ))}
              </div>
            )}
            {!stickToBottom.current && (
              <button type="button" className="absolute bottom-24 end-6 rounded-full bg-[#3B82F6] px-3 py-1 text-[11px]" onClick={() => { stickToBottom.current = true; if (scrollerRef.current) scrollerRef.current.scrollTop = scrollerRef.current.scrollHeight; }}>
                {isFarsi ? 'جدیدترین پیام' : 'Latest'}
              </button>
            )}
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-center text-sm text-[#94A3B8]">{isFarsi ? 'یک گفتگو را انتخاب کنید.' : 'Select a conversation.'}</div>
        )}
      </section>
      {menu && (
        <MessageMenu
          message={messages.find((m) => m.id === menu.id)}
          mine={(messages.find((m) => m.id === menu.id)?.sender || '').toLowerCase() === email}
          isFarsi={isFarsi}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          onReply={(message) => { setReplyTo(message); setEditing(null); setMenu(null); }}
          onEdit={(message) => { setEditing(message); setDraft(message.text); setReplyTo(null); setMenu(null); }}
          onDelete={remove}
        />
      )}
    </div>
  );
}

function MessageMenu({ message, mine, isFarsi, x, y, onClose, onReply, onEdit, onDelete }: {
  message?: ChatMessage;
  mine: boolean;
  isFarsi: boolean;
  x: number;
  y: number;
  onClose: () => void;
  onReply: (message: ChatMessage) => void;
  onEdit: (message: ChatMessage) => void;
  onDelete: (message: ChatMessage) => void;
}) {
  if (!message || message.deleted) return null;
  const canEdit = mine && Date.now() - new Date(message.createdAtIso || 0).getTime() < EDIT_WINDOW_MS && !message.id.startsWith('local-');
  return (
    <div className="fixed z-[80] min-w-36 rounded-xl border border-[#243342] bg-[#1C2732] p-1 text-xs shadow-xl" style={{ top: Math.min(y, window.innerHeight - 160), left: Math.min(x, window.innerWidth - 160) }}>
      <MenuButton icon={<Reply className="h-3.5 w-3.5" />} label={isFarsi ? 'پاسخ' : 'Reply'} onClick={() => onReply(message)} />
      <MenuButton icon={<Copy className="h-3.5 w-3.5" />} label={isFarsi ? 'کپی' : 'Copy'} onClick={() => { navigator.clipboard?.writeText(message.text); onClose(); }} />
      {canEdit && <MenuButton icon={<Pencil className="h-3.5 w-3.5" />} label={isFarsi ? 'ویرایش' : 'Edit'} onClick={() => onEdit(message)} />}
      {mine && !message.id.startsWith('local-') && <MenuButton icon={<Trash2 className="h-3.5 w-3.5" />} label={isFarsi ? 'حذف' : 'Delete'} onClick={() => onDelete(message)} />}
    </div>
  );
}

function MenuButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-start hover:bg-[#243342]">{icon}{label}</button>;
}

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]) {
  const map = new Map<string, ChatMessage>();
  for (const message of current) map.set(message.clientMessageId || message.id, message);
  for (const message of incoming) {
    const key = message.clientMessageId || message.id;
    map.set(key, { ...map.get(key), ...message });
  }
  return Array.from(map.values()).sort((a, b) => String(a.createdAtIso).localeCompare(String(b.createdAtIso)));
}

function dayKey(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return date.toLocaleDateString();
}

function formatTime(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(11, 16);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
