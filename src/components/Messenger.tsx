import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowRight,
  Check,
  CheckCheck,
  Clock3,
  Copy,
  MessageSquareText,
  MoreHorizontal,
  Pencil,
  Reply,
  RotateCcw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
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
const MENU_W = 184;
const MENU_H = 198;
const SCROLL_SLACK = 80;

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
  const [atBottom, setAtBottom] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const stickToBottom = useRef(true);
  const draftRef = useRef('');

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  /** Keep the ref (used by effects) and the "latest" button state in sync. */
  const setStick = (stick: boolean) => {
    stickToBottom.current = stick;
    setAtBottom((prev) => (prev === stick ? prev : stick));
  };

  // Grow the text box with its content, up to the max height set in the stylesheet.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [draft, activeId, editing]);

  // Close the message menu on an outside press or Escape.
  useEffect(() => {
    if (!menu) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest?.('.msg-menu')) return;
      setMenu(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(null);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menu]);

  // Admin: open a chat with unread messages. Without unread, open the latest chat on wide screens only.
  useEffect(() => {
    if (mode !== 'admin') return;
    const unread = conversations.find((item) => item.unread > 0);
    const wide = typeof window === 'undefined' || window.innerWidth >= 768;
    const target = unread || (wide && !activeIdRef.current ? conversations.find((item) => item.lastMessage) : undefined);
    if (!target || activeIdRef.current === target.id) return;
    if (unread && draftRef.current.trim()) return;
    activeIdRef.current = target.id;
    setActiveId(target.id);
    setShowList(false);
  }, [conversations, mode]);

  const markRead = (conversationId: string) =>
    fetch('/api/chat/read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, conversationId }),
    });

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
    // Do not mix messages of an older conversation into the one now open.
    if (activeIdRef.current !== conversationId) return;
    setMessages((current) => mergeMessages(current, data));
    await markRead(conversationId);
  };

  useEffect(() => {
    let closed = false;
    const boot = async () => {
      await loadConversations();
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
              markRead(payload.conversationId);
            }
          }
          if (
            payload.type === 'read' &&
            payload.conversationId === activeIdRef.current &&
            Array.isArray(payload.messages)
          ) {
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

  // Start fresh when another conversation is opened (messages load below).
  useEffect(() => {
    if (!activeId) return;
    setStick(true);
    setMessages([]);
    setReplyTo(null);
    setEditing(null);
    setDraft('');
    loadMessages(activeId);
  }, [activeId]);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node || !stickToBottom.current) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, activeId]);

  const supportLabel = isFarsi ? 'پشتیبانی' : 'Support';
  const conversationTitle = (conv: { id: string; username?: string; email?: string }) => {
    const isSupport =
      mode === 'user' ||
      isSupportIdentity(conv.email) ||
      isSupportIdentity(conv.username) ||
      conv.id === `support:${email}`;
    if (isSupport) return supportLabel;
    return conv.username || (conv.email ? conv.email.split('@')[0] : supportLabel);
  };
  const active =
    conversations.find((c) => c.id === activeId) || (activeId ? placeholderConversation(activeId, mode, email, supportLabel) : null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) =>
      [c.username, c.email, c.lastMessage].some((value) => (value || '').toLowerCase().includes(q)),
    );
  }, [conversations, search]);

  const openConversation = (id: string) => {
    setActiveId(id);
    activeIdRef.current = id;
    setShowList(false);
    setReplyTo(null);
    setEditing(null);
    setMenu(null);
  };

  const send = async (retry?: ChatMessage) => {
    const text = (retry?.text || draft).trim();
    if (!text || !activeId) return;
    const clientMessageId = retry?.clientMessageId || `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const now = new Date().toISOString();
    const optimistic: ChatMessage = retry || {
      id: clientMessageId,
      clientMessageId,
      conversationId: activeId,
      sender: email,
      receiver: active?.email || '',
      senderName: isSupportIdentity(email) ? supportLabel : email.split('@')[0],
      text,
      replyToId: replyTo?.id || null,
      createdAtIso: now,
      createdAt: fmtClock(now, isFarsi),
      status: 'pending',
      readBy: [email],
    };
    setMessages((current) => mergeMessages(current, [optimistic]));
    if (!retry) {
      setDraft('');
      setReplyTo(null);
    }
    setStick(true);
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
      setMessages((current) =>
        current.map((m) => (m.clientMessageId === clientMessageId ? { ...m, status: 'failed', failed: true } : m)),
      );
    }
  };

  const applyMessageUpdate = (updated: ChatMessage) => {
    setMessages((current) => current.map((m) => (m.id === updated.id ? updated : m)));
  };

  const saveEdit = async () => {
    const text = draft.trim();
    if (!editing || !text) return;
    const res = await fetch(`/api/chat/messages/${editing.id}/edit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, text }),
    });
    const data = await res.json();
    if (res.ok) {
      applyMessageUpdate(data.message);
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
    if (res.ok) applyMessageUpdate(data.message);
    setMenu(null);
  };

  const jumpTo = (id: string) => {
    document.getElementById(`msg-${id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    setHighlightId(id);
    window.setTimeout(() => setHighlightId(null), 1400);
  };

  const scrollToLatest = () => {
    setStick(true);
    const node = scrollerRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  };

  const anchorMenu = (message: ChatMessage, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const x = isFarsi ? r.right - MENU_W : r.left;
    const y = r.bottom + 6 + MENU_H > window.innerHeight - 8 ? Math.max(8, r.top - MENU_H - 6) : r.bottom + 6;
    setMenu({ id: message.id, x, y });
  };

  const focusComposer = () => {
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const submitComposer = () => {
    if (editing) saveEdit();
    else send();
  };

  const canSend = draft.trim().length > 0 && (editing !== null || activeId !== null);
  const failedMessages = messages.filter((m) => m.failed);
  const menuMessage = menu ? messages.find((m) => m.id === menu.id) : undefined;

  return (
    <div
      className="msg-shell grid h-[clamp(380px,72dvh,680px)] grid-cols-1 overflow-hidden rounded-3xl md:grid-cols-[270px_1fr] lg:grid-cols-[300px_1fr]"
      dir={isFarsi ? 'rtl' : 'ltr'}
    >
      <aside className={`${showList || !activeId ? 'flex' : 'hidden'} msg-side min-h-0 min-w-0 flex-col md:flex`}>
        <div className="msg-side-head">
          <p className="msg-side-title">{isFarsi ? 'گفتگوها' : 'Conversations'}</p>
          {(mode === 'admin' || conversations.length > 1) && (
            <div className="msg-search">
              <Search aria-hidden="true" />
              <label className="sr-only" htmlFor="msg-search-input">
                {isFarsi ? 'جستجوی گفتگو' : 'Search conversations'}
              </label>
              <input
                id="msg-search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isFarsi ? 'جستجوی گفتگو' : 'Search'}
              />
            </div>
          )}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {filtered.length === 0 && (
            <p className="px-4 py-6 text-center text-[11.5px] leading-7 text-[var(--msg-muted)]">
              {isFarsi ? 'گفتگویی پیدا نشد.' : 'No conversations found.'}
            </p>
          )}
          {filtered.map((conv) => {
            const title = conversationTitle(conv);
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => openConversation(conv.id)}
                aria-current={activeId === conv.id ? 'true' : undefined}
                className={`msg-conv ${activeId === conv.id ? 'msg-conv--active' : ''}`}
              >
                <span className="msg-conv-avatar">
                  {(title || '?')[0]?.toUpperCase()}
                  {conv.online && <span className="msg-online-dot" aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="msg-conv-name">{title}</span>
                    <span className="msg-conv-time">{fmtClock(conv.lastAt, isFarsi)}</span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="msg-conv-last">{conv.lastMessage || (isFarsi ? 'بدون پیام' : 'No messages')}</span>
                    {conv.unread > 0 && (
                      <span
                        className="msg-unread"
                        aria-label={isFarsi ? `${conv.unread} پیام خوانده‌نشده` : `${conv.unread} unread`}
                      >
                        {conv.unread > 99 ? '99+' : conv.unread}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <section className={`${!showList && activeId ? 'flex' : 'hidden'} relative min-h-0 min-w-0 flex-col md:flex`}>
        {active ? (
          <>
            <header className="msg-head">
              {mode === 'admin' && (
                <button
                  type="button"
                  className="msg-icon-btn msg-back"
                  onClick={() => setShowList(true)}
                  aria-label={isFarsi ? 'بازگشت به فهرست گفتگوها' : 'Back to conversations'}
                >
                  <ArrowRight className={`h-4 w-4 ${isFarsi ? '' : 'rotate-180'}`} />
                </button>
              )}
              <span className="msg-avatar msg-avatar--lg" aria-hidden="true">
                {(conversationTitle(active) || '?')[0]?.toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="msg-title">{conversationTitle(active)}</p>
                <p className="msg-sub">{headerSubtitle(mode, isFarsi, active.email)}</p>
              </div>
            </header>

            <div
              ref={scrollerRef}
              className="msg-body"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              aria-label={isFarsi ? 'پیام‌های گفتگو' : 'Chat messages'}
              onScroll={(e) => {
                const node = e.currentTarget;
                setStick(node.scrollHeight - node.scrollTop - node.clientHeight < SCROLL_SLACK);
              }}
            >
              {loading && messages.length === 0 && (
                <>
                  <div aria-hidden="true" className="flex flex-col gap-2.5">
                    <div className="msg-skel">
                      <span className="msg-skel-bubble w-[52%]" />
                    </div>
                    <div className="msg-skel msg-skel--mine">
                      <span className="msg-skel-bubble h-[30px] w-[34%]" />
                    </div>
                    <div className="msg-skel">
                      <span className="msg-skel-bubble h-[52px] w-[62%]" />
                    </div>
                  </div>
                  <span className="sr-only">{isFarsi ? 'در حال بارگذاری گفتگو...' : 'Loading conversation...'}</span>
                </>
              )}

              {!loading && messages.length === 0 && (
                <EmptyState
                  title={isFarsi ? 'هنوز پیامی در این گفتگو نیست' : 'No messages in this chat yet'}
                  text={
                    mode === 'user'
                      ? isFarsi
                        ? 'سؤال‌تان را بنویسید؛ تیم پشتیبانی همین‌جا جواب می‌دهد. رمز اکانت را نفرستید.'
                        : 'Write your question; the support team answers here. Never send an account password.'
                      : isFarsi
                        ? 'اولین پیام را برای شروع گفتگو با کاربر بنویسید.'
                        : 'Write the first message to start the conversation.'
                  }
                />
              )}

              {messages.map((message, index) => {
                const mine = (message.sender || '').toLowerCase() === email;
                const fromSupport =
                  mode === 'user' || isSupportIdentity(message.sender) || isSupportIdentity(message.senderName);
                const senderLabel = mine
                  ? ''
                  : fromSupport
                    ? supportLabel
                    : message.senderName && !message.senderName.includes('@')
                      ? message.senderName
                      : isFarsi
                        ? 'کاربر'
                        : 'User';
                const previous = messages[index - 1];
                const showDate = !previous || dayKey(previous.createdAtIso) !== dayKey(message.createdAtIso);
                const replied = message.replyToId ? messages.find((m) => m.id === message.replyToId) : null;
                const clock = fmtClock(message.createdAtIso || message.createdAt, isFarsi);
                return (
                  <React.Fragment key={message.id}>
                    {showDate && (
                      <div className="msg-day" role="separator">
                        {fmtDay(message.createdAtIso, isFarsi)}
                      </div>
                    )}
                    <div
                      id={`msg-${message.id}`}
                      className={`msg-row ${mine ? 'msg-row--mine' : ''} ${highlightId === message.id ? 'msg-highlight' : ''}`}
                    >
                      {!mine && (
                        <span className="msg-avatar" aria-hidden="true">
                          {(senderLabel || '?')[0]?.toUpperCase()}
                        </span>
                      )}
                      <button
                        type="button"
                        aria-label={
                          isFarsi
                            ? `پیام ${mine ? 'شما' : senderLabel} در ${clock}؛ گزینه‌های پیام`
                            : `Message from ${mine ? 'you' : senderLabel} at ${clock}; message options`
                        }
                        onContextMenu={(e) => {
                          e.preventDefault();
                          anchorMenu(message, e.currentTarget);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          anchorMenu(message, e.currentTarget);
                        }}
                        className={`msg-bubble max-w-[80%] sm:max-w-[72%] ${mine ? 'msg-bubble--mine' : 'msg-bubble--them'}`}
                      >
                        {!mine && <span className="msg-sender">{senderLabel}</span>}
                        {replied && (
                          <span
                            role="button"
                            tabIndex={0}
                            className="msg-quote"
                            onClick={(e) => {
                              e.stopPropagation();
                              jumpTo(replied.id);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                jumpTo(replied.id);
                              }
                            }}
                          >
                            {replied.deleted ? (isFarsi ? 'پیام حذف شده' : 'Deleted message') : replied.text}
                          </span>
                        )}
                        <span className={`msg-text ${message.deleted ? 'italic opacity-75' : ''}`}>
                          {message.deleted
                            ? isFarsi
                              ? 'این پیام حذف شد'
                              : 'This message was deleted'
                            : message.text}
                        </span>
                        <span className="msg-meta">
                          {message.editedAt && <span>{isFarsi ? 'ویرایش‌شده' : 'edited'}</span>}
                          <span>{clock}</span>
                          <MessageStatus message={message} mine={mine} email={email} isFarsi={isFarsi} />
                        </span>
                      </button>
                      {!message.deleted && (
                        <button
                          type="button"
                          className="msg-more"
                          aria-label={isFarsi ? 'گزینه‌های پیام' : 'Message options'}
                          aria-haspopup="menu"
                          aria-expanded={menu?.id === message.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            anchorMenu(message, e.currentTarget);
                          }}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {!atBottom && (
              <button type="button" className="msg-latest" onClick={scrollToLatest}>
                <ArrowDown className="h-4 w-4" />
                {isFarsi ? 'جدیدترین پیام' : 'Latest'}
              </button>
            )}

            {(replyTo || editing) && (
              <div className="msg-banner">
                <span className="msg-banner-icon" aria-hidden="true">
                  {editing ? <Pencil className="h-4 w-4" /> : <Reply className={`h-4 w-4 ${isFarsi ? '' : 'rotate-180'}`} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="msg-banner-title">
                    {editing ? (isFarsi ? 'ویرایش پیام' : 'Edit message') : isFarsi ? 'پاسخ به پیام' : 'Replying to'}
                  </span>
                  <span className="msg-banner-text">{editing ? editing.text : replyTo?.text || ''}</span>
                </span>
                <button
                  type="button"
                  className="msg-icon-btn"
                  onClick={() => {
                    setReplyTo(null);
                    setEditing(null);
                    setDraft('');
                    focusComposer();
                  }}
                  aria-label={isFarsi ? 'لغو' : 'Cancel'}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <form
              className="msg-composer"
              onSubmit={(e) => {
                e.preventDefault();
                submitComposer();
              }}
            >
              <label className="sr-only" htmlFor="msg-composer-input">
                {isFarsi ? 'متن پیام' : 'Message text'}
              </label>
              <textarea
                id="msg-composer-input"
                ref={textareaRef}
                value={draft}
                rows={1}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    submitComposer();
                  }
                }}
                placeholder={
                  isFarsi
                    ? editing
                      ? 'متن جدید پیام را بنویسید'
                      : 'پیام بنویسید...'
                    : editing
                      ? 'Write the new text'
                      : 'Write a message...'
                }
                className="msg-textarea"
              />
              <button
                type="submit"
                className="msg-send"
                disabled={!canSend}
                aria-label={editing ? (isFarsi ? 'ذخیره ویرایش' : 'Save edit') : isFarsi ? 'ارسال پیام' : 'Send message'}
                title={isFarsi ? 'ارسال (Enter)' : 'Send (Enter)'}
              >
                {editing ? <Check className="h-5 w-5" /> : <Send className={`h-5 w-5 ${isFarsi ? '' : 'rotate-180'}`} />}
              </button>
            </form>

            {failedMessages.length > 0 && (
              <div className="msg-failed">
                {failedMessages.map((m) => (
                  <button key={m.id} type="button" onClick={() => send(m)}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    {isFarsi ? 'ارسال ناموفق بود. تلاش دوباره' : 'Failed. Try again'}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title={isFarsi ? 'یک گفتگو را انتخاب کنید' : 'Select a conversation'}
            text={
              isFarsi
                ? 'از فهرست کنار، گفتگوی کاربر را باز کنید تا پیام‌ها را ببینید و پاسخ دهید.'
                : 'Open a conversation from the list to read and answer.'
            }
          />
        )}
      </section>

      {menu && (
        <MessageMenu
          message={menuMessage}
          mine={(menuMessage?.sender || '').toLowerCase() === email}
          isFarsi={isFarsi}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          onReply={(message) => {
            setReplyTo(message);
            setEditing(null);
            setMenu(null);
            focusComposer();
          }}
          onEdit={(message) => {
            setEditing(message);
            setDraft(message.text);
            setReplyTo(null);
            setMenu(null);
            focusComposer();
          }}
          onDelete={remove}
        />
      )}
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="msg-empty">
      <div>
        <span className="msg-empty-icon" aria-hidden="true">
          <MessageSquareText className="h-6 w-6" />
        </span>
        <p className="msg-empty-title">{title}</p>
        <p className="msg-empty-text">{text}</p>
      </div>
    </div>
  );
}

/** Sent / pending / read mark for the user's own messages. */
function MessageStatus({
  message,
  mine,
  email,
  isFarsi,
}: {
  message: ChatMessage;
  mine: boolean;
  email: string;
  isFarsi: boolean;
}) {
  if (!mine || message.deleted) return null;
  if (message.status === 'failed') {
    return <span className="msg-meta--failed">{isFarsi ? 'ناموفق' : 'failed'}</span>;
  }
  if (message.status === 'pending') {
    return <Clock3 className="h-3 w-3" aria-label={isFarsi ? 'در حال ارسال' : 'Sending'} />;
  }
  const read = (message.readBy || []).some((r) => r !== email) || message.status === 'read';
  return read ? (
    <CheckCheck className="msg-meta--read h-3.5 w-3.5" aria-label={isFarsi ? 'خوانده شد' : 'Read'} />
  ) : (
    <Check className="h-3.5 w-3.5" aria-label={isFarsi ? 'ارسال شد' : 'Sent'} />
  );
}

function MessageMenu({
  message,
  mine,
  isFarsi,
  x,
  y,
  onClose,
  onReply,
  onEdit,
  onDelete,
}: {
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
  const localOnly = message.id.startsWith('local-');
  const canEdit = mine && !localOnly && Date.now() - new Date(message.createdAtIso || 0).getTime() < EDIT_WINDOW_MS;
  const left = Math.max(8, Math.min(x, window.innerWidth - MENU_W - 8));
  const top = Math.max(8, Math.min(y, window.innerHeight - MENU_H - 8));
  // Render in a portal: the chat sits inside animated cards, and a fixed menu inside them
  // would be positioned against the card instead of the screen.
  return createPortal(
    <div
      className="msg-menu"
      role="menu"
      aria-label={isFarsi ? 'گزینه‌های پیام' : 'Message options'}
      style={{ top, left }}
      onClick={(e) => e.stopPropagation()}
    >
      <MenuButton
        icon={<Reply className={`h-4 w-4 ${isFarsi ? '' : 'rotate-180'}`} />}
        label={isFarsi ? 'پاسخ' : 'Reply'}
        onClick={() => onReply(message)}
      />
      <MenuButton
        icon={<Copy className="h-4 w-4" />}
        label={isFarsi ? 'کپی' : 'Copy'}
        onClick={() => {
          navigator.clipboard?.writeText(message.text);
          onClose();
        }}
      />
      {canEdit && (
        <MenuButton icon={<Pencil className="h-4 w-4" />} label={isFarsi ? 'ویرایش' : 'Edit'} onClick={() => onEdit(message)} />
      )}
      {mine && !localOnly && (
        <MenuButton
          icon={<Trash2 className="h-4 w-4" />}
          label={isFarsi ? 'حذف پیام' : 'Delete'}
          danger
          onClick={() => onDelete(message)}
        />
      )}
    </div>,
    document.body,
  );
}

function MenuButton({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`msg-menu-btn ${danger ? 'msg-menu-btn--danger' : ''}`}
    >
      {icon}
      {label}
    </button>
  );
}

/** Data shown before the conversation list arrives. */
function placeholderConversation(
  id: string,
  mode: 'user' | 'admin',
  email: string,
  supportLabel: string,
): Conversation {
  const target = id.startsWith('support:') ? id.slice(8) : '';
  return {
    id,
    email: mode === 'admin' && target && target !== email ? target : '',
    username: mode === 'user' ? supportLabel : id.startsWith('support:') ? target.split('@')[0] : id,
    lastMessage: '',
    lastAt: '',
    unread: 0,
  };
}

function headerSubtitle(mode: 'user' | 'admin', isFarsi: boolean, email: string) {
  if (mode === 'user') return isFarsi ? 'گفتگوی مستقیم با تیم پشتیبانی' : 'Direct chat with the support team';
  if (email && !isSupportIdentity(email)) return email;
  return isFarsi ? 'گفتگو با پشتیبانی' : 'Support conversation';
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
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/** Time as HH:MM in the user's language digits. */
function fmtClock(value: string | undefined, isFarsi: boolean) {
  if (!value) return '';
  let date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    // Some older saved values are text such as "01:42 PM" or "13:42".
    const short = value.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (!short) return '';
    let hour = Number(short[1]);
    const ampm = short[3]?.toUpperCase();
    if (ampm === 'PM' && hour < 12) hour += 12;
    if (ampm === 'AM' && hour === 12) hour = 0;
    date = new Date(2024, 0, 1, hour, Number(short[2]));
  }
  return date.toLocaleTimeString(isFarsi ? 'fa-IR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
}

/** Day label for separators: today, yesterday, or a full date. */
function fmtDay(value: string | undefined, isFarsi: boolean) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((midnight(new Date()) - midnight(date)) / 86400000);
  if (diff === 0) return isFarsi ? 'امروز' : 'Today';
  if (diff === 1) return isFarsi ? 'دیروز' : 'Yesterday';
  return date.toLocaleDateString(isFarsi ? 'fa-IR' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  });
}
