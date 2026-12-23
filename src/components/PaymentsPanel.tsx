import { useEffect, useState, type FormEvent } from 'react';
import { Copy, CreditCard, ExternalLink, Plus, X } from 'lucide-react';

const PAY_URL = 'https://blupay.me/pos/20b3dc52-abe9-4f73-9371-bd22d568f412';

function formatUsd(amount: number) {
  return `$${Number(amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

type Payment = {
  id: string;
  amount: number;
  description: string;
  payUrl: string;
  createdAt: string;
  status: string;
};

export default function PaymentsPanel({ userEmail, isFarsi }: { userEmail: string; isFarsi: boolean }) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [created, setCreated] = useState<Payment | null>(null);
  const [copied, setCopied] = useState(false);

  const load = async () => {
    const res = await fetch(`/api/users/${encodeURIComponent(userEmail)}/payments`);
    if (res.ok) setPayments(await res.json());
  };

  useEffect(() => {
    load();
  }, [userEmail]);

  const createPayment = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError(isFarsi ? 'مبلغ را درست وارد کنید.' : 'Enter a valid amount.');
      return;
    }
    if (!description.trim()) {
      setError(isFarsi ? 'توضیح پرداخت را بنویسید.' : 'Enter a description.');
      return;
    }
    const res = await fetch(`/api/users/${encodeURIComponent(userEmail)}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: value, description: description.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || (isFarsi ? 'ثبت پرداخت ناموفق بود.' : 'Could not create the payment.'));
      return;
    }
    setCreated(data.payment);
    setPayments((current) => [data.payment, ...current]);
    setAmount('');
    setDescription('');
  };

  return (
    <div className="rounded-3xl border border-slate-200/50 bg-white/70 p-5 dark:border-white/5 dark:bg-slate-950/20">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
            <CreditCard className="h-4 w-4 text-sky-400" />
            {isFarsi ? 'مدیریت پرداخت‌ها' : 'Payments'}
          </h2>
          <p className="mt-1 text-[11px] text-slate-500">
            {isFarsi ? 'پرداخت رمزارز از طریق BluPay' : 'Crypto payments via BluPay'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setCreated(null);
            setError('');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2 text-[11px] font-black text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          {isFarsi ? 'ایجاد پرداخت جدید' : 'New payment'}
        </button>
      </div>

      {payments.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-xs text-slate-500 dark:border-slate-700">
          {isFarsi ? 'هنوز پرداختی نساخته‌اید.' : 'No payments yet.'}
        </p>
      ) : (
        <div className="space-y-2">
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900 dark:text-white">{payment.description}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {formatUsd(payment.amount)} {isFarsi ? 'دلار' : 'USD'}
                  </p>
                </div>
                <a
                  href={payment.payUrl || PAY_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-[11px] font-bold text-sky-400"
                >
                  {isFarsi ? 'لینک پرداخت' : 'Pay link'}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/70 p-4">
          <form
            onSubmit={createPayment}
            className="w-full max-w-sm rounded-2xl border border-slate-700 bg-[#17212B] p-4 text-slate-100"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-black">{isFarsi ? 'ایجاد پرداخت جدید' : 'New payment'}</h3>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
            </div>
            {error && <p className="mb-2 rounded-lg bg-red-500/10 px-2 py-1.5 text-[11px] text-red-300">{error}</p>}
            {!created ? (
              <div className="space-y-2.5">
                <label className="block text-[11px] text-slate-400">
                  {isFarsi ? 'مبلغ (دلار)' : 'Amount (USD)'}
                  <input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    inputMode="decimal"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#10161C] px-3 py-2 text-xs outline-none"
                    placeholder="25"
                  />
                </label>
                <label className="block text-[11px] text-slate-400">
                  {isFarsi ? 'توضیحات' : 'Description'}
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="mt-1 w-full resize-none rounded-lg border border-slate-700 bg-[#10161C] px-3 py-2 text-xs outline-none"
                    placeholder={isFarsi ? 'مثلاً بیعانه اکانت کلش' : 'Payment note'}
                  />
                </label>
                <button type="submit" className="w-full rounded-lg bg-sky-600 py-2 text-xs font-black">
                  {isFarsi ? 'ساخت لینک پرداخت' : 'Create payment link'}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs leading-6 text-slate-300">
                  {isFarsi
                    ? 'پرداخت ثبت شد. مبلغ و توضیح را در صفحه بلوپی وارد کنید و از این لینک ادامه دهید.'
                    : 'Payment saved. Continue on BluPay with this link.'}
                </p>
                <p className="text-xs font-black">
                  {formatUsd(created.amount)} {isFarsi ? 'دلار' : 'USD'}
                </p>
                <p className="text-[11px] text-slate-400">{created.description}</p>
                <a
                  href={created.payUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-lg bg-sky-600 py-2 text-xs font-black text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {isFarsi ? 'رفتن به پرداخت رمزارز' : 'Open crypto payment'}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(created.payUrl);
                    setCopied(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-600 py-2 text-[11px]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? (isFarsi ? 'کپی شد' : 'Copied') : isFarsi ? 'کپی لینک' : 'Copy link'}
                </button>
                <p className="break-all text-[10px] text-sky-300" dir="ltr">
                  {created.payUrl}
                </p>
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
