import { useEffect, useMemo, useState, type ComponentType } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Box,
  Calculator,
  Castle,
  ChevronDown,
  Crosshair,
  MessagesSquare,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Swords,
  Trophy,
  UserRound,
} from 'lucide-react';
import api from '../lib/api-client';
import { gamesList } from '../gamesData';

interface HomeProps {
  isFarsi: boolean;
  setCurrentTab: (tab: string) => void;
  usdToTomanRate: number;
  userEmail: string | null;
  onOpenLogin: () => void;
}

interface Listing {
  id: string;
  game: string;
  category: string;
  info: string;
  value: number | null;
  status: string;
  time: string;
}

const CATEGORIES: { id: string; fa: string; en: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: 'FPS', fa: 'تفنگی', en: 'FPS', icon: Crosshair },
  { id: 'MOBA', fa: 'موبا', en: 'MOBA', icon: Swords },
  { id: 'Strategy', fa: 'استراتژی', en: 'Strategy', icon: Castle },
  { id: 'RPG', fa: 'نقش‌آفرینی', en: 'RPG', icon: Sparkles },
  { id: 'Sandbox', fa: 'جهان‌باز', en: 'Sandbox', icon: Box },
  { id: 'Mobile', fa: 'موبایل', en: 'Mobile', icon: Smartphone },
  { id: 'Sports', fa: 'ورزشی', en: 'Sports', icon: Trophy },
];

const SERVICE_GAMES = new Set(['واسطه آنلاین', 'نوبت معامله (چت‌بات)']);

function categoryLabel(id: string, isFarsi: boolean) {
  const row = CATEGORIES.find((c) => c.id === id);
  if (!row) return id;
  return isFarsi ? row.fa : row.en;
}

function relativeTime(isoOrDate: string, isFarsi: boolean): string {
  const d = new Date(String(isoOrDate).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return isFarsi ? 'اخیراً' : 'recently';
  const mins = Math.max(1, Math.floor((Date.now() - d.getTime()) / 60000));
  if (mins < 60) return isFarsi ? `${mins} دقیقه پیش` : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 48) return isFarsi ? `${hrs} ساعت پیش` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return isFarsi ? `${days} روز پیش` : `${days}d ago`;
}

function ticketSummary(ticket: any, isFarsi: boolean): string {
  const d = ticket.details || {};
  if (ticket.game?.includes('Clash')) {
    return isFarsi ? `تاون‌هال ${d.townHallLevel ?? '—'}` : `Town Hall ${d.townHallLevel ?? '—'}`;
  }
  if (ticket.game?.includes('Call of Duty') || ticket.game?.includes('کالاف')) {
    return isFarsi
      ? `لول ${d.level ?? '—'}، ${d.legendarySkins ?? 0} لجندری`
      : `Level ${d.level ?? '—'}, ${d.legendarySkins ?? 0} legendary`;
  }
  if (ticket.game?.includes('Football') || ticket.game?.includes('فوتبال')) {
    return isFarsi
      ? `قدرت ${d.teamStrength ?? '—'}، ${d.epicPlayers ?? 0} اپیک`
      : `Strength ${d.teamStrength ?? '—'}, ${d.epicPlayers ?? 0} epic`;
  }
  if (d.rank) return isFarsi ? `رنک ${d.rank}` : `Rank ${d.rank}`;
  if (d.platform) return String(d.platform);
  return isFarsi ? 'جزئیات داخل درخواست است' : 'Details are on the request';
}

function statusLabel(status: string, isFarsi: boolean) {
  const map: Record<string, [string, string]> = {
    Reviewed: ['قیمت خورده', 'Priced'],
    Pending_Review: ['داریم نگاه می‌کنیم', 'We’re looking'],
    Open: ['رسیده', 'Received'],
    Closed: ['تمام شده', 'Done'],
  };
  const pair = map[status];
  if (!pair) return status;
  return isFarsi ? pair[0] : pair[1];
}

