import { BadgeCheck, Calculator, ShieldCheck } from 'lucide-react';

interface SiteHeroArtProps {
  isFarsi: boolean;
}

const PARTICLES = [
  { left: '8%', top: '20%', size: 6, color: '#e879f9', delay: '0s' },
  { left: '90%', top: '14%', size: 5, color: '#22d3ee', delay: '-1.6s' },
  { left: '86%', top: '70%', size: 6, color: '#fbbf24', delay: '-3s' },
  { left: '6%', top: '68%', size: 5, color: '#a78bfa', delay: '-4.4s' },
  { left: '46%', top: '4%', size: 4, color: '#fde68a', delay: '-5.2s' },
];

/**
 * Hero artwork for the Fantasy and Parallax styles.
 * It shows the Iran Account app itself (pricing, middleman, support screens)
 * floating inside glowing orbit rings, so the art is tied directly to the site.
 */
export default function SiteHeroArt({ isFarsi }: SiteHeroArtProps) {
  const base = import.meta.env.BASE_URL;

  return (
    <div
      className="site-hero-art"
      role="img"
      aria-label={
        isFarsi
          ? 'نمای اپلیکیشن ایران اکانت: قیمت‌گذاری اکانت بازی و واسطه‌گری معامله'
          : 'The Iran Account app: game account pricing and deal middleman'
      }
    >
      <div aria-hidden="true" className="site-hero-glow" />
      <div aria-hidden="true" className="site-hero-orbit site-hero-orbit--one" />
      <div aria-hidden="true" className="site-hero-orbit site-hero-orbit--two" />

      {PARTICLES.map((p, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="mat-particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            background: p.color,
            boxShadow: `0 0 ${p.size * 2.4}px ${p.size * 0.9}px ${p.color}`,
            animationDelay: p.delay,
          }}
        />
      ))}

      <div data-depth={0.35} data-speed={-16} className="site-hero-device">
        <img
          src={`${base}hero/device.png`}
          alt=""
          draggable={false}
          decoding="async"
          className="site-hero-img"
        />
      </div>

      <span data-depth={0.75} data-speed={-28} className="mat-chip top-[5%] end-0 hidden sm:inline-flex">
        <Calculator className="h-3.5 w-3.5 text-fuchsia-300" />
        {isFarsi ? 'قیمت با فرمول بازی' : 'Game formula price'}
      </span>
      <span data-depth={1} data-speed={-36} className="mat-chip bottom-[17%] start-0 hidden sm:inline-flex">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
        {isFarsi ? 'واسطه مطمئن معامله' : 'Trusted middleman'}
      </span>
      <span className="site-hero-tag inline-flex">
        <BadgeCheck className="h-3.5 w-3.5 text-amber-500" />
        {isFarsi ? 'اپ ایران اکانت' : 'The Iran Account app'}
      </span>
    </div>
  );
}
