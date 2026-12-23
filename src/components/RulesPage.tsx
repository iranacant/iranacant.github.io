import { Calculator, FileText, Lock, MessagesSquare, ShieldCheck, UserRound } from 'lucide-react';

interface RulesPageProps {
  isFarsi: boolean;
  onNavigate: (tab: string) => void;
}

export default function RulesPage({ isFarsi, onNavigate }: RulesPageProps) {
  const rules = isFarsi
    ? [
        {
          title: 'قیمت‌گذاری اکانت',
          text: 'قیمت با فرمول همان بازی و نرخ دلار همان لحظه حساب می‌شود، یا با بررسی اسکرین‌شات. سایت فقط قیمت را نشان می‌دهد و ضمانت‌نامه نمی‌دهد.',
          icon: Calculator,
        },
        {
          title: 'واسطه‌گری معامله',
          text: 'پول و اکانت پیش ما نمی‌ماند. درخواست واسطه را ثبت می‌کنیم و در تلگرام یا روبیکا خریدار و فروشنده را به هم وصل می‌کنیم.',
          icon: ShieldCheck,
        },
        {
          title: 'اطلاعات و اسکرین‌شات',
          text: 'هر درخواست ذخیره می‌شود و پیگیری روی همان درخواست می‌ماند. مدرک و اسکرین‌شات جعلی قبول نیست و درخواست رد می‌شود.',
          icon: FileText,
        },
        {
          title: 'حریم خصوصی',
          text: 'درخواست‌های نمایش‌داده‌شده در بخش اخیر بدون نام و مشخصات شخصی هستند. اطلاعات تماس فقط برای هماهنگی همان معامله استفاده می‌شود.',
          icon: Lock,
        },
        {
          title: 'رفتار کاربران',
          text: 'احترام در گفت‌وگو لازم است. ارسال بدافزار، لینک مشکوک یا توهین باعث بسته شدن درخواست می‌شود.',
          icon: UserRound,
        },
        {
          title: 'راه‌های ارتباط',
          text: 'پشتیبانی در تلگرام و روبیکا @iranacant است و ربات هر دو @iranacant_bot. از بخش پشتیبانی سایت هم می‌توانید پیام بفرستید.',
          icon: MessagesSquare,
        },
      ]
    : [
        {
          title: 'Account pricing',
          text: 'The price is worked out with that game’s formula and the dollar rate at that moment, or by checking screenshots. The site only shows the price and gives no guarantee.',
          icon: Calculator,
        },
        {
          title: 'Middleman deals',
          text: 'We never hold the money or the account. We take the middleman request and connect buyer and seller on Telegram or Rubika.',
          icon: ShieldCheck,
        },
        {
          title: 'Details and screenshots',
          text: 'Every request is saved and the follow-up stays on that request. Fake proof or screenshots are not accepted and the request is rejected.',
          icon: FileText,
        },
        {
          title: 'Privacy',
          text: 'Requests shown in the recent section have no names or private details. Contact details are used only to coordinate that same deal.',
          icon: Lock,
        },
        {
          title: 'User conduct',
          text: 'Respect in chat is required. Malware, suspicious links, or insults close the request.',
          icon: UserRound,
        },
        {
          title: 'How to reach us',
          text: 'Support on Telegram and Rubika is @iranacant and the bot on both is @iranacant_bot. You can also send a message from the support section.',
          icon: MessagesSquare,
        },
      ];

  return (
    <div dir={isFarsi ? 'rtl' : 'ltr'} className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-indigo-100/80 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 px-5 py-8 sm:rounded-[2rem] sm:px-10 sm:py-10 dark:border-white/10 dark:from-indigo-950/40 dark:via-slate-900 dark:to-cyan-950/30">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 retro-scanlines opacity-40" />
        <div aria-hidden="true" className="water-blob -left-10 top-6 h-40 w-40 opacity-50" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] font-black tracking-wider text-indigo-700 dark:text-indigo-300">
            <span className="h-2 w-2 rounded-[2px] bg-indigo-600 shadow-[2px_2px_0_0_#f472b6] dark:bg-indigo-400" />
            <span className="opacity-50">[</span>
            {isFarsi ? 'قوانین' : 'Rules'}
            <span className="opacity-50">]</span>
          </span>
          <h1 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl dark:text-white">
            {isFarsi ? 'قوانین معاملات و واسطه‌گری' : 'Trading and middleman rules'}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-8 text-slate-600 dark:text-slate-300">
            {isFarsi
              ? 'این قوانین ساده و کوتاه است تا بدانید قیمت چطور درمی‌آید، واسطه‌گری چطور کار می‌کند و چه چیزهایی پذیرفته نیست.'
              : 'These rules are short and clear so you know how pricing works, how the middleman works, and what is not accepted.'}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rules.map((rule) => {
          const Icon = rule.icon;
          return (
            <article key={rule.title} className="retro-card neu-card rounded-3xl border border-slate-200/80 p-5 transition duration-300 hover:-translate-y-1 dark:border-white/10">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-base font-black text-slate-950 dark:text-white">{rule.title}</h2>
              <p className="mt-2 text-xs leading-7 text-slate-600 dark:text-slate-300">{rule.text}</p>
            </article>
          );
        })}
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white/70 px-5 py-6 backdrop-blur sm:flex-row sm:items-center dark:border-white/10 dark:bg-slate-900/60">
        <div>
          <h2 className="text-base font-black text-slate-950 dark:text-white">
            {isFarsi ? 'سؤالی دربارهٔ قوانین دارید؟' : 'Questions about the rules?'}
          </h2>
          <p className="mt-1 text-xs leading-7 text-slate-500 dark:text-slate-400">
            {isFarsi ? 'از پشتیبانی بپرسید یا مستقیم درخواست‌تان را ثبت کنید.' : 'Ask support or send your request right away.'}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
          <button type="button" onClick={() => onNavigate('valuation')} className="retro-btn inline-flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 text-xs font-black text-white transition hover:bg-indigo-700">
            {isFarsi ? 'ثبت درخواست قیمت' : 'Get a price'}
          </button>
          <button type="button" onClick={() => onNavigate('support')} className="retro-btn inline-flex min-h-11 items-center justify-center rounded-xl border-indigo-200 bg-white px-4 text-xs font-black text-indigo-700 transition hover:bg-indigo-50 dark:border-white/15 dark:bg-white/5 dark:text-indigo-200">
            {isFarsi ? 'پشتیبانی' : 'Support'}
          </button>
        </div>
      </section>
    </div>
  );
}