function openValuation(setCurrentTab: (tab: string) => void, category?: string) {
  if (category) sessionStorage.setItem('valuationCategory', category);
  setCurrentTab('valuation');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export default function Home({ isFarsi, setCurrentTab, usdToTomanRate, userEmail, onOpenLogin }: HomeProps) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const dir = isFarsi ? 'rtl' : 'ltr';
  const Forward = isFarsi ? ArrowLeft : ArrowRight;

  const categoryCards = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        ...cat,
        count: gamesList.filter((g) => g.category === cat.id).length,
      })).filter((cat) => cat.count > 0),
    []
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setFeedLoading(true);
      setFeedError(null);
      try {
        const tickets = await api.get<any[]>('/api/tickets');
        if (cancelled) return;
        const rows = (tickets || [])
          .filter((t) => t.game && !SERVICE_GAMES.has(t.game))
          .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
        const reviewed = rows.filter((t) => t.status === 'Reviewed' && t.assessedValueUsd);
        const others = rows.filter((t) => !(t.status === 'Reviewed' && t.assessedValueUsd));
        const mapped = [...reviewed, ...others].slice(0, 6).map((t) => {
          const meta = gamesList.find((g) => g.name === t.game);
          return {
            id: String(t.id),
            game: String(t.game),
            category: meta?.category || '',
            info: ticketSummary(t, isFarsi),
            value: typeof t.assessedValueUsd === 'number' ? t.assessedValueUsd : null,
            status: String(t.status || 'Open'),
            time: relativeTime(t.createdAt, isFarsi),
          };
        });
        setListings(mapped);
      } catch {
        if (!cancelled) setFeedError(isFarsi ? 'فهرست درخواست‌ها باز نشد. یک بار دیگر امتحان کنید.' : 'The list didn’t load. Try again.');
      } finally {
        if (!cancelled) setFeedLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isFarsi]);

  const formatCurrency = (usd: number) => {
    if (isFarsi) {
      return `${((usd * usdToTomanRate) / 1000000).toFixed(2)} میلیون تومان`;
    }
    return `$${usd}`;
  };

  const go = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const faqs = isFarsi
    ? [
        {
          q: 'کارشناسی ای‌فوتبال چقدر طول می‌کشد؟',
          a: 'معمولاً ده تا سی دقیقه. اسکرین‌شات را نگاه می‌کنیم و قیمت را برایتان می‌فرستیم.',
        },
        {
          q: 'ضریب‌های فرمول ثابت‌اند؟',
          a: 'نه. هر وقت لازم باشد عوضشان می‌کنیم. قیمت با همان ضریب و نرخ دلاری حساب می‌شود که همان لحظه روی سایت است.',
        },
        {
          q: 'بعد از درخواست واسطه چه می‌شود؟',
          a: 'درخواست را می‌بینیم و در همان پیام‌رسانی که انتخاب کردید — تلگرام یا روبیکا — با شما ادامه می‌دهیم.',
        },
        {
          q: 'پول یا اکانت پیش شما می‌ماند؟',
          a: 'نه. ما دو طرف را به هم وصل می‌کنیم. خود اکانت و پول بین شما جابه‌جا می‌شود.',
        },
      ]
    : [
        {
          q: 'How long does an eFootball review take?',
          a: 'Usually 10 to 30 minutes. We look at the screenshots and send you a price.',
        },
        {
          q: 'Do the formula numbers stay fixed?',
          a: 'No. We change them when we need to. Your price uses the numbers and the dollar rate that are on the site at that moment.',
        },
        {
          q: 'What happens after I ask for a middleman?',
          a: 'We see the request and continue with you on the messenger you picked: Telegram or Rubika.',
        },
        {
          q: 'Do you hold the money or the account?',
          a: 'No. We connect the two sides. The account and the money move between you.',
        },
      ];

  const steps = isFarsi
    ? [
        { n: '۱', t: 'مشخصات را می‌فرستید', d: 'بازی را انتخاب کنید و سطح، اسکین یا قدرت تیم را بنویسید.' },
        { n: '۲', t: 'قیمت را درمی‌آوریم', d: 'با فرمول همان بازی و نرخ دلار حساب می‌کنیم. چیزی مثل ای‌فوتبال را خودمان نگاه می‌کنیم.' },
        { n: '۳', t: 'اگر خواستید، واسطه می‌شویم', d: 'شماره، مبلغ و جزئیات را بدهید و بگویید تلگرام راحت‌تر است یا روبیکا.' },
        { n: '۴', t: 'در همان چت ادامه می‌دهیم', d: 'درخواست را می‌بینیم و همان‌جا با شما حرف می‌زنیم تا معامله جمع شود.' },
      ]
    : [
        { n: '1', t: 'You send the details', d: 'Pick the game and tell us the level, skins, or squad strength.' },
        { n: '2', t: 'We work out a price', d: 'We use that game’s formula and the dollar rate. For something like eFootball, a person looks at it.' },
        { n: '3', t: 'Ask us to stand in the middle', d: 'Leave your number, the amount, and whether Telegram or Rubika is easier.' },
        { n: '4', t: 'We keep talking there', d: 'We pick up the request in that chat and stay with you until the deal is done.' },
      ];

  return (
    <div dir={dir} className="text-start">
      <section className="grid items-center gap-8 py-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(280px,0.95fr)] lg:gap-6 lg:py-12">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300" />
              {isFarsi ? 'خرید و فروش اکانت بازی' : 'Buying and selling game accounts'}
            </p>
            <h1 className="mt-5 max-w-xl text-3xl font-black leading-[1.45] tracking-tight text-slate-950 sm:text-4xl lg:text-[2.55rem] dark:text-white">
              {isFarsi ? 'قیمت اکانت را درمی‌آوریم و اگر بخواهید، پای معامله می‌ایستیم' : 'We price the account, and we’ll stand in the deal if you want'}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
              {isFarsi
                ? 'بازی را انتخاب کنید و مشخصات اکانت را بفرستید. اگر با فرمول همان بازی دربیاید، قیمت را همان‌جا می‌بینید. اگر پیچیده باشد، یک نفر از ما اسکرین‌شات را نگاه می‌کند. برای خرید و فروش هم می‌توانیم واسطه شویم و در تلگرام یا روبیکا با شما هماهنگ کنیم.'
                : 'Pick the game and send the account details. If the formula can price it, you see the number right away. If it’s messy, one of us looks at the screenshots. We can also stand between buyer and seller and talk it through on Telegram or Rubika.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openValuation(setCurrentTab)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white transition hover:bg-indigo-800"
              >
                <Calculator className="h-4 w-4" />
                {isFarsi ? 'ببینم اکانت چقدر می‌ارزد' : 'See what the account is worth'}
              </button>
              <button
                type="button"
                onClick={() => go('escrow')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <MessagesSquare className="h-4 w-4" />
                {isFarsi ? 'برای معامله واسطه می‌خواهم' : 'I want a middleman'}
              </button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <li className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300" />
                {isFarsi ? 'قیمت با فرمول همان بازی' : 'Priced with that game’s formula'}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300" />
                {isFarsi ? 'اگر لازم باشد خودمان نگاه می‌کنیم' : 'A person looks when it’s needed'}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-3.5 w-3.5 text-indigo-700 dark:text-indigo-300" />
                {isFarsi ? 'هماهنگی را رها نمی‌کنیم' : 'We stay on the deal'}
              </li>
            </ul>
          </div>

          <img
            src={`${import.meta.env.BASE_URL}hero/device.png`}
            alt={isFarsi ? 'نمای اپ ایران اکانت روی موبایل' : 'Iran Account on a phone'}
            className="mx-auto w-full max-w-xl object-contain drop-shadow-[0_24px_50px_rgba(88,28,235,0.35)]"
          />
      </section>

      <section id="categories" className="scroll-mt-24 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-950 dark:text-white">
              {isFarsi ? 'بازی‌ها' : 'Games'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {isFarsi
                ? 'هر دسته‌ای را که اینجا می‌بینید، در فرم قیمت هم هست.'
                : 'Every category you see here is also in the price form.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openValuation(setCurrentTab)}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-indigo-700 dark:text-indigo-300"
          >
            {isFarsi ? 'همه بازی‌ها' : 'All games'}
            <Forward className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categoryCards.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => openValuation(setCurrentTab, cat.id)}
                className="group flex min-h-[108px] flex-col items-start rounded-2xl border border-slate-200 bg-white p-4 text-start shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500/50"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-indigo-700 dark:bg-slate-800 dark:text-indigo-300">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-3 text-sm font-bold text-slate-900 dark:text-white">{isFarsi ? cat.fa : cat.en}</span>
                <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {isFarsi ? `${cat.count} بازی` : `${cat.count} games`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section id="listings" className="scroll-mt-24 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-950 dark:text-white">
              {isFarsi ? 'قیمت‌هایی که تازه درآمده' : 'Prices we just worked out'}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
              {isFarsi
                ? 'این‌ها درخواست واقعی‌اند، نه آگهی فروش. وضعیت هر کدام همان وضعیت درخواست است.'
                : 'These are real requests, not ads. The status is just where that request stands.'}
            </p>
          </div>
        </div>

        {feedLoading ? (
          <p className="mt-6 rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
            {isFarsi ? 'در حال بارگذاری...' : 'Loading...'}
          </p>
        ) : feedError ? (
          <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-10 text-center text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
            {feedError}
          </p>
        ) : listings.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {isFarsi ? 'هنوز درخواستی برای نمایش نیست.' : 'Nothing to show yet.'}
            </p>
            <button
              type="button"
              onClick={() => openValuation(setCurrentTab)}
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white"
            >
              {isFarsi ? 'اولین قیمت را بگیر' : 'Get the first price'}
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <article
                key={item.id}
                className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-slate-950 dark:text-white">{item.game}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {item.category ? categoryLabel(item.category, isFarsi) : isFarsi ? 'بدون دسته' : 'Uncategorized'}
                      <span className="px-1">·</span>
                      {item.time}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-bold ${
                      item.status === 'Reviewed'
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : item.status === 'Closed'
                          ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          : 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200'
                    }`}
                  >
                    {statusLabel(item.status, isFarsi)}
                  </span>
                </div>
                <p className="mt-3 truncate text-xs text-slate-600 dark:text-slate-300">{item.info}</p>
                <p className="mt-3 text-base font-black text-slate-950 dark:text-white">
                  {item.value != null
                    ? formatCurrency(item.value)
                    : isFarsi
                      ? 'قیمت بعد از بررسی'
                      : 'Price after we look'}
                </p>
                <p className="mt-1 truncate font-mono text-[11px] text-slate-400">{item.id}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openValuation(setCurrentTab, item.category || undefined)}
                    className="inline-flex min-h-11 items-center rounded-xl bg-slate-950 px-3 text-xs font-bold text-white dark:bg-white dark:text-slate-950"
                  >
                    {isFarsi ? 'یک اکانت شبیه این' : 'Price one like this'}
                  </button>
                  <button
                    type="button"
                    onClick={() => go('escrow')}
                    className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-3 text-xs font-bold text-slate-700 dark:border-slate-600 dark:text-slate-200"
                  >
                    {isFarsi ? 'واسطه می‌خواهم' : 'I want a middleman'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="process" className="scroll-mt-24 py-8">
        <h2 className="text-xl font-black text-slate-950 dark:text-white">
          {isFarsi ? 'معامله چطور پیش می‌رود' : 'How a deal actually goes'}
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          {isFarsi
            ? 'از قیمت تا هماهنگی، همین چهار قدم است.'
            : 'From the price to the handover, it’s these four steps.'}
        </p>
        <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li
              key={step.n}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
            >
              <span className="text-xs font-black text-indigo-700 dark:text-indigo-300">{step.n}</span>
              <h3 className="mt-2 text-sm font-bold text-slate-950 dark:text-white">{step.t}</h3>
              <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">{step.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="trust" className="scroll-mt-24 py-8">
        <div className="rounded-3xl border border-slate-200 bg-slate-950 px-5 py-8 text-white sm:px-8 dark:border-slate-700">
          <h2 className="text-xl font-black">{isFarsi ? 'چه کاری از ما برمی‌آید' : 'What we actually do'}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-300">
            {isFarsi
              ? 'پول و اکانت پیش ما نمی‌ماند و ضمانت‌نامه هم صادر نمی‌کنیم. درخواست را ثبت می‌کنیم، قیمت را حساب یا بررسی می‌کنیم، و یک نفر خریدار و فروشنده را به هم وصل می‌کند.'
              : 'We don’t hold the money or the account, and we don’t hand out a guarantee. We take the request, work out or check the price, and one of us connects the buyer and the seller.'}
          </p>
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {(isFarsi
              ? [
                  ['درخواست گم نمی‌شود', 'هر قیمت و هر درخواست واسطه ذخیره می‌شود و حرف‌ها روی همان درخواست می‌ماند.'],
                  ['قیمت الکی نیست', 'عدد از فرمول بازی می‌آید، یا از دیدن اسکرین‌شات. نه از یک جمله تبلیغاتی.'],
                  ['همان‌جا که خودتان گفتید', 'فقط در تلگرام یا روبیکایی که در فرم نوشتید ادامه می‌دهیم.'],
                ]
              : [
                  ['The request stays put', 'Every price and every middleman request is saved, and the chat stays on that request.'],
                  ['The number has a reason', 'It comes from the game’s formula, or from someone looking at the screenshots. Not from a slogan.'],
                  ['Where you asked us to talk', 'We only continue on the Telegram or Rubika id you wrote in the form.'],
                ]
            ).map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <h3 className="text-sm font-bold">{title}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-300">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="advantages" className="scroll-mt-24 py-8">
        <h2 className="text-xl font-black text-slate-950 dark:text-white">
          {isFarsi ? 'از اینجا چه کارهایی می‌شود کرد' : 'What you can do here'}
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {(isFarsi
            ? [
                ['لیست بازی‌ها', 'بازی را با دسته و پلتفرمش انتخاب می‌کنید و مشخصات اکانت را می‌نویسید.', () => openValuation(setCurrentTab)],
                ['قیمت به تومان', 'عدد دلاری را با نرخ تومانی که روی سایت است نشان می‌دهیم.', () => openValuation(setCurrentTab)],
                ['ای‌فوتبال را خودمان می‌بینیم', 'اسکرین‌شات را برای ما بفرستید تا قیمت را دستی دربیاوریم.', () => openValuation(setCurrentTab)],
                ['دو راه برای حرف زدن', 'تلگرام یا روبیکا. هر کدام راحت‌تر است همان را بنویسید. ربات هر دو @iranacant_bot است و پشتیبانی هر دو @iranacant.', () => go('escrow')],
                ['وقت هماهنگی', 'اگر می‌خواهید زمان مشخصی حرف بزنیم، از بخش نوبت یک وقت بگذارید.', () => go('chatbot')],
                ['سؤال دارید؟', 'از پشتیبانی بپرسید، یا ببینید سایت الان درست کار می‌کند یا نه.', () => go('support')],
              ]
            : [
                ['The game list', 'Pick a game by category and platform, then write down the account details.', () => openValuation(setCurrentTab)],
                ['The price in toman', 'We show the dollar figure with the toman rate that’s on the site.', () => openValuation(setCurrentTab)],
                ['We look at eFootball ourselves', 'Send the screenshots and we’ll price it by hand.', () => openValuation(setCurrentTab)],
                ['Two ways to talk', 'Telegram or Rubika. Write whichever is easier. The bot on both is @iranacant_bot, and support on both is @iranacant.', () => go('escrow')],
                ['A time to talk', 'If you want a set time, book one in the scheduling section.', () => go('chatbot')],
                ['Got a question?', 'Ask support, or check whether the site is up.', () => go('support')],
              ]
          ).map(([title, body, action]) => (
            <button
              key={title as string}
              type="button"
              onClick={action as () => void}
              className="rounded-2xl border border-slate-200 bg-white p-4 text-start transition hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500/40"
            >
              <h3 className="text-sm font-bold text-slate-950 dark:text-white">{title as string}</h3>
              <p className="mt-2 text-xs leading-6 text-slate-600 dark:text-slate-300">{body as string}</p>
            </button>
          ))}
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 py-8">
        <h2 className="text-xl font-black text-slate-950 dark:text-white">
          {isFarsi ? 'سؤال‌هایی که زیاد می‌پرسند' : 'Questions people ask'}
        </h2>
        <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-900">
          {faqs.map((item, index) => {
            const open = openFaq === index;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : index)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-start"
                >
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{item.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && <p className="px-4 pb-4 text-sm leading-7 text-slate-600 dark:text-slate-300">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="py-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-white px-5 py-6 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-900">
          <div>
            <h2 className="text-lg font-black text-slate-950 dark:text-white">
              {isFarsi ? 'اکانت دارید، یا می‌خواهید بخرید؟' : 'Selling an account, or buying one?'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {isFarsi
                ? 'از قیمت شروع کنید، یا مستقیم بگویید واسطه می‌خواهید.'
                : 'Start with a price, or say you want a middleman.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openValuation(setCurrentTab)}
              className="inline-flex min-h-11 items-center rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white"
            >
              {isFarsi ? 'دیدن بازی‌ها' : 'See the games'}
            </button>
            {userEmail ? (
              <button
                type="button"
                onClick={() => go('profile')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-800 dark:border-slate-600 dark:text-slate-100"
              >
                <UserRound className="h-4 w-4" />
                {isFarsi ? 'درخواست‌های من' : 'My requests'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-800 dark:border-slate-600 dark:text-slate-100"
              >
                <UserRound className="h-4 w-4" />
                {isFarsi ? 'ورود و پیگیری' : 'Log in and follow up'}
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
