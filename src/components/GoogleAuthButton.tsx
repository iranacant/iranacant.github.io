import { useEffect, useRef, useState } from 'react';

interface GoogleAuthButtonProps {
  isFarsi: boolean;
  onSuccess: (user: { email: string; role: string; username?: string }) => void;
  onError: (message: string) => void;
}

export default function GoogleAuthButton({ isFarsi, onSuccess, onError }: GoogleAuthButtonProps) {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'link'>('loading');
  const [linkPassword, setLinkPassword] = useState('');
  const pending = useRef<{ credential: string; nonce: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const mount = async () => {
      const configRes = await fetch('/api/auth/google/config');
      const config = await configRes.json();
      if (cancelled) return;
      if (!config.enabled || !config.clientId) {
        setStatus('missing');
        return;
      }
      await loadGoogleScript();
      if (cancelled || !host.current || !window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: config.clientId,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) {
            onError(isFarsi ? 'ورود گوگل لغو شد.' : 'Google sign-in was cancelled.');
            return;
          }
          const fresh = await fetch('/api/auth/google/config').then((r) => r.json());
          const result = await fetch('/api/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ credential: response.credential, nonce: fresh.nonce }),
          });
          const data = await result.json();
          if (result.status === 409 && data.needsLink) {
            pending.current = { credential: response.credential, nonce: fresh.nonce };
            setStatus('link');
            onError(data.error);
            return;
          }
          if (!result.ok) {
            onError(data.error || (isFarsi ? 'ورود گوگل ناموفق بود.' : 'Google sign-in failed.'));
            return;
          }
          onSuccess(data);
        },
      });
      window.google.accounts.id.renderButton(host.current, {
        theme: 'filled_black',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        width: 320,
      });
      setStatus('ready');
    };
    mount().catch(() => {
      if (!cancelled) onError(isFarsi ? 'بارگذاری ورود گوگل ناموفق بود.' : 'Google sign-in could not load.');
    });
    return () => {
      cancelled = true;
    };
  }, [isFarsi]);

  const linkAccount = async () => {
    if (!pending.current) return;
    const fresh = await fetch('/api/auth/google/config').then((r) => r.json());
    const result = await fetch('/api/auth/google/link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        credential: pending.current.credential,
        nonce: fresh.nonce,
        password: linkPassword,
      }),
    });
    const data = await result.json();
    if (!result.ok) {
      onError(data.error || (isFarsi ? 'اتصال حساب ناموفق بود.' : 'Account linking failed.'));
      return;
    }
    onSuccess(data);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-[10px] text-slate-500">
        <span className="h-px flex-1 bg-white/10" />
        <span>{isFarsi ? 'یا' : 'or'}</span>
        <span className="h-px flex-1 bg-white/10" />
      </div>
      {status === 'missing' && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] leading-5 text-amber-200">
          {isFarsi
            ? 'ورود با گوگل آماده است، اما GOOGLE_CLIENT_ID هنوز در سرور تنظیم نشده. تا وقتی شناسه معتبر وارد نشود، این دکمه فعال نمی‌شود.'
            : 'Google sign-in is implemented, but GOOGLE_CLIENT_ID is not configured yet.'}
        </p>
      )}
      <div ref={host} className={status === 'ready' || status === 'link' ? 'flex justify-center' : 'hidden'} />
      {status === 'link' && (
        <div className="space-y-2">
          <input
            type="password"
            value={linkPassword}
            onChange={(e) => setLinkPassword(e.target.value)}
            placeholder={isFarsi ? 'رمز عبور حساب فعلی' : 'Current account password'}
            className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-3 text-xs"
          />
          <button
            type="button"
            onClick={linkAccount}
            className="w-full rounded-xl bg-white py-2.5 text-xs font-black text-slate-950"
          >
            {isFarsi ? 'اتصال گوگل به همین حساب' : 'Link Google to this account'}
          </button>
        </div>
      )}
    </div>
  );
}

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject();
    document.head.appendChild(script);
  });
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: { client_id: string; callback: (response: { credential?: string }) => void }) => void;
          renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}
