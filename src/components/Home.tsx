import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bot,
  Box,
  Calculator,
  Castle,
  ChevronDown,
  Clock,
  Crosshair,
  HelpCircle,
  MessagesSquare,
  RotateCcw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Swords,
  Trophy,
  UserRound,
} from 'lucide-react';
import api from '../lib/api-client';
import { gamesList } from '../gamesData';
import { type DesignStyle } from '../lib/designStyles';
import MaterialHeroScene from './MaterialHeroScene';

interface HomeProps {
  isFarsi: boolean;
  designStyle: DesignStyle;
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

const ADVANTAGE_ICONS = [Box, Calculator, Crosshair, MessagesSquare, ShieldCheck, Sparkles];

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

function SectionKicker({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 font-mono text-[11px] font-black tracking-wider text-indigo-700 dark:text-indigo-300">
      <span className="h-2 w-2 rounded-[2px] bg-indigo-600 shadow-[2px_2px_0_0_#f472b6] dark:bg-indigo-400" />
      <span className="opacity-50">[</span>
      {children}
      <span className="opacity-50">]</span>
    </span>
  );
}

export default function Home({ isFarsi, designStyle, setCurrentTab, usdToTomanRate, userEmail, onOpenLogin }: HomeProps) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [faqCat, setFaqCat] = useState<'all' | 'price' | 'escrow' | 'contact'>('all');
  const [stats, setStats] = useState({ requests: 0, priced: 0, games: gamesList.length });
  const [favIds, setFavIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('favoriteListings');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  });
  const [query, setQuery] = useState(() => {
    try {
      return sessionStorage.getItem('homeSearch') || '';
    } catch {
      return '';
    }
  });
  const [statusFilter, setStatusFilter] = useState<'all' | 'Reviewed' | 'Open' | 'Closed'>(() => {
    try {
      const saved = sessionStorage.getItem('homeStatusFilter');
      return saved === 'Reviewed' || saved === 'Open' || saved === 'Closed' ? saved : 'all';
    } catch {
      return 'all';
    }
  });
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [recentDeals, setRecentDeals] = useState<
    { id: string; game: string; category: string; time: string; status: string }[]
  >([]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const dir = isFarsi ? 'rtl' : 'ltr';
  const Forward = isFarsi ? ArrowLeft : ArrowRight;

  const categoryCards = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        ...cat,
        count: gamesList.filter((g) => g.category === cat.id).length,
      })).filter((cat) => cat.count > 0),
    [],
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
        setStats({ requests: rows.length, priced: reviewed.length, games: gamesList.length });
        const done = rows
          .filter((t) => t.status === 'Reviewed' || t.status === 'Closed')
          .slice(0, 3)
          .map((t) => {
            const meta = gamesList.find((g) => g.name === t.game);
            return {
              id: String(t.id),
              game: String(t.game),
              category: meta?.category || '',
              time: relativeTime(t.createdAt, isFarsi),
              status: String(t.status || 'Reviewed'),
            };
          });
        setRecentDeals(done);
      } catch {
        if (!cancelled)
          setFeedError(
            isFarsi ? 'فهرست درخواست‌ها باز نشد. یک بار دیگر امتحان کنید.' : 'The list didn’t load. Try again.',
          );
      } finally {
        if (!cancelled) setFeedLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isFarsi]);

  // Header search and status filter (Material style header) talk to the listings here
  useEffect(() => {
    const onSearch = (event: Event) => {
      const detail = String((event as CustomEvent).detail || '');
      setQuery(detail);
      setStatusFilter('all');
      setOnlyFavs(false);
    };
    const onFilter = (event: Event) => {
      const detail = String((event as CustomEvent).detail || 'all');
      setStatusFilter(detail === 'Reviewed' || detail === 'Open' || detail === 'Closed' ? detail : 'all');
    };
    window.addEventListener('home-search', onSearch);
    window.addEventListener('home-status-filter', onFilter);
    try {
      sessionStorage.removeItem('homeSearch');
      sessionStorage.removeItem('homeStatusFilter');
    } catch {
      // ignore storage errors
    }
    return () => {
      window.removeEventListener('home-search', onSearch);
      window.removeEventListener('home-status-filter', onFilter);
    };
  }, []);

  // Hero parallax: pointer depth plus scroll-driven layer speed
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const layers = Array.from(hero.querySelectorAll('[data-depth], [data-speed]')) as HTMLElement[];
    if (!layers.length) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let visible = true;
    let last = '';
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || reduce) return;
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      target.x = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
      target.y = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave);
    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
          })
        : null;
    io?.observe(hero);
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      cur.x += (target.x - cur.x) * 0.1;
      cur.y += (target.y - cur.y) * 0.1;
      const rect = hero.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.max(-1, Math.min(1, (vh / 2 - (rect.top + rect.height / 2)) / vh));
      const key = `${cur.x.toFixed(3)}|${cur.y.toFixed(3)}|${progress.toFixed(3)}`;
      if (key === last) return;
      last = key;
      layers.forEach((el) => {
        const depth = Number(el.dataset.depth || 0);
        const speed = Number(el.dataset.speed || 0);
        const x = reduce ? 0 : cur.x * depth * 36;
        const y = reduce ? 0 : cur.y * depth * 24 + progress * speed;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, [isFarsi]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes: HTMLElement[] = Array.from(root.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [isFarsi, listings.length]);

  const faqCats: {
    id: 'all' | 'price' | 'escrow' | 'contact';
    label: string;
    icon: ComponentType<{ className?: string }>;
  }[] = [
    { id: 'all', label: isFarsi ? 'همه' : 'All', icon: Sparkles },
    { id: 'price', label: isFarsi ? 'قیمت' : 'Price', icon: Calculator },
    { id: 'escrow', label: isFarsi ? 'واسطه' : 'Middleman', icon: ShieldCheck },
    { id: 'contact', label: isFarsi ? 'ارتباط' : 'Contact', icon: MessagesSquare },
  ];

  const formatCount = (n: number) => n.toLocaleString(isFarsi ? 'fa-IR' : 'en-US');

  useEffect(() => {
    try {
      localStorage.setItem('favoriteListings', JSON.stringify(favIds));
    } catch {
      // ignore storage errors
    }
  }, [favIds]);

  const toggleFav = (id: string) => {
    setFavIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const filteredListings = listings.filter((item) => {
    if (onlyFavs && !favIds.includes(item.id)) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (q) {
      const hay =
        `${item.game} ${item.info} ${item.id} ${item.category ? categoryLabel(item.category, isFarsi) : ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasActiveFilters = query.trim() !== '' || statusFilter !== 'all' || onlyFavs;
  const clearFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setOnlyFavs(false);
  };

  const dealStage = (status: string) => (status === 'Closed' ? 3 : status === 'Reviewed' ? 2 : 1);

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

  const faqs: { q: string; a: string; cat: 'price' | 'escrow' | 'contact' }[] = isFarsi
    ? [
        {
          q: 'کارشناسی ای‌فوتبال چقدر طول می‌کشد؟',
          a: 'معمولاً ده تا سی دقیقه. اسکرین‌شات را نگاه می‌کنیم و قیمت را برایتان می‌فرستیم.',
          cat: 'price',
        },
        {
          q: 'ضریب‌های فرمول ثابت‌اند؟',
          a: 'نه. هر وقت لازم باشد عوضشان می‌کنیم. قیمت با همان ضریب و نرخ دلاری حساب می‌شود که همان لحظه روی سایت است.',
          cat: 'price',
        },
        {
          q: 'بعد از درخواست واسطه چه می‌شود؟',
          a: 'درخواست را می‌بینیم و در همان پیام‌رسانی که انتخاب کردید — تلگرام یا روبیکا — با شما ادامه می‌دهیم.',
          cat: 'escrow',
        },
        {
          q: 'پول یا اکانت پیش شما می‌ماند؟',
          a: 'نه. ما دو طرف را به هم وصل می‌کنیم. خود اکانت و پول بین شما جابه‌جا می‌شود.',
          cat: 'escrow',
        },
        {
          q: 'چطور با شما حرف بزنم؟',
          a: 'در تلگرام و روبیکا پشتیبانی @iranacant است و ربات @iranacant_bot. از بخش پشتیبانی سایت هم می‌توانید پیام بگذارید.',
          cat: 'contact',
        },
        {
          q: 'می‌شود زمان مشخصی صحبت کنیم؟',
          a: 'بله. از بخش «وقت هماهنگی» یک نوبت بگذارید و تلگرام یا روبیکا را انتخاب کنید.',
          cat: 'contact',
        },
      ]
    : [
        {
          q: 'How long does an eFootball review take?',
          a: 'Usually 10 to 30 minutes. We look at the screenshots and send you a price.',
          cat: 'price',
        },
        {
          q: 'Do the formula numbers stay fixed?',
          a: 'No. We change them when we need to. Your price uses the numbers and the dollar rate that are on the site at that moment.',
          cat: 'price',
        },
        {
          q: 'What happens after I ask for a middleman?',
          a: 'We see the request and continue with you on the messenger you picked: Telegram or Rubika.',
          cat: 'escrow',
        },
        {
          q: 'Do you hold the money or the account?',
          a: 'No. We connect the two sides. The account and the money move between you.',
          cat: 'escrow',
        },
        {
          q: 'How do I reach you?',
          a: 'Support on Telegram and Rubika is @iranacant and the bot is @iranacant_bot. You can also send a message from the support section of the site.',
          cat: 'contact',
        },
        {
          q: 'Can we talk at a set time?',
          a: 'Yes. Book a slot in the scheduling section and pick Telegram or Rubika.',
          cat: 'contact',
        },
      ];

  const visibleFaqs = faqs.filter((item) => faqCat === 'all' || item.cat === faqCat);

  const statItems = [
    { label: isFarsi ? 'درخواست ثبت‌شده' : 'Requests saved', value: stats.requests, icon: Calculator },
    { label: isFarsi ? 'قیمت‌خورده' : 'Priced', value: stats.priced, icon: BadgeCheck },
    { label: isFarsi ? 'بازی در دسته‌ها' : 'Games in categories', value: stats.games, icon: Sparkles },
  ];

  const serviceCards: {
    title: string;
    desc: string;
    cta: string;
    icon: ComponentType<{ className?: string }>;
    action: () => void;
  }[] = isFarsi
    ? [
        {
          title: 'کارشناسی و قیمت‌گذاری',
          desc: 'قیمت اکانت را با فرمول بازی یا بررسی اسکرین‌شات درمی‌آوریم.',
          cta: 'قیمت اکانت',
          icon: Calculator,
          action: () => openValuation(setCurrentTab),
        },
        {
          title: 'خرید اکانت',
          desc: 'اول قیمت را بدانید، بعد با فروشنده به توافق برسید.',
          cta: 'دیدن بازی‌ها',
          icon: Box,
          action: () => openValuation(setCurrentTab),
        },
        {
          title: 'فروش اکانت',
          desc: 'مشخصات اکانت را بفرستید تا قیمت واقعی‌اش را ببینید.',
          cta: 'فروش اکانت',
          icon: Trophy,
          action: () => openValuation(setCurrentTab),
        },
        {
          title: 'معاوضه و واسطه',
          desc: 'برای معاملهٔ خریدار و فروشنده، وسط معامله می‌ایستیم و هماهنگ می‌کنیم.',
          cta: 'واسطه می‌خواهم',
          icon: MessagesSquare,
          action: () => go('escrow'),
        },
      ]
    : [
        {
          title: 'Review and pricing',
          desc: 'We work out the account price with the game’s formula or by checking screenshots.',
          cta: 'Account price',
          icon: Calculator,
          action: () => openValuation(setCurrentTab),
        },
        {
          title: 'Buy an account',
          desc: 'Know the price first, then settle with the seller.',
          cta: 'See the games',
          icon: Box,
          action: () => openValuation(setCurrentTab),
        },
        {
          title: 'Sell an account',
          desc: 'Send the account details and see its real price.',
          cta: 'Sell an account',
          icon: Trophy,
          action: () => openValuation(setCurrentTab),
        },
        {
          title: 'Trade and middleman',
          desc: 'For a deal between buyer and seller, we stand in the middle and coordinate.',
          cta: 'I want a middleman',
          icon: MessagesSquare,
          action: () => go('escrow'),
        },
      ];

  const guideSteps: {
    title: string;
    desc: string;
    cta: string;
    icon: ComponentType<{ className?: string }>;
    action: () => void;
  }[] = isFarsi
    ? [
        {
          title: '۱. ساخت حساب',
          desc: 'با ایمیل یا گوگل وارد شوید تا درخواست‌ها را پیگیری کنید.',
          cta: 'ورود و ثبت‌نام',
          icon: UserRound,
          action: onOpenLogin,
        },
        {
          title: '۲. ثبت درخواست',
          desc: 'بازی را انتخاب کنید، مشخصات اکانت را بنویسید و قیمت را ببینید.',
          cta: 'ثبت درخواست قیمت',
          icon: Calculator,
          action: () => openValuation(setCurrentTab),
        },
        {
          title: '۳. انجام معامله',
          desc: 'اگر واسطه خواستید، در تلگرام یا روبیکا با شما هماهنگ می‌کنیم.',
          cta: 'درخواست واسطه',
          icon: ShieldCheck,
          action: () => go('escrow'),
        },
      ]
    : [
        {
          title: '1. Make an account',
          desc: 'Sign in with email or Google to follow your requests.',
          cta: 'Log in / Sign up',
          icon: UserRound,
          action: onOpenLogin,
        },
        {
          title: '2. Send a request',
          desc: 'Pick the game, write the account details, and see the price.',
          cta: 'Get a price',
          icon: Calculator,
          action: () => openValuation(setCurrentTab),
        },
        {
          title: '3. Do the deal',
          desc: 'If you want a middleman, we coordinate with you on Telegram or Rubika.',
          cta: 'Ask for a middleman',
          icon: ShieldCheck,
          action: () => go('escrow'),
        },
      ];

  const steps = isFarsi
    ? [
        { n: '۱', t: 'مشخصات را می‌فرستید', d: 'بازی را انتخاب کنید و سطح، اسکین یا قدرت تیم را بنویسید.' },
        {
          n: '۲',
          t: 'قیمت را درمی‌آوریم',
          d: 'با فرمول همان بازی و نرخ دلار حساب می‌کنیم. چیزی مثل ای‌فوتبال را خودمان نگاه می‌کنیم.',
        },
        {
          n: '۳',
          t: 'اگر خواستید، واسطه می‌شویم',
          d: 'شماره، مبلغ و جزئیات را بدهید و بگویید تلگرام راحت‌تر است یا روبیکا.',
        },
        {
          n: '۴',
          t: 'در همان چت ادامه می‌دهیم',
          d: 'درخواست را می‌بینیم و همان‌جا با شما حرف می‌زنیم تا معامله جمع شود.',
        },
      ]
    : [
        { n: '1', t: 'You send the details', d: 'Pick the game and tell us the level, skins, or squad strength.' },
        {
          n: '2',
          t: 'We work out a price',
          d: 'We use that game’s formula and the dollar rate. For something like eFootball, a person looks at it.',
        },
        {
          n: '3',
          t: 'Ask us to stand in the middle',
          d: 'Leave your number, the amount, and whether Telegram or Rubika is easier.',
        },
        {
          n: '4',
          t: 'We keep talking there',
          d: 'We pick up the request in that chat and stay with you until the deal is done.',
        },
      ];

  return (
    <div ref={rootRef} dir={dir} className="space-y-14 pb-4 sm:space-y-20">
      {/* HERO */}
      <section
        ref={heroRef}
        className="hero-shell relative overflow-hidden rounded-3xl border px-4 py-8 sm:rounded-[2rem] sm:px-8 sm:py-12 lg:px-12 lg:py-14"
      >
        <div aria-hidden="true" data-speed={34} className="hero-decor pointer-events-none absolute inset-0">
          <svg
            viewBox="0 0 900 420"
            preserveAspectRatio="xMidYMid slice"
            className="hero-fantasy-art absolute inset-0 h-full w-full"
            role="presentation"
          >
            <defs>
              <radialGradient id="hero-moon" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef3c7" />
                <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="hero-isle" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6d28d9" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </linearGradient>
              <linearGradient id="hero-grass" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#0d9488" />
              </linearGradient>
              <linearGradient id="hero-crystal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f0abfc" />
                <stop offset="55%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
              <linearGradient id="hero-cloud" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.08" />
              </linearGradient>
            </defs>
            <circle cx="700" cy="96" r="120" fill="url(#hero-moon)" />
            <circle cx="700" cy="96" r="44" fill="#fde68a" opacity="0.85" />
            <path d="M120 70 L190 46" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
            <circle cx="190" cy="46" r="3" fill="#fef3c7" />
            <g fill="url(#hero-cloud)">
              <ellipse cx="170" cy="120" rx="86" ry="22" />
              <ellipse cx="220" cy="106" rx="52" ry="20" />
              <ellipse cx="620" cy="210" rx="96" ry="20" />
              <ellipse cx="760" cy="300" rx="110" ry="24" />
              <ellipse cx="90" cy="310" rx="80" ry="18" />
            </g>
            <g opacity="0.75">
              <path d="M560 190 q60 -16 130 0 q-20 34 -64 52 q-42 -18 -66 -52 z" fill="url(#hero-isle)" />
              <path d="M556 192 q66 -18 138 0 q-6 10 -14 12 q-56 -12 -110 0 q-8 -2 -14 -12 z" fill="url(#hero-grass)" />
              <path d="M610 166 l10 -26 l10 26 z" fill="url(#hero-crystal)" />
              <path d="M628 172 l7 -18 l7 18 z" fill="#f0abfc" opacity="0.85" />
              <rect x="648" y="160" width="14" height="30" rx="2" fill="#4c1d95" />
              <path d="M645 160 l10 -16 l10 16 z" fill="#fbbf24" />
            </g>
            <g>
              <path d="M300 226 q120 -26 260 0 q-34 62 -118 92 q-86 -30 -142 -92 z" fill="url(#hero-isle)" />
              <path d="M296 228 q132 -28 268 0 q-10 14 -24 16 q-104 -18 -220 0 q-14 -2 -24 -16 z" fill="url(#hero-grass)" />
              <rect x="392" y="150" width="24" height="62" rx="3" fill="#4c1d95" />
              <rect x="420" y="128" width="32" height="84" rx="3" fill="#5b21b6" />
              <rect x="456" y="160" width="22" height="52" rx="3" fill="#4c1d95" />
              <path d="M388 150 l16 -24 l16 24 z" fill="#fbbf24" />
              <path d="M416 128 l20 -30 l20 30 z" fill="#f59e0b" />
              <path d="M452 160 l15 -20 l15 20 z" fill="#fbbf24" />
              <rect x="431" y="152" width="10" height="16" rx="5" fill="#fde68a" />
              <rect x="400" y="170" width="8" height="12" rx="4" fill="#fde68a" opacity="0.8" />
              <path d="M344 214 l14 -38 l14 38 z" fill="url(#hero-crystal)" />
              <path d="M360 218 l9 -24 l9 24 z" fill="#7dd3fc" opacity="0.9" />
              <path d="M510 212 l16 -44 l16 44 z" fill="url(#hero-crystal)" />
              <path d="M492 218 l10 -26 l10 26 z" fill="#f0abfc" opacity="0.9" />
              <path d="M480 240 q6 34 -4 62 q12 -8 12 -30 q2 -18 4 -32 z" fill="#7dd3fc" opacity="0.75" />
              <path d="M478 136 l0 -14 l12 5 z" fill="#f472b6" />
            </g>
            <g fill="url(#hero-isle)">
              <path d="M180 226 q22 -8 44 0 q-8 18 -22 26 q-14 -8 -22 -26 z" />
              <path d="M700 250 q18 -6 36 0 q-8 14 -18 22 q-12 -8 -18 -22 z" />
            </g>
            <path d="M178 228 q24 -8 48 0 q-4 6 -8 8 q-16 -4 -32 0 q-4 -2 -8 -8 z" fill="url(#hero-grass)" />
            <g fill="#fef3c7">
              <circle cx="250" cy="90" r="1.6" />
              <circle cx="330" cy="60" r="1.2" />
              <circle cx="480" cy="86" r="1.5" />
              <circle cx="822" cy="150" r="1.4" />
              <circle cx="612" cy="58" r="1.2" />
              <circle cx="140" cy="180" r="1.3" />
              <circle cx="770" cy="200" r="1.2" />
              <circle cx="410" cy="300" r="1.2" />
            </g>
            <path
              d="M768 96 q10 -18 26 -12 q-6 4 -6 10 q14 2 18 12 q-12 -4 -20 2 q-10 8 -22 2 q6 -8 4 -14 z"
              fill="#312e81"
              opacity="0.7"
            />
          </svg>
        </div>
        <div aria-hidden="true" className="hero-stars hero-decor pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          data-depth={0.35}
          data-speed={-26}
          className="hero-decor pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-fuchsia-400/25 blur-3xl dark:bg-fuchsia-600/20"
        />
        <div
          aria-hidden="true"
          data-depth={0.5}
          data-speed={-46}
          className="hero-decor pointer-events-none absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl dark:bg-indigo-600/20"
        />
        <div aria-hidden="true" className="hero-decor pointer-events-none absolute inset-0 retro-scanlines opacity-50" />
        <div
          aria-hidden="true"
          className="hero-decor pointer-events-none absolute bottom-0 right-0 h-44 w-44 retro-dots opacity-25 [mask-image:linear-gradient(to_top_left,black,transparent)]"
        />
        <div aria-hidden="true" data-speed={28} className="hero-decor pointer-events-none absolute inset-x-0 bottom-0 h-40">
          <div className="retro-grid-floor h-full w-full opacity-50" />
        </div>
        <div
          aria-hidden="true"
          data-speed={14}
          className="hero-mountains hero-decor pointer-events-none absolute inset-x-0 bottom-0"
        >
          <svg viewBox="0 0 1200 220" preserveAspectRatio="none" className="h-36 w-full sm:h-48" role="presentation">
            <path
              d="M0 220 L0 150 L110 80 L210 140 L330 55 L470 150 L560 105 L700 165 L820 70 L940 150 L1060 95 L1200 160 L1200 220 Z"
              fill="currentColor"
              opacity="0.35"
            />
            <path
              d="M0 220 L0 185 L140 130 L260 175 L400 115 L540 180 L660 140 L800 185 L930 125 L1060 170 L1200 140 L1200 220 Z"
              fill="currentColor"
              opacity="0.55"
            />
          </svg>
        </div>
        <div aria-hidden="true" className="hero-decor water-blob -left-10 top-8 h-40 w-40 opacity-60 sm:h-56 sm:w-56" />
        <div aria-hidden="true" className="hero-decor water-blob -right-8 bottom-0 h-36 w-36 opacity-50 sm:h-52 sm:w-52" />

        <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(280px,0.95fr)] lg:gap-12">
          <div className="hero-copy min-w-0">
            <p className="glass-liquid inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-bold text-indigo-800 sm:px-4 sm:py-2 sm:text-xs dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-500 dark:text-fuchsia-300" />
              {isFarsi
                ? 'بزرگ‌ترین مرجع ارزیابی و واسطه‌گری اکانت‌های بازی'
                : 'The biggest place to price and broker game accounts'}
            </p>
            <h1 className="mt-5 max-w-xl text-[1.65rem] font-black leading-[1.6] tracking-tight text-slate-950 sm:mt-6 sm:text-4xl sm:leading-[1.5] lg:text-[2.6rem] dark:text-white">
              {isFarsi ? (
                <>
                  {' '}
                  قیمت اکانت را{' '}
                  <span className="bg-gradient-to-l from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent dark:from-indigo-300 dark:via-violet-300 dark:to-fuchsia-300">
                    درمی‌آوریم
                  </span>{' '}
                  و اگر بخواهید، پای معامله می‌ایستیم
                </>
              ) : (
                <>
                  {' '}
                  We{' '}
                  <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent dark:from-indigo-300 dark:via-violet-300 dark:to-fuchsia-300">
                    price the account
                  </span>
                  , and we’ll stand in the deal if you want
                </>
              )}
            </h1>
            <p className="mt-4 max-w-xl text-[13px] leading-7 text-slate-600 sm:mt-5 sm:text-base sm:leading-8 dark:text-slate-300">
              {isFarsi
                ? 'بازی را انتخاب کنید و مشخصات اکانت را بفرستید. اگر با فرمول همان بازی دربیاید، قیمت را همان‌جا می‌بینید. اگر پیچیده باشد، یک نفر از ما اسکرین‌شات را نگاه می‌کند. برای خرید و فروش هم می‌توانیم واسطه شویم و در تلگرام یا روبیکا با شما هماهنگ کنیم.'
                : 'Pick the game and send the account details. If the formula can price it, you see the number right away. If it’s messy, one of us looks at the screenshots. We can also stand between buyer and seller and talk it through on Telegram or Rubika.'}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => openValuation(setCurrentTab)}
                className="retro-btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:-translate-y-0.5 sm:w-auto"
              >
                <Calculator className="h-4 w-4" />
                {isFarsi ? 'ببینم اکانت چقدر می‌ارزد' : 'See what the account is worth'}
              </button>
              <button
                type="button"
                onClick={() => go('escrow')}
                className="retro-btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-indigo-200 bg-white/80 px-6 text-sm font-bold text-indigo-900 shadow-sm backdrop-blur transition hover:border-indigo-300 hover:bg-white sm:w-auto dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:border-indigo-400/30 dark:hover:bg-white/10"
              >
                <MessagesSquare className="h-4 w-4" />
                {isFarsi ? 'برای معامله واسطه می‌خواهم' : 'I want a middleman'}
              </button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600 sm:mt-7 sm:gap-2 sm:text-xs dark:text-slate-300">
              <li className="glass-liquid inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-3">
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-300" />
                {isFarsi ? 'قیمت با فرمول همان بازی' : 'Priced with that game’s formula'}
              </li>
              <li className="glass-liquid inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-3">
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-300" />
                {isFarsi ? 'اگر لازم باشد خودمان نگاه می‌کنیم' : 'A person looks when it’s needed'}
              </li>
              <li className="glass-liquid inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-3">
                <BadgeCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />
                {isFarsi ? 'هماهنگی را رها نمی‌کنیم' : 'We stay on the deal'}
              </li>
            </ul>
            <p className="hero-proof mt-6 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 text-[11px] font-bold text-slate-600 sm:text-xs dark:border-white/10 dark:text-slate-300">
              <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
              {isFarsi
                ? 'بیش از ۵۰,۰۰۰ معامله موفق • پشتیبانی و واسطه‌گری در تلگرام و روبیکا'
                : 'More than 50,000 successful deals • Support and middleman on Telegram and Rubika'}
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[330px] sm:max-w-md lg:max-w-xl">
            <MaterialHeroScene isFarsi={isFarsi} />
          </div>
        </div>
      </section>

      {/* QUICK SECTION JUMP */}
      <nav aria-label={isFarsi ? 'رفتن سریع به بخش‌های صفحه' : 'Jump to a section'} className="-mt-6 flex flex-wrap justify-center gap-2 pb-1 sm:-mt-8">
        {[
          { id: 'categories', label: isFarsi ? 'بازی‌ها' : 'Games', icon: Box },
          { id: 'services', label: isFarsi ? 'خدمات' : 'Services', icon: Sparkles },
          { id: 'ai-assistant', label: isFarsi ? 'هوش مصنوعی' : 'AI', icon: Bot },
          { id: 'listings', label: isFarsi ? 'قیمت‌های تازه' : 'Latest prices', icon: BadgeCheck },
          { id: 'process', label: isFarsi ? 'مسیر معامله' : 'How it works', icon: ShieldCheck },
          { id: 'guide', label: isFarsi ? 'راهنما' : 'Guide', icon: UserRound },
          { id: 'faq', label: isFarsi ? 'سؤال‌ها' : 'Questions', icon: HelpCircle },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="glass-liquid retro-btn inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-bold text-slate-600 transition hover:-translate-y-0.5 hover:text-indigo-700 dark:text-slate-300 dark:hover:text-indigo-200"
            >
              <Icon className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />
              {s.label}
            </button>
          );
        })}
      </nav>

      {/* LIVE STATS */}
      <section className="reveal grid grid-cols-3 gap-2.5 sm:gap-4">
        {statItems.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="neu-card flex flex-col items-center gap-1 rounded-2xl border border-slate-200/70 px-2 py-4 text-center sm:flex-row sm:items-center sm:gap-4 sm:rounded-3xl sm:px-5 sm:py-5 sm:text-start dark:border-white/10"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25 sm:h-11 sm:w-11">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-black text-slate-950 sm:text-2xl dark:text-white">
                  {formatCount(s.value)}
                </span>
                <span className="block truncate text-[10px] font-bold text-slate-500 sm:text-xs dark:text-slate-400">
                  {s.label}
                </span>
              </span>
            </div>
          );
        })}
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="reveal scroll-mt-28">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <SectionKicker>{isFarsi ? 'دسته‌بندی‌ها' : 'Categories'}</SectionKicker>
            <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
              {isFarsi ? 'بازی‌ها' : 'Games'}
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {isFarsi
                ? 'هر دسته‌ای را که اینجا می‌بینید، در فرم قیمت هم هست.'
                : 'Every category you see here is also in the price form.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openValuation(setCurrentTab)}
            className="retro-btn inline-flex min-h-11 items-center gap-1.5 rounded-2xl border-indigo-200 bg-white px-4 text-sm font-bold text-indigo-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-white/10 dark:bg-white/5 dark:text-indigo-300 dark:hover:bg-white/10"
          >
            {isFarsi ? 'همه بازی‌ها' : 'All games'}
            <Forward className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categoryCards.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => openValuation(setCurrentTab, cat.id)}
                className="retro-card neu-card group relative flex min-h-[112px] flex-col items-start overflow-hidden rounded-3xl border border-slate-200/80 p-4 text-start transition duration-300 hover:-translate-y-1 hover:border-indigo-300 sm:min-h-[124px] sm:p-5 dark:border-white/10 dark:hover:border-indigo-400/40"
              >
                <span
                  aria-hidden="true"
                  className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-indigo-100/70 blur-2xl transition group-hover:bg-fuchsia-200/70 dark:bg-indigo-500/10 dark:group-hover:bg-fuchsia-500/10"
                />
                <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/30 transition group-hover:scale-105 sm:h-11 sm:w-11">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="relative mt-3 text-sm font-black text-slate-900 dark:text-white">
                  {isFarsi ? cat.fa : cat.en}
                </span>
                <span className="relative mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {isFarsi ? `${cat.count} بازی` : `${cat.count} games`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="reveal scroll-mt-28">
        <SectionKicker>{isFarsi ? 'خدمات' : 'Services'}</SectionKicker>
        <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
          {isFarsi ? 'چه خدمتی می‌گیرید' : 'What you can get here'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          {isFarsi
            ? 'کارشناسی قیمت، خرید، فروش و واسطه‌گری؛ هر کدام را که لازم دارید از همین‌جا شروع کنید.'
            : 'Pricing, buying, selling, and middleman work. Start with whichever you need.'}
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {serviceCards.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="glass-liquid retro-card flex flex-col rounded-3xl p-5 transition duration-300 hover:-translate-y-1"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-black text-slate-950 dark:text-white">{s.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-7 text-slate-600 dark:text-slate-300">{s.desc}</p>
                <button
                  type="button"
                  onClick={s.action}
                  className="retro-btn mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 text-xs font-black text-white transition hover:bg-indigo-700"
                >
                  {s.cta}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* AI ASSISTANT */}
      <section id="ai-assistant" className="reveal scroll-mt-28">
        <div className="glass-liquid retro-card relative overflow-hidden rounded-3xl p-5 sm:p-6">
          <span aria-hidden="true" className="ai-banner-orb" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 text-white shadow-lg shadow-fuchsia-600/30">
                <Bot className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-black tracking-widest text-indigo-600 uppercase dark:text-indigo-300">
                  {isFarsi ? 'تازه' : 'New'}
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-950 sm:text-2xl dark:text-white">
                  {isFarsi ? 'دستیار هوش مصنوعی ایران اکانت' : 'Iran Account AI assistant'}
                </h2>
                <p className="mt-2 max-w-2xl text-xs leading-7 text-slate-600 sm:text-sm dark:text-slate-300">
                  {isFarsi
                    ? 'سؤال‌تان را به فارسی یا انگلیسی بپرسید؛ دربارهٔ قیمت اکانت، خرید و فروش، واسطه‌گری و مراحل کار جواب می‌گیرید. دستیار با فرمول‌ها و نرخ دلار همین لحظهٔ سایت جواب می‌دهد.'
                    : 'Ask in Persian or English about account prices, buying, selling, the middleman service and how things work. The assistant uses the live formulas and dollar rate of the site.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => go('ai')}
              className="retro-btn inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-5 text-sm font-black text-white shadow-lg shadow-indigo-600/30 transition hover:-translate-y-0.5"
            >
              <Sparkles className="h-4 w-4" />
              {isFarsi ? 'شروع گفتگو با هوش مصنوعی' : 'Start the AI chat'}
            </button>
          </div>
        </div>
      </section>

      {/* LISTINGS */}
      <section id="listings" className="reveal scroll-mt-28">
        <SectionKicker>{isFarsi ? 'تازه‌ها' : 'Latest'}</SectionKicker>
        <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
          {isFarsi ? 'قیمت‌هایی که تازه درآمده' : 'Prices we just worked out'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          {isFarsi
            ? 'این‌ها درخواست واقعی‌اند، نه آگهی فروش. وضعیت هر کدام همان وضعیت درخواست است.'
            : 'These are real requests, not ads. The status is just where that request stands.'}
        </p>

        {/* Filters */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ${isFarsi ? 'right-3' : 'left-3'}`}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={isFarsi ? 'جست‌وجوی درخواست‌ها' : 'Search requests'}
              placeholder={isFarsi ? 'جست‌وجو در بازی، مشخصات یا کد درخواست' : 'Search game, details, or request code'}
              className={`min-h-11 w-full rounded-2xl border border-slate-200/80 bg-white/80 text-xs font-medium text-slate-800 shadow-sm backdrop-blur transition placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-slate-100 ${isFarsi ? 'pr-9 pl-3' : 'pl-9 pr-3'}`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'Reviewed', 'Open', 'Closed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                aria-pressed={statusFilter === st}
                className={`min-h-10 rounded-full border px-3.5 text-[11px] font-bold transition ${
                  statusFilter === st
                    ? 'border-transparent bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                    : 'border-slate-200 bg-white/80 text-slate-600 hover:border-indigo-200 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {st === 'all' ? (isFarsi ? 'همه' : 'All') : statusLabel(st, isFarsi)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setOnlyFavs((v) => !v)}
              aria-pressed={onlyFavs}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-bold transition ${
                onlyFavs
                  ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200'
                  : 'border-slate-200 bg-white/80 text-slate-600 hover:border-amber-200 hover:text-amber-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${onlyFavs ? 'fill-current' : ''}`} />
              {isFarsi ? `علاقه‌مندی‌ها (${favIds.length})` : `Favorites (${favIds.length})`}
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3.5 text-[11px] font-bold text-slate-500 transition hover:text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {isFarsi ? 'پاک کردن' : 'Clear'}
              </button>
            )}
          </div>
        </div>

        {!feedLoading && !feedError && (
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400" aria-live="polite">
            {isFarsi
              ? `نمایش ${formatCount(filteredListings.length)} از ${formatCount(listings.length)} درخواست`
              : `Showing ${formatCount(filteredListings.length)} of ${formatCount(listings.length)} requests`}
          </p>
        )}

        {feedLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-3xl border border-slate-200/70 bg-white/60 p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="h-4 w-32 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
                  <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
                </div>
                <div className="mt-4 h-3 w-24 animate-pulse rounded-full bg-slate-200/80 dark:bg-white/10" />
                <div className="mt-4 h-3 w-40 animate-pulse rounded-full bg-slate-200/80 dark:bg-white/10" />
                <div className="mt-4 h-6 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
                <div className="mt-5 flex gap-2">
                  <div className="h-11 flex-1 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-white/10" />
                  <div className="h-11 flex-1 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        ) : feedError ? (
          <p className="mt-6 rounded-3xl border border-red-200 bg-red-50 px-4 py-12 text-center text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30">
            {feedError}
          </p>
        ) : filteredListings.length === 0 ? (
          <div className="relative mt-6 overflow-hidden rounded-3xl border border-dashed border-indigo-200 bg-white/70 px-4 py-12 text-center dark:border-white/15 dark:bg-slate-900/70">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 retro-grid-floor opacity-30"
            />
            <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
              {hasActiveFilters ? <Search className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
            </span>
            <p className="relative mt-4 text-base font-black text-slate-900 dark:text-white">
              {hasActiveFilters
                ? isFarsi
                  ? 'چیزی با این فیلترها پیدا نشد.'
                  : 'Nothing matches these filters.'
                : isFarsi
                  ? 'هنوز درخواستی برای نمایش نیست.'
                  : 'Nothing to show yet.'}
            </p>
            <p className="relative mx-auto mt-2 max-w-md text-xs leading-7 text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? isFarsi
                  ? 'فیلترها را پاک کنید یا عبارت دیگری را امتحان کنید.'
                  : 'Clear the filters or try another search.'
                : isFarsi
                  ? 'اولین قیمت را ثبت کنید تا اینجا نمایش داده شود.'
                  : 'Send the first request and it shows up here.'}
            </p>
            <div className="relative mt-5 flex flex-wrap justify-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="retro-btn inline-flex min-h-11 items-center gap-2 rounded-2xl border-slate-300 bg-white px-5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200"
                >
                  <RotateCcw className="h-4 w-4" />
                  {isFarsi ? 'پاک کردن فیلترها' : 'Clear filters'}
                </button>
              )}
              <button
                type="button"
                onClick={() => openValuation(setCurrentTab)}
                className="retro-btn inline-flex min-h-11 items-center rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-bold text-white shadow-md shadow-indigo-600/25"
              >
                {isFarsi ? 'اولین قیمت را بگیر' : 'Get the first price'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((item) => (
              <article
                key={item.id}
                className="retro-card glass-liquid group relative flex min-w-0 flex-col overflow-hidden rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-300 dark:hover:border-indigo-400/40"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 opacity-0 transition group-hover:opacity-100"
                />
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-black text-slate-950 dark:text-white">{item.game}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {item.category ? categoryLabel(item.category, isFarsi) : isFarsi ? 'بدون دسته' : 'Uncategorized'}
                      <span className="px-1">·</span>
                      {item.time}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        item.status === 'Reviewed'
                          ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-500/20'
                          : item.status === 'Closed'
                            ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                            : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/70 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-500/20'
                      }`}
                    >
                      {statusLabel(item.status, isFarsi)}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFav(item.id)}
                      aria-pressed={favIds.includes(item.id)}
                      aria-label={
                        isFarsi
                          ? favIds.includes(item.id)
                            ? 'حذف از علاقه‌مندی‌ها'
                            : 'افزودن به علاقه‌مندی‌ها'
                          : 'Toggle favorite'
                      }
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                        favIds.includes(item.id)
                          ? 'border-amber-300 bg-amber-50 text-amber-500 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300'
                          : 'border-slate-200 bg-white/70 text-slate-400 hover:text-amber-500 dark:border-white/10 dark:bg-white/5'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${favIds.includes(item.id) ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
                <p className="mt-4 truncate text-xs text-slate-600 dark:text-slate-300">{item.info}</p>
                <div className="mt-4">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((step) => {
                      const reached = dealStage(item.status) >= step;
                      const inProgress = item.status === 'Pending_Review' && step === 2;
                      return (
                        <span
                          key={step}
                          className={`h-1.5 flex-1 rounded-full transition ${
                            reached
                              ? 'bg-gradient-to-r from-indigo-500 to-cyan-400'
                              : inProgress
                                ? 'animate-pulse bg-amber-400/80'
                                : 'bg-slate-200 dark:bg-white/10'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500">
                    <span>{isFarsi ? 'ثبت درخواست' : 'Sent'}</span>
                    <span
                      className={
                        item.status === 'Reviewed' || item.status === 'Closed'
                          ? 'text-emerald-600 dark:text-emerald-300'
                          : ''
                      }
                    >
                      {isFarsi ? 'بررسی قیمت' : 'Priced'}
                    </span>
                    <span className={item.status === 'Closed' ? 'text-emerald-600 dark:text-emerald-300' : ''}>
                      {isFarsi ? 'انجام' : 'Done'}
                    </span>
                  </div>
                </div>
                <p className="mt-3 bg-gradient-to-r from-indigo-700 to-violet-700 bg-clip-text text-lg font-black text-transparent dark:from-indigo-300 dark:to-violet-300">
                  {item.value != null
                    ? formatCurrency(item.value)
                    : isFarsi
                      ? 'قیمت بعد از بررسی'
                      : 'Price after we look'}
                </p>
                <p className="mt-1 truncate font-mono text-[11px] text-slate-400">{item.id}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openValuation(setCurrentTab, item.category || undefined)}
                    className="retro-btn inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-slate-950 px-4 text-xs font-bold text-white transition hover:bg-indigo-700 sm:flex-none dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-200"
                  >
                    {isFarsi ? 'یک اکانت شبیه این' : 'Price one like this'}
                  </button>
                  <button
                    type="button"
                    onClick={() => go('escrow')}
                    className="retro-btn inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl border-slate-300 px-4 text-xs font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 sm:flex-none dark:border-white/15 dark:text-slate-200 dark:hover:border-indigo-400/40 dark:hover:bg-white/5"
                  >
                    {isFarsi ? 'واسطه می‌خواهم' : 'I want a middleman'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* RECENT DONE */}
      {recentDeals.length > 0 && (
        <section id="recent" className="reveal scroll-mt-28">
          <SectionKicker>{isFarsi ? 'اخیر' : 'Recent'}</SectionKicker>
          <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
            {isFarsi ? 'آخرین درخواست‌های تکمیل‌شده' : 'Latest completed requests'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            {isFarsi
              ? 'فقط اطلاعات غیرحساس نمایش داده می‌شود؛ نام و مشخصات کاربران دیده نمی‌شود.'
              : 'Only non-sensitive details are shown. No user names or private details.'}
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {recentDeals.map((d) => (
              <div key={d.id} className="glass-liquid flex items-center gap-3 rounded-2xl p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white">
                  <Clock className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-slate-950 dark:text-white">{d.game}</p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {d.category ? categoryLabel(d.category, isFarsi) : isFarsi ? 'بدون دسته' : 'Uncategorized'} ·{' '}
                    {d.time}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-500/20">
                  {statusLabel(d.status, isFarsi)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PROCESS */}
      <section id="process" className="reveal scroll-mt-28">
        <SectionKicker>{isFarsi ? 'مسیر معامله' : 'The path'}</SectionKicker>
        <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
          {isFarsi ? 'معامله چطور پیش می‌رود' : 'How a deal actually goes'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          {isFarsi
            ? 'از قیمت تا هماهنگی، همین چهار قدم است.'
            : 'From the price to the handover, it’s these four steps.'}
        </p>
        <ol className="relative mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-10 hidden h-px bg-gradient-to-r from-indigo-200 via-violet-300 to-fuchsia-200 dark:from-indigo-500/20 dark:via-violet-500/30 dark:to-fuchsia-500/20 lg:block"
          />
          {steps.map((step) => (
            <li
              key={step.n}
              className="retro-card neu-card group relative rounded-3xl border border-slate-200/80 p-5 text-start transition duration-300 hover:-translate-y-1 hover:border-indigo-300 dark:border-white/10 dark:hover:border-indigo-400/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-black text-white shadow-lg shadow-indigo-500/30">
                {step.n}
              </span>
              <h3 className="mt-4 text-base font-black text-slate-950 dark:text-white">{step.t}</h3>
              <p className="mt-2 text-xs leading-7 text-slate-600 dark:text-slate-300">{step.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* TRUST */}
      <section id="trust" className="reveal scroll-mt-28">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#050b1a] via-indigo-950 to-cyan-950 px-5 py-8 text-white shadow-2xl shadow-indigo-950/30 sm:rounded-[2rem] sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-fuchsia-600/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 retro-scanlines-light opacity-60" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-6 top-6 h-32 w-32 retro-dots opacity-20"
          />
          <div aria-hidden="true" className="water-blob -right-12 top-8 h-52 w-52 opacity-35" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-black tracking-wider text-indigo-300">
              <span className="h-2 w-2 rounded-[2px] bg-indigo-400 shadow-[2px_2px_0_0_#f472b6]" />
              <span className="opacity-50">[</span>
              {isFarsi ? 'شفافیت' : 'Honesty'}
              <span className="opacity-50">]</span>
            </span>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">
              {isFarsi ? 'چه کاری از ما برمی‌آید' : 'What we actually do'}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-8 text-slate-300">
              {isFarsi
                ? 'پول و اکانت پیش ما نمی‌ماند و ضمانت‌نامه هم صادر نمی‌کنیم. درخواست را ثبت می‌کنیم، قیمت را حساب یا بررسی می‌کنیم، و یک نفر خریدار و فروشنده را به هم وصل می‌کند.'
                : 'We don’t hold the money or the account, and we don’t hand out a guarantee. We take the request, work out or check the price, and one of us connects the buyer and the seller.'}
            </p>
            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(isFarsi
                ? [
                    [
                      'درخواست گم نمی‌شود',
                      'هر قیمت و هر درخواست واسطه ذخیره می‌شود و حرف‌ها روی همان درخواست می‌ماند.',
                    ],
                    ['قیمت الکی نیست', 'عدد از فرمول بازی می‌آید، یا از دیدن اسکرین‌شات. نه از یک جمله تبلیغاتی.'],
                    ['همان‌جا که خودتان گفتید', 'فقط در تلگرام یا روبیکایی که در فرم نوشتید ادامه می‌دهیم.'],
                    [
                      'پیگیری و ثبت شکایت',
                      'اگر سؤالی بود یا شکایتی داشتید، از بخش پشتیبانی پیام بفرستید تا بررسی شود.',
                    ],
                  ]
                : [
                    [
                      'The request stays put',
                      'Every price and every middleman request is saved, and the chat stays on that request.',
                    ],
                    [
                      'The number has a reason',
                      'It comes from the game’s formula, or from someone looking at the screenshots. Not from a slogan.',
                    ],
                    [
                      'Where you asked us to talk',
                      'We only continue on the Telegram or Rubika id you wrote in the form.',
                    ],
                    [
                      'Follow-up and complaints',
                      'If you have a question or a complaint, send a message from the support section so we can check it.',
                    ],
                  ]
              ).map(([title, body]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-white/10 bg-white/10 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md transition hover:border-indigo-400/30 hover:bg-white/15 sm:p-5"
                >
                  <h3 className="text-sm font-black text-white">{title}</h3>
                  <p className="mt-2 text-xs leading-7 text-slate-300">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ADVANTAGES */}
      <section id="advantages" className="reveal scroll-mt-28">
        <SectionKicker>{isFarsi ? 'امکانات' : 'Features'}</SectionKicker>
        <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
          {isFarsi ? 'از اینجا چه کارهایی می‌شود کرد' : 'What you can do here'}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {(isFarsi
            ? [
                [
                  'لیست بازی‌ها',
                  'بازی را با دسته و پلتفرمش انتخاب می‌کنید و مشخصات اکانت را می‌نویسید.',
                  () => openValuation(setCurrentTab),
                ],
                [
                  'قیمت به تومان',
                  'عدد دلاری را با نرخ تومانی که روی سایت است نشان می‌دهیم.',
                  () => openValuation(setCurrentTab),
                ],
                [
                  'ای‌فوتبال را خودمان می‌بینیم',
                  'اسکرین‌شات را برای ما بفرستید تا قیمت را دستی دربیاوریم.',
                  () => openValuation(setCurrentTab),
                ],
                [
                  'دو راه برای حرف زدن',
                  'تلگرام یا روبیکا. هر کدام راحت‌تر است همان را بنویسید. ربات هر دو @iranacant_bot است و پشتیبانی هر دو @iranacant.',
                  () => go('escrow'),
                ],
                ['وقت هماهنگی', 'اگر می‌خواهید زمان مشخصی حرف بزنیم، از بخش نوبت یک وقت بگذارید.', () => go('chatbot')],
                ['سؤال دارید؟', 'از پشتیبانی بپرسید، یا ببینید سایت الان درست کار می‌کند یا نه.', () => go('support')],
              ]
            : [
                [
                  'The game list',
                  'Pick a game by category and platform, then write down the account details.',
                  () => openValuation(setCurrentTab),
                ],
                [
                  'The price in toman',
                  'We show the dollar figure with the toman rate that’s on the site.',
                  () => openValuation(setCurrentTab),
                ],
                [
                  'We look at eFootball ourselves',
                  'Send the screenshots and we’ll price it by hand.',
                  () => openValuation(setCurrentTab),
                ],
                [
                  'Two ways to talk',
                  'Telegram or Rubika. Write whichever is easier. The bot on both is @iranacant_bot, and support on both is @iranacant.',
                  () => go('escrow'),
                ],
                ['A time to talk', 'If you want a set time, book one in the scheduling section.', () => go('chatbot')],
                ['Got a question?', 'Ask support, or check whether the site is up.', () => go('support')],
              ]
          ).map(([title, body, action], index) => {
            const Icon = ADVANTAGE_ICONS[index] ?? Sparkles;
            return (
              <button
                key={title as string}
                type="button"
                onClick={action as () => void}
                className="retro-card neu-card group flex items-start gap-3.5 rounded-3xl border border-slate-200/80 p-4 text-start transition duration-300 hover:-translate-y-1 hover:border-indigo-300 sm:gap-4 sm:p-5 dark:border-white/10 dark:hover:border-indigo-400/40"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 transition group-hover:bg-gradient-to-br group-hover:from-indigo-600 group-hover:to-violet-600 group-hover:text-white dark:bg-indigo-500/10 dark:text-indigo-300">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <h3 className="text-sm font-black text-slate-950 dark:text-white">{title as string}</h3>
                  <p className="mt-1.5 text-xs leading-7 text-slate-600 dark:text-slate-300">{body as string}</p>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* GUIDE */}
      <section id="guide" className="reveal scroll-mt-28">
        <SectionKicker>{isFarsi ? 'راهنما' : 'Guide'}</SectionKicker>
        <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
          {isFarsi ? 'راهنمای کاربران' : 'User guide'}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
          {isFarsi ? 'از ثبت‌نام تا انجام معامله، سه قدم ساده.' : 'Three simple steps from sign-up to the deal.'}
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {guideSteps.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="neu-card retro-card flex flex-col rounded-3xl border border-slate-200/80 p-5 transition duration-300 hover:-translate-y-1 dark:border-white/10"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-black text-slate-950 dark:text-white">{s.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-7 text-slate-600 dark:text-slate-300">{s.desc}</p>
                <button
                  type="button"
                  onClick={s.action}
                  className="retro-btn mt-5 inline-flex min-h-11 items-center justify-center rounded-xl border-indigo-200 bg-white px-4 text-xs font-black text-indigo-700 transition hover:bg-indigo-50 dark:border-white/15 dark:bg-white/5 dark:text-indigo-200"
                >
                  {s.cta}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="reveal scroll-mt-28">
        <SectionKicker>{isFarsi ? 'پرسش و پاسخ' : 'Q & A'}</SectionKicker>
        <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
          {isFarsi ? 'سؤال‌هایی که زیاد می‌پرسند' : 'Questions people ask'}
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {faqCats.map((c) => {
            const Icon = c.icon;
            const active = faqCat === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setFaqCat(c.id);
                  setOpenFaq(null);
                }}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition ${
                  active
                    ? 'border-transparent bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                    : 'border-slate-200 bg-white/80 text-slate-600 hover:border-indigo-200 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {c.label}
              </button>
            );
          })}
        </div>
        <div className="mt-4 space-y-3">
          {visibleFaqs.map((item, index) => {
            const open = openFaq === index;
            return (
              <div
                key={item.q}
                className={`glass-liquid overflow-hidden rounded-2xl transition duration-300 ${
                  open
                    ? 'border-indigo-300 shadow-lg shadow-indigo-500/10 dark:border-indigo-400/30'
                    : 'hover:border-indigo-200 dark:hover:border-indigo-400/30'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : index)}
                  className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-4 text-start sm:px-5"
                >
                  <span className="text-sm font-black text-slate-900 dark:text-white">{item.q}</span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${open ? 'rotate-180 bg-gradient-to-br from-indigo-600 to-violet-600 text-white' : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300'}`}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ease-out ${
                    open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="px-4 pb-5 text-[13px] leading-7 text-slate-600 sm:px-5 sm:text-sm sm:leading-8 dark:text-slate-300">
                    {item.a}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="reveal">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-700 px-5 py-8 text-white shadow-2xl shadow-indigo-700/30 sm:rounded-[2rem] sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-10 h-56 w-56 rounded-full bg-white/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-fuchsia-400/25 blur-3xl"
          />
          <div aria-hidden="true" className="water-blob -bottom-14 -left-10 h-52 w-52 opacity-45" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 retro-scanlines-light opacity-50" />
          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-black sm:text-3xl">
                {isFarsi ? 'اکانت دارید، یا می‌خواهید بخرید؟' : 'Selling an account, or buying one?'}
              </h2>
              <p className="mt-2 text-sm text-indigo-100">
                {isFarsi
                  ? 'از قیمت شروع کنید، یا مستقیم بگویید واسطه می‌خواهید.'
                  : 'Start with a price, or say you want a middleman.'}
              </p>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => openValuation(setCurrentTab)}
                className="retro-btn inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-white px-6 text-sm font-black text-indigo-800 shadow-lg shadow-indigo-950/20 transition hover:-translate-y-0.5 hover:bg-indigo-50 sm:w-auto"
              >
                {isFarsi ? 'دیدن بازی‌ها' : 'See the games'}
              </button>
              {userEmail ? (
                <button
                  type="button"
                  onClick={() => go('profile')}
                  className="retro-btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-white/40 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
                >
                  <UserRound className="h-4 w-4" />
                  {isFarsi ? 'درخواست‌های من' : 'My requests'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="retro-btn inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-white/40 bg-white/10 px-6 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
                >
                  <UserRound className="h-4 w-4" />
                  {isFarsi ? 'ورود و پیگیری' : 'Log in and follow up'}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
