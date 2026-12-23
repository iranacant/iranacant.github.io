import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  Calculator,
  Handshake,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  UserRound,
} from 'lucide-react';

interface AiAssistantProps {
  isFarsi: boolean;
  usdToTomanRate: number;
  onNavigate: (tab: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
}

const nowTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// Saved chat history in the browser: one thread per language, so a refresh or a language switch keeps it.
const AI_HISTORY_KEY = 'iranaccount_ai_history_v1';
const AI_HISTORY_LIMIT = 40;
const AI_MESSAGE_MAX = 8000;
type AiLang = 'fa' | 'en';
type StoredChats = Partial<Record<AiLang, ChatMessage[]>>;
const langOf = (farsi: boolean): AiLang => (farsi ? 'fa' : 'en');

function readStoredChats(): StoredChats {
  try {
    const raw = window.localStorage.getItem(AI_HISTORY_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as StoredChats) : {};
  } catch {
    return {};
  }
}

/** Keep only valid user/assistant messages with text, so bad or old data cannot break the chat. */
function cleanStoredMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return [];
  const out: ChatMessage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) continue;
    if (role === 'assistant' && content.length > AI_MESSAGE_MAX * 4) continue;
    const time = (item as { time?: unknown }).time;
    out.push({
      id: `${role}-${out.length}-${Date.now()}`,
      role,
      content: content.slice(0, AI_MESSAGE_MAX),
      time: typeof time === 'string' ? time.slice(0, 16) : '',
    });
  }
  return out.slice(-AI_HISTORY_LIMIT);
}

function loadStoredThread(lang: AiLang): ChatMessage[] {
  return cleanStoredMessages(readStoredChats()[lang]);
}

function persistThread(lang: AiLang, list: ChatMessage[]): void {
  try {
    const all = readStoredChats();
    const keep = list
      .filter((m) => m.id !== 'greeting')
      .slice(-AI_HISTORY_LIMIT)
      .map((m) => ({ id: m.id, role: m.role, content: m.content, time: m.time }));
    if (keep.length) all[lang] = keep;
    else delete all[lang];
    window.localStorage.setItem(AI_HISTORY_KEY, JSON.stringify(all));
  } catch {
    // Storage can be full or blocked; the chat still works for this visit.
  }
}

