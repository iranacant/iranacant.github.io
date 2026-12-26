import { Calculator, Handshake, ShieldCheck } from 'lucide-react';

interface MaterialHeroSceneProps {
  isFarsi: boolean;
}

const PARTICLES = [
  { left: '14%', top: '24%', size: 6, color: '#c084fc', delay: '0s' },
  { left: '84%', top: '16%', size: 5, color: '#22d3ee', delay: '-1.4s' },
  { left: '78%', top: '64%', size: 7, color: '#e879f9', delay: '-2.8s' },
  { left: '10%', top: '70%', size: 5, color: '#38bdf8', delay: '-4.2s' },
  { left: '50%', top: '6%', size: 4, color: '#fde68a', delay: '-3.4s' },
  { left: '30%', top: '92%', size: 5, color: '#a78bfa', delay: '-5.1s' },
];

/**
 * Isometric glass-and-neon gaming hub used in the hero of every design style.
 * The three transparent layers share one canvas (1388 x 704) and are stacked exactly,
 * so the emblem, hub and floating game icons line up on every screen size.
 */
export default function MaterialHeroScene({ isFarsi }: MaterialHeroSceneProps) {
  const base = import.meta.env.BASE_URL;

  return (
    <div
      className="mat-scene"
      role="img"
      aria-label={
        isFarsi
          ? 'مرکز بازی ایران اکانت: قیمت‌گذاری، واسطه‌گری و امنیت اکانت'
          : 'Iran Account gaming hub: pricing, middleman, and account security'
      }
    >
      <div aria-hidden="true" className="mat-scene-glow" />
      <div aria-hidden="true" className="mat-ring mat-ring--one" />
      <div aria-hidden="true" className="mat-ring mat-ring--two" />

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

      <div aria-hidden="true" className="mat-scene-canvas">
        <div className="mat-scene-par mat-scene-par--hub" data-depth={0.18} data-speed={-12}>
          <img
            src={`${base}hero/material/scene-hub.webp`}
            alt=""
            draggable={false}
            decoding="async"
            fetchPriority="high"
            className="mat-scene-layer mat-float-slow"
          />
        </div>
        <div className="mat-scene-par mat-scene-par--emblem" data-depth={0.5} data-speed={-24}>
          <img
            src={`${base}hero/material/scene-emblem.webp`}
            alt=""
            draggable={false}
            decoding="async"
            fetchPriority="high"
            className="mat-scene-emblem-img mat-float-slower"
          />
        </div>
        <div className="mat-scene-par mat-scene-par--icons" data-depth={0.85} data-speed={-36}>
          <img
            src={`${base}hero/material/scene-icons.webp`}
            alt=""
            draggable={false}
            decoding="async"
            className="mat-scene-layer mat-float"
          />
        </div>
      </div>

      <span data-depth={0.7} data-speed={-18} className="mat-chip top-[3%] end-0 hidden sm:inline-flex">
        <Calculator className="h-3.5 w-3.5 text-fuchsia-300" />
        {isFarsi ? 'قیمت با فرمول بازی' : 'Game formula price'}
      </span>
      <span data-depth={1} data-speed={-28} className="mat-chip bottom-[19%] start-0 hidden sm:inline-flex">
        <Handshake className="h-3.5 w-3.5 text-cyan-300" />
        {isFarsi ? 'واسطه مطمئن معامله' : 'Trusted middleman'}
      </span>
      <span data-depth={0.9} data-speed={-22} className="mat-chip bottom-[2%] end-[6%] hidden sm:inline-flex">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
        {isFarsi ? 'امنیت اکانت' : 'Account security'}
      </span>
    </div>
  );
}
