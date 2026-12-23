import { useId, useMemo } from 'react';

interface FantasyAvatarProps {
  seed?: string | null;
  name?: string | null;
  className?: string;
}

const PALETTES = [
  ['#4c1d95', '#a855f7', '#22d3ee', '#e9d5ff'],
  ['#134e4a', '#14b8a6', '#a3e635', '#ccfbf1'],
  ['#831843', '#ec4899', '#fb923c', '#fbcfe8'],
  ['#1e3a8a', '#3b82f6', '#22d3ee', '#bfdbfe'],
  ['#7c2d12', '#f97316', '#facc15', '#fed7aa'],
  ['#312e81', '#6366f1', '#f472b6', '#c7d2fe'],
] as const;

const CRESTS = ['shield', 'crown', 'crystal', 'wings', 'star', 'pad'] as const;

function hashString(value: string) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

function Crest({ kind }: { kind: (typeof CRESTS)[number] }) {
  const common = {
    fill: 'rgba(255,255,255,0.14)',
    stroke: 'rgba(255,255,255,0.85)',
    strokeWidth: 2.2,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
  };
  switch (kind) {
    case 'shield':
      return <path d="M32 10 L52 17 V32 C52 44 43 52 32 56 C21 52 12 44 12 32 V17 Z" {...common} />;
    case 'crown':
      return <path d="M12 46 L9 20 L23 31 L32 12 L41 31 L55 20 L52 46 Z" {...common} />;
    case 'crystal':
      return <path d="M32 8 L47 27 L39 57 H25 L17 27 Z M32 8 V57 M17 27 H47" {...common} />;
    case 'wings':
      return <path d="M8 38 Q20 12 32 26 Q44 12 56 38 Q43 33 32 47 Q21 33 8 38 Z" {...common} />;
    case 'star':
      return <path d="M32 8 L39 25 L57 27 L43 39 L47 57 L32 47 L17 57 L21 39 L7 27 L25 25 Z" {...common} />;
    default:
      return (
        <g {...common}>
          <rect x="10" y="21" width="44" height="24" rx="12" />
          <path d="M22 27 V39 M16 33 H28" />
          <circle cx="41" cy="30" r="2.2" fill="rgba(255,255,255,0.85)" />
          <circle cx="47" cy="36" r="2.2" fill="rgba(255,255,255,0.85)" />
        </g>
      );
  }
}

/**
 * Deterministic fantasy profile avatar for every account.
 * The same email or username always gets the same palette, crest and letter.
 */
export default function FantasyAvatar({ seed, name, className = '' }: FantasyAvatarProps) {
  const rawId = useId();
  const gid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const key = `${seed || ''}|${name || ''}` || 'guest';

  const { palette, crest, letter, stars } = useMemo(() => {
    const h = hashString(key);
    const label = String(name || seed || '').trim();
    return {
      palette: PALETTES[h % PALETTES.length],
      crest: CRESTS[(h >>> 3) % CRESTS.length],
      letter: label ? Array.from(label)[0].toUpperCase() : '1A',
      stars: [0, 1, 2, 3, 4].map((i) => ({
        x: 8 + ((h >>> ((i * 2 + 1) % 16)) % 48),
        y: 8 + ((h >>> ((i * 3 + 2) % 16)) % 48),
        r: 0.8 + ((h >>> i) % 12) / 10,
      })),
    };
  }, [key]);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ring-white/25 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" role="presentation">
        <defs>
          <linearGradient id={`fa-bg-${gid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette[0]} />
            <stop offset="55%" stopColor={palette[1]} />
            <stop offset="100%" stopColor={palette[2]} />
          </linearGradient>
          <radialGradient id={`fa-glow-${gid}`} cx="30%" cy="22%" r="72%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="55%" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
          </radialGradient>
        </defs>
        <rect width="64" height="64" fill={`url(#fa-bg-${gid})`} />
        <rect width="64" height="64" fill={`url(#fa-glow-${gid})`} />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={palette[3]} opacity="0.8" />
        ))}
        <Crest kind={crest} />
        <text
          x="32"
          y="40"
          textAnchor="middle"
          fontSize="21"
          fontWeight="800"
          fill="#ffffff"
          style={{ paintOrder: 'stroke', stroke: 'rgba(15,10,40,0.35)', strokeWidth: 1.5 }}
        >
          {letter}
        </text>
      </svg>
    </span>
  );
}