function removeStoredThread(lang: AiLang): void {
  try {
    const all = readStoredChats();
    delete all[lang];
    window.localStorage.setItem(AI_HISTORY_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

function renderInline(text: string, keyBase: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter((part) => part !== '');
  return parts.map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={key} className="ai-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

/** Small, safe formatter for the model text: paragraphs, bullet lists, bold and inline code. */
function AiMessageBody({ text }: { text: string }) {
  const lines = text.replace(/\r/g, '').split('\n');
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];

  const flush = () => {
    if (!bullets.length) return;
    const items = bullets;
    bullets = [];
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="ai-list">
        {items.map((item, i) => (
          <li key={i}>{renderInline(item, `li-${blocks.length}-${i}`)}</li>
        ))}
      </ul>,
    );
  };

  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line) {
      flush();
      return;
    }
    const bullet = line.match(/^([-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      bullets.push(bullet[2]);
      return;
    }
    flush();
    const clean = line.replace(/^#{1,6}\s+/, '');
    blocks.push(<p key={`p-${idx}`}>{renderInline(clean, `p-${idx}`)}</p>);
  });
  flush();

  return <>{blocks}</>;
}

export default function AiAssistant({ isFarsi, usdToTomanRate, onNavigate }: AiAssistantProps) {
  const dir = isFarsi ? 'rtl' : 'ltr';

  const makeGreeting = (farsi: boolean): ChatMessage => ({
    id: 'greeting',
    role: 'assistant',
    content: farsi
      ? 'سلام! من دستیار هوش مصنوعی ایران اکانت هستم. دربارهٔ قیمت اکانت بازی‌ها، خرید و فروش یا واسطه‌گری بپرسید تا راهنمایی‌تان کنم.\nبرای شروع، نام بازی و سطح یا اسکین‌های اکانت را بنویسید.'
      : 'Hi! I am the Iran Account AI assistant. Ask me about game account prices, buying, selling or the middleman service.\nWrite the game and the level or skins of the account to start.',
    time: nowTime(),
  });

  const loadMessages = (farsi: boolean): ChatMessage[] => [makeGreeting(farsi), ...loadStoredThread(langOf(farsi))];

  const suggestions = isFarsi
    ? [
        'اکانت کلش آف کلنز تاون هال ۱۵ چقدر می‌ارزد؟',
        'واسطه معامله چطور کار می‌کند؟',
        'برای فروش اکانت کالاف دیوتی چه مشخصاتی لازم است؟',
        'برای قیمت دقیق‌تر چه کنم؟',
      ]
    : [
        'How much is a Clash of Clans Town Hall 15 account worth?',
        'How does the middleman service work?',
        'What details do you need to price a Call of Duty account?',
        'How do I get an exact price?',
      ];

  const [messages, setMessages] = useState<ChatMessage[]>(() => loadMessages(isFarsi));
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [serverAvailable, setServerAvailable] = useState<boolean | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const failedTextRef = useRef('');
  const abortRef = useRef<AbortController | null>(null);
  const requestSeq = useRef(0);

  // The saved thread is kept per language; when the language changes, show that language's thread.
  useEffect(() => {
    requestSeq.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    failedTextRef.current = '';
    setMessages(loadMessages(isFarsi));
    setError('');
    setInput('');
    setSending(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFarsi]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Ask the server if the AI key is configured. On GitHub Pages (no server) this request fails.
  useEffect(() => {
    let cancelled = false;
    fetch('/api/ai/status')
      .then((res) => {
        if (!res.ok) throw new Error('not-ok');
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setServerAvailable(true);
        setEnabled(Boolean(data?.enabled));
      })
      .catch(() => {
        if (cancelled) return;
        setServerAvailable(false);
        setEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep the newest message in view inside the thread only (do not scroll the page).
  useEffect(() => {
    const el = threadRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, sending, error]);

  const errorText = (code: string) => {
    if (code === 'AI_NOT_CONFIGURED') {
      return isFarsi ? 'سرویس هوش مصنوعی هنوز روی سرور تنظیم نشده است.' : 'The AI service is not configured on the server yet.';
    }
    if (code === 'AI_RATE_LIMIT') {
      return isFarsi ? 'تعداد درخواست‌ها زیاد شد. یک دقیقه دیگر دوباره امتحان کنید.' : 'Too many requests. Try again in a minute.';
    }
    if (code === 'AI_TIMEOUT') {
      return isFarsi ? 'پاسخ دیر آمد. دوباره بفرستید.' : 'The answer took too long. Send it again.';
    }
    return isFarsi ? 'ارتباط با سرویس هوش مصنوعی برقرار نشد. دوباره امتحان کنید.' : 'Could not reach the AI service. Try again.';
  };

  const requestReply = async (history: ChatMessage[], userText: string) => {
    const seq = ++requestSeq.current;
    setSending(true);
    setError('');
    failedTextRef.current = userText;
    const controller = new AbortController();
    abortRef.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 60_000);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isFarsi,
          usdToTomanRate,
          messages: history
            .filter((m) => m.id !== 'greeting')
            .map((m) => ({ role: m.role, content: m.content })),
        }),
        signal: controller.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (requestSeq.current !== seq) return;
      if (!res.ok) {
        setError(errorText(String(data?.error || '')));
        return;
      }
      const reply = String(data?.reply || '').trim();
      if (!reply) {
        setError(errorText(''));
        return;
      }
      failedTextRef.current = '';
      const next = [...history, { id: `a-${Date.now()}`, role: 'assistant', content: reply, time: nowTime() } as ChatMessage];
      setMessages(next);
      persistThread(langOf(isFarsi), next);
    } catch (err: any) {
      if (requestSeq.current !== seq) return;
      setError(errorText(err?.name === 'AbortError' ? 'AI_TIMEOUT' : ''));
    } finally {
      window.clearTimeout(timer);
      if (requestSeq.current === seq) {
        abortRef.current = null;
        setSending(false);
      }
    }
  };

  const send = (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;
    setInput('');
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', content: text, time: nowTime() };
    const history = [...messages, userMsg];
    setMessages(history);
    persistThread(langOf(isFarsi), history);
    void requestReply(history, text);
  };

  const retry = () => {
    if (sending || !failedTextRef.current) return;
    void requestReply(messages, failedTextRef.current);
  };

  const clearChat = () => {
    requestSeq.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    failedTextRef.current = '';
    setSending(false);
    setError('');
    setInput('');
    removeStoredThread(langOf(isFarsi));
    setMessages([makeGreeting(isFarsi)]);
  };

  const hasUserMessage = messages.some((m) => m.role === 'user');
  const rateLabel = Math.round(usdToTomanRate).toLocaleString(isFarsi ? 'fa-IR' : 'en-US');

  // On the static GitHub Pages copy there is no server, so the AI cannot run. Hide the chat and show a clear message.
  if (serverAvailable === false) {
    return (
      <div className="ai-root mx-auto my-2 w-full max-w-5xl sm:my-4" dir={dir}>
        <header className="ai-hero">
          <span aria-hidden="true" className="ai-hero-orb ai-hero-orb--one" />
          <span aria-hidden="true" className="ai-hero-orb ai-hero-orb--two" />
          <div className="relative flex flex-wrap items-center gap-2">
            <span className="ai-hero-chip">
              <Sparkles className="h-3.5 w-3.5" />
              {isFarsi ? 'دستیار هوشمند' : 'Smart assistant'}
            </span>
            <span className="ai-hero-chip">
              <span aria-hidden="true" className="ai-status-dot ai-status-dot--off" />
              {isFarsi ? 'در این نسخه در دسترس نیست' : 'Not available in this copy'}
            </span>
          </div>
          <div className="relative mt-3">
            <h1 className="ai-hero-title">{isFarsi ? 'هوش مصنوعی ایران اکانت' : 'Iran Account AI'}</h1>
          </div>
        </header>
        <section className="ai-chat" aria-label={isFarsi ? 'هوش مصنوعی در دسترس نیست' : 'AI not available'}>
          <div className="ai-error" role="status">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {isFarsi
                ? 'این نسخهٔ سایت روی GitHub Pages منتشر شده و سرور ندارد. بخش هوش مصنوعی فقط در نسخهٔ کامل سایت (با سرور) کار می‌کند.'
                : 'This copy of the site is published on GitHub Pages and has no server. The AI assistant only works on the full site (with a server).'}
            </span>
          </div>
        </section>
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={() => onNavigate('home')} className="ai-back">
            <ArrowLeft className={`h-4 w-4 ${isFarsi ? '' : 'rotate-180'}`} />
            {isFarsi ? 'بازگشت به صفحه اصلی' : 'Back to home'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-root mx-auto my-2 w-full max-w-5xl sm:my-4" dir={dir}>
      <header className="ai-hero">
        <span aria-hidden="true" className="ai-hero-orb ai-hero-orb--one" />
        <span aria-hidden="true" className="ai-hero-orb ai-hero-orb--two" />
        <div className="relative flex flex-wrap items-center gap-2">
          <span className="ai-hero-chip">
            <Sparkles className="h-3.5 w-3.5" />
            {isFarsi ? 'دستیار هوشمند' : 'Smart assistant'}
          </span>
          <span className="ai-hero-chip">
            <span aria-hidden="true" className={`ai-status-dot ${enabled === false ? 'ai-status-dot--off' : ''}`} />
            {enabled === false ? (isFarsi ? 'هنوز فعال نشده' : 'Not active yet') : isFarsi ? 'آنلاین' : 'Online'}
          </span>
        </div>
        <div className="relative mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 lg:flex-1">
            <h1 className="ai-hero-title">{isFarsi ? 'هوش مصنوعی ایران اکانت' : 'Iran Account AI'}</h1>
            <p className="ai-hero-text">
              {isFarsi
                ? 'دربارهٔ قیمت اکانت بازی‌ها، خرید و فروش، واسطه‌گری و مراحل کار بپرسید. دستیار با فرمول‌ها و نرخ دلار همین لحظهٔ سایت جواب می‌دهد.'
                : 'Ask about game account prices, buying, selling, the middleman service and how the site works. The assistant answers with the live formulas and dollar rate of the site.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={() => onNavigate('valuation')} className="ai-hero-btn ai-hero-btn--primary">
              <Calculator className="h-4 w-4" />
              {isFarsi ? 'قیمت دقیق با فرمول' : 'Exact formula price'}
            </button>
            <button type="button" onClick={() => onNavigate('escrow')} className="ai-hero-btn">
              <Handshake className="h-4 w-4" />
              {isFarsi ? 'درخواست واسطه' : 'Request a middleman'}
            </button>
          </div>
        </div>
      </header>

      <section
        className="ai-chat"
        aria-label={isFarsi ? 'گفتگو با دستیار هوش مصنوعی' : 'Chat with the AI assistant'}
      >
        <div className="ai-chat-head">
          <div className="flex min-w-0 items-center gap-3">
            <span className="ai-bot-badge" aria-hidden="true">
              <Bot className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="ai-head-title">{isFarsi ? 'دستیار هوش مصنوعی' : 'AI assistant'}</p>
              <p className="ai-head-sub">
                {isFarsi ? 'پاسخ‌ها با هوش مصنوعی ساخته می‌شوند' : 'Answers are generated by AI'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={clearChat}
            disabled={!hasUserMessage}
            className="ai-clear"
            aria-label={isFarsi ? 'پاک کردن تاریخچه گفتگو' : 'Clear the chat history'}
            title={isFarsi ? 'پاک کردن تاریخچه گفتگو' : 'Clear the chat history'}
          >
            <Trash2 className="h-4 w-4 shrink-0" />
            <span>{isFarsi ? 'پاک کردن تاریخچه' : 'Clear history'}</span>
          </button>
        </div>

        <div
          ref={threadRef}
          className="ai-thread"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label={isFarsi ? 'پیام‌های گفتگو' : 'Chat messages'}
          tabIndex={0}
        >
          {enabled === false && (
            <div className="ai-error" role="status">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {isFarsi
                  ? 'سرویس هوش مصنوعی هنوز روی سرور تنظیم نشده است. کلید API را در فایل .env بگذارید.'
                  : 'The AI service is not configured on the server yet. Put the API key in the .env file.'}
              </span>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`ai-row ai-enter ${m.role === 'user' ? 'ai-row--user' : ''}`}>
              <span
                aria-hidden="true"
                className={`ai-avatar ${m.role === 'user' ? 'ai-avatar--user' : 'ai-avatar--bot'}`}
              >
                {m.role === 'user' ? <UserRound className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </span>
              <div className={`ai-bubble ${m.role === 'user' ? 'ai-bubble--user' : 'ai-bubble--bot'}`}>
                <AiMessageBody text={m.content} />
                <span className="ai-time">{m.time}</span>
              </div>
            </div>
          ))}

          {sending && (
            <div className="ai-row ai-enter">
              <span aria-hidden="true" className="ai-avatar ai-avatar--bot">
                <Bot className="h-4 w-4" />
              </span>
              <div
                className="ai-bubble ai-bubble--bot ai-typing"
                role="status"
                aria-label={isFarsi ? 'در حال نوشتن پاسخ' : 'Writing a reply'}
              >
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {error && (
            <div className="ai-error" role="alert">
              <span className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </span>
              {failedTextRef.current && (
                <button type="button" onClick={retry} className="ai-retry" disabled={sending}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isFarsi ? 'تلاش دوباره' : 'Try again'}
                </button>
              )}
            </div>
          )}
        </div>

        {!hasUserMessage && enabled !== false && (
          <div className="ai-suggest" aria-label={isFarsi ? 'پرسش‌های پیشنهادی' : 'Suggested questions'}>
            {suggestions.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} disabled={sending}>
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          className="ai-form"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label className="sr-only" htmlFor="ai-question">
            {isFarsi ? 'سؤال شما' : 'Your question'}
          </label>
          <input
            id="ai-question"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1500}
            autoComplete="off"
            disabled={enabled === false}
            placeholder={
              enabled === false
                ? isFarsi
                  ? 'سرویس هوش مصنوعی در دسترس نیست.'
                  : 'The AI service is not available.'
                : isFarsi
                  ? 'سؤال‌تان را بنویسید؛ مثلاً: اکانت کلش تاون هال ۱۵ چقدر می‌ارزد؟'
                  : 'Write your question, e.g. what is a TH15 Clash account worth?'
            }
            className="ai-input"
          />
          <button
            type="submit"
            className="ai-send"
            disabled={sending || enabled === false || !input.trim()}
            aria-label={isFarsi ? 'فرستادن سؤال' : 'Send question'}
          >
            <Send className={`h-5 w-5 ${isFarsi ? '' : 'rotate-180'}`} />
          </button>
        </form>
        <p className="ai-note">
          {isFarsi
            ? `قیمت‌های گفته‌شده حدودی‌اند و قیمت نهایی را فرمول سایت یا کارشناس تأیید می‌کند. رمز اکانت را در چت نفرستید. نرخ روز: هر دلار حدود ${rateLabel} تومان.`
            : `Quoted prices are estimates; the site formula or a reviewer sets the final price. Never send an account password in chat. Today’s rate: about ${rateLabel} Toman per USD.`}
        </p>
      </section>

      <div className="mt-4 flex justify-center">
        <button type="button" onClick={() => onNavigate('home')} className="ai-back">
          <ArrowLeft className={`h-4 w-4 ${isFarsi ? '' : 'rotate-180'}`} />
          {isFarsi ? 'بازگشت به صفحه اصلی' : 'Back to home'}
        </button>
      </div>
    </div>
  );
}
