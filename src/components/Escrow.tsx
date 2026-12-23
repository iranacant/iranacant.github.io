import React, { useState } from 'react';
import { ShieldCheck, MessageSquare, Send, Phone, User, CheckCircle, Info, Landmark } from 'lucide-react';
import { motion } from 'motion/react';

interface EscrowProps {
  isFarsi: boolean;
  onAddEscrowTicket: (payload: {
    phoneNumber: string;
    platform: 'Telegram' | 'Rubika';
    platformId: string;
    dealDetails: string;
    dealAmount: string;
  }) => void;
}

export default function Escrow({ isFarsi, onAddEscrowTicket }: EscrowProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [platform, setPlatform] = useState<'Telegram' | 'Rubika'>('Telegram');
  const [platformId, setPlatformId] = useState('');
  const [dealDetails, setDealDetails] = useState('');
  const [dealAmount, setDealAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim() || !platformId.trim() || !dealDetails.trim()) {
      setError(
        isFarsi
          ? 'لطفاً تمامی فیلدهای الزامی (شماره تماس، آیدی پلتفرم و جزئیات معامله) را تکمیل فرمایید.'
          : 'Please complete all required fields (phone, platform ID, and deal details).',
      );
      return;
    }
    setError('');
    onAddEscrowTicket({
      phoneNumber,
      platform,
      platformId,
      dealDetails,
      dealAmount,
    });
    setSubmitted(true);
    // Reset form
    setPhoneNumber('');
    setPlatformId('');
    setDealDetails('');
    setDealAmount('');
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div
      className={`mx-auto max-w-4xl rounded-3xl glass-panel p-6 md:p-8 shadow-2xl transition duration-300 relative overflow-hidden ${isFarsi ? 'rtl text-right' : 'ltr text-left'}`}
    >
      {/* 3D background visual glow */}
      <div className="absolute top-20 left-10 h-64 w-64 rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />

      {/* Header section */}
      <div className="text-center mb-8 relative">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-400 mb-3 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
          <ShieldCheck className="h-6 w-6 text-purple-400 animate-pulse" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">
          {isFarsi ? 'وسط معامله می‌ایستیم' : 'We’ll stand in the middle'}
        </h2>
        <p className="mt-2 text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
          {isFarsi
            ? 'اگر خریدار و فروشنده به هم اعتماد ندارید، ما هماهنگ می‌کنیم. پول و اکانت پیش ما نمی‌ماند؛ در تلگرام یا روبیکا دو طرف را به هم وصل می‌کنیم.'
            : 'If the buyer and seller don’t trust each other, we’ll coordinate. We don’t hold the money or the account. We connect both sides on Telegram or Rubika.'}
        </p>
      </div>

      {/* Admin handles container */}
      <div className="grid grid-cols-1 gap-4 mb-8 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/5 bg-white/3 p-4 text-center transition hover:-translate-y-1 hover:border-sky-500/30 hover:shadow-lg">
          <span className="mb-2 block text-2xs font-extrabold text-sky-400">{isFarsi ? 'تلگرام' : 'Telegram'}</span>
          <p className="text-xs font-black text-white">
            <span className="font-normal text-slate-400">{isFarsi ? 'ربات: ' : 'Bot: '}</span>
            <span className="font-mono">@iranacant_bot</span>
          </p>
          <p className="mt-1 text-xs font-black text-white">
            <span className="font-normal text-slate-400">{isFarsi ? 'پشتیبانی: ' : 'Support: '}</span>
            <span className="font-mono">@iranacant</span>
          </p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/3 p-4 text-center transition hover:-translate-y-1 hover:border-purple-500/30 hover:shadow-lg">
          <span className="mb-2 block text-2xs font-extrabold text-purple-400">{isFarsi ? 'روبیکا' : 'Rubika'}</span>
          <p className="text-xs font-black text-white">
            <span className="font-normal text-slate-400">{isFarsi ? 'ربات: ' : 'Bot: '}</span>
            <span className="font-mono">@iranacant_bot</span>
          </p>
          <p className="mt-1 text-xs font-black text-white">
            <span className="font-normal text-slate-400">{isFarsi ? 'پشتیبانی: ' : 'Support: '}</span>
            <span className="font-mono">@iranacant</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <div className="md:col-span-7 glass-card p-5 md:p-6 rounded-2xl relative overflow-hidden">
          <h3 className="text-sm font-black text-white border-b border-white/5 pb-3 mb-5 flex items-center gap-2">
            <Landmark className="h-4.5 w-4.5 text-purple-400" />
            {isFarsi ? 'بگویید معامله چیست' : 'Tell us about the deal'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="p-3 bg-red-500/10 text-red-400 rounded-xl text-3xs font-semibold">{error}</p>}

            {/* Platform selection */}
            <div>
              <label className="text-2xs font-bold text-slate-400 mb-1.5 block">
                {isFarsi ? 'پلتفرم هماهنگی:' : 'Coordination Platform:'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Telegram', 'Rubika'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                      platform === p
                        ? 'bg-gradient-to-r from-purple-600 to-indigo-600 border-purple-500 text-white shadow-lg shadow-indigo-500/15'
                        : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                    style={{ minHeight: '44px' }}
                  >
                    {p === 'Telegram' ? (isFarsi ? 'تلگرام' : 'Telegram') : isFarsi ? 'روبیکا' : 'Rubika'}
                  </button>
                ))}
              </div>
            </div>

            {/* Platform ID / Username */}
            <div>
              <label className="text-2xs font-bold text-slate-400 mb-1.5 block">
                {isFarsi ? `آیدی شما در ${platform === 'Telegram' ? 'تلگرام' : 'روبیکا'}:` : `Your ${platform} ID:`}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-3 text-slate-500 font-mono text-xs">@</span>
                <input
                  type="text"
                  required
                  placeholder={isFarsi ? 'مثال: my_username' : 'e.g. username'}
                  value={platformId}
                  onChange={(e) => setPlatformId(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-white/10 pl-8 pr-3.5 py-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  style={{ minHeight: '44px' }}
                />
              </div>
            </div>

            {/* Contact Phone Number */}
            <div>
              <label className="text-2xs font-bold text-slate-400 mb-1.5 block">
                {isFarsi ? 'شماره تماس مستقیم شما:' : 'Direct Contact Phone:'}
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="tel"
                  required
                  placeholder={isFarsi ? 'مثال: 09123456789' : 'e.g. 09123456789'}
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-white/10 pl-9 pr-3.5 py-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  style={{ minHeight: '44px' }}
                />
              </div>
            </div>

            {/* Deal amount (optional) */}
            <div>
              <label className="text-2xs font-bold text-slate-400 mb-1.5 block">
                {isFarsi ? 'مبلغ یا ارزش معامله (اختیاری):' : 'Deal Value (Optional):'}
              </label>
              <input
                type="text"
                placeholder={isFarsi ? 'مثال: ۵ میلیون تومان' : 'e.g. $100'}
                value={dealAmount}
                onChange={(e) => setDealAmount(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-white/10 px-3.5 py-3 text-xs text-white focus:outline-none focus:border-purple-500"
                style={{ minHeight: '44px' }}
              />
            </div>

            {/* Deal details */}
            <div>
              <label className="text-2xs font-bold text-slate-400 mb-1.5 block">
                {isFarsi ? 'جزئیات معامله (نام بازی، شرایط معامله):' : 'Deal Details (Game, conditions):'}
              </label>
              <textarea
                rows={3}
                required
                placeholder={
                  isFarsi
                    ? 'مثال: معامله اکانت کلش لول ۲۵۰ با انتقال جیمیل...'
                    : 'e.g. Clash of Clans level 250 trade via Google account handover...'
                }
                value={dealDetails}
                onChange={(e) => setDealDetails(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-white/10 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black py-3.5 rounded-xl text-xs transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/15"
              style={{ minHeight: '48px' }}
            >
              <Send className="h-4 w-4" />
              <span>{isFarsi ? 'درخواست را بفرست' : 'Send the request'}</span>
            </button>
          </form>
        </div>

        {/* Info Column */}
        <div className="md:col-span-5 space-y-4">
          <div className="glass-card text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            <h4 className="text-xs font-black text-purple-400 mb-3 flex items-center gap-1.5">
              <Info className="h-4 w-4 text-purple-400" />
              <span>{isFarsi ? 'بعدش چه می‌شود' : 'What happens next'}</span>
            </h4>
            <ul className="space-y-3.5 text-3xs text-slate-300 text-right leading-relaxed list-none pr-0">
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0 mt-1.5" />
                <span>
                  {isFarsi
                    ? '۱. درخواست را همین‌جا می‌نویسید و یک شماره پیگیری می‌گیرید.'
                    : '1. You write the request here and get a tracking number.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0 mt-1.5" />
                <span>
                  {isFarsi
                    ? '۲. درخواست را می‌بینیم و در همان تلگرام یا روبیکا به شما پیام می‌دهیم.'
                    : '2. We see it and message you on Telegram or Rubika.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0 mt-1.5" />
                <span>
                  {isFarsi
                    ? '۳. جزئیات اکانت و قیمت را با هر دو طرف چک می‌کنیم.'
                    : '3. We check the account details and the price with both sides.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0 mt-1.5" />
                <span>
                  {isFarsi
                    ? '۴. پول و اکانت مستقیم بین خریدار و فروشنده جابه‌جا می‌شود و پیش ما نمی‌ماند.'
                    : '4. The money and the account move between buyer and seller. We don’t hold either.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0 mt-1.5" />
                <span>
                  {isFarsi
                    ? '۵. تا وقتی هر دو طرف بگویند تمام شده، در همان چت می‌مانیم.'
                    : '5. We stay in that chat until both sides say it’s done.'}
                </span>
              </li>
            </ul>
          </div>

          {submitted && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl flex gap-3"
            >
              <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-xs font-bold text-emerald-400">
                  {isFarsi ? 'درخواست شما با موفقیت ثبت شد!' : 'Request Sent!'}
                </h5>
                <p className="mt-1 text-4xs text-slate-300 leading-relaxed">
                  {isFarsi
                    ? 'درخواستتان ثبت شد. در تلگرام و روبیکا از ربات @iranacant_bot و پشتیبانی @iranacant به شما پیام می‌دهیم.'
                    : 'It’s in. On Telegram and Rubika we’ll message you from the bot @iranacant_bot and support @iranacant.'}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
