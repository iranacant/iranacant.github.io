import React from 'react';
import { motion } from 'motion/react';

interface HeroPlatformProps {
  variant: 'cod' | 'efootball';
  className?: string;
}

/** Exact-size isometric placeholders matching the approved homepage screenshot */
export default function HeroPlatform({ variant, className = '' }: HeroPlatformProps) {
  const isCod = variant === 'cod';

  return (
    <motion.div
      className={`relative w-[min(100%,280px)] xl:w-[320px] aspect-[4/5] select-none pointer-events-none ${className}`}
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: isCod ? 0 : 0.8 }}
      aria-hidden="true"
    >
      {/* Ambient platform glow */}
      <div
        className={`absolute inset-x-6 bottom-8 h-24 blur-3xl rounded-full ${
          isCod ? 'bg-cyan-500/35' : 'bg-violet-500/40'
        }`}
      />

      {/* Isometric base */}
      <div className="absolute inset-x-4 bottom-6 top-[42%] perspective-[800px]">
        <div
          className={`absolute inset-0 rounded-2xl border backdrop-blur-md ${
            isCod
              ? 'bg-gradient-to-br from-cyan-500/20 via-blue-900/40 to-slate-950/80 border-cyan-400/30 shadow-[0_0_40px_rgba(34,211,238,0.25)]'
              : 'bg-gradient-to-br from-violet-500/25 via-indigo-900/45 to-slate-950/80 border-violet-400/30 shadow-[0_0_40px_rgba(139,92,246,0.3)]'
          }`}
          style={{ transform: 'rotateX(52deg) rotateZ(-8deg)' }}
        />
        <div
          className={`absolute left-1/2 -translate-x-1/2 bottom-3 w-[78%] h-10 rounded-xl border flex items-center justify-center ${
            isCod
              ? 'bg-slate-950/80 border-cyan-400/40 text-cyan-300'
              : 'bg-slate-950/80 border-violet-400/40 text-violet-300'
          }`}
          style={{ transform: 'rotateX(52deg) rotateZ(-8deg)' }}
        >
          <span className="text-[9px] xl:text-[10px] font-black tracking-[0.12em] uppercase">
            {isCod ? 'CALL OF DUTY MOBILE' : 'eFOOTBALL'}
          </span>
        </div>
      </div>

      {/* Character placeholder silhouette */}
      <div className="absolute left-1/2 top-[8%] -translate-x-1/2 w-[58%] h-[52%] flex items-end justify-center">
        <div
          className={`w-full h-full rounded-[2rem] border backdrop-blur-sm relative overflow-hidden ${
            isCod
              ? 'bg-gradient-to-b from-cyan-400/25 via-blue-600/20 to-transparent border-cyan-300/25'
              : 'bg-gradient-to-b from-violet-400/30 via-fuchsia-600/20 to-transparent border-violet-300/25'
          }`}
        >
          <div className="absolute inset-x-[18%] top-[12%] bottom-[8%] rounded-[1.5rem] bg-white/10" />
          <div className="absolute left-1/2 top-[18%] -translate-x-1/2 w-14 h-14 rounded-full bg-white/15 border border-white/20" />
          <div className="absolute left-1/2 top-[38%] -translate-x-1/2 w-20 h-28 rounded-t-[2rem] bg-white/10" />
        </div>
      </div>

      {/* Floating glass mini-cards */}
      <div
        className={`absolute top-[18%] w-16 h-11 rounded-xl border backdrop-blur-md bg-white/5 ${
          isCod ? 'left-0 border-cyan-400/30' : 'right-0 border-violet-400/30'
        }`}
      />
      <div
        className={`absolute top-[36%] w-14 h-10 rounded-xl border backdrop-blur-md bg-white/5 ${
          isCod ? 'right-1 border-cyan-400/25' : 'left-1 border-violet-400/25'
        }`}
      />
    </motion.div>
  );
}
