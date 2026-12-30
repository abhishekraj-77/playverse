// One picture for each game card, all drawn on a 200 x 150 canvas
const Scene = ({ id, top, bottom, children }) => (
  <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={top} />
        <stop offset="1" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect width="200" height="150" fill={`url(#${id})`} />
    {children}
  </svg>
);

const Coin = ({ x, y, r = 11 }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#fbbf24" stroke="#b45309" strokeWidth="3" />
    <circle cx={x} cy={y} r={r / 2.5} fill="#fef3c7" />
  </g>
);
const Star = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-12L3-4 12-4 5 2 8 11 0 6-8 11-5 2-12-4-3-4z" fill="#fde047" stroke="#d97706" strokeWidth="1.5" />
);

export const RunnerArt = () => (
  <Scene id="run-bg" top="#fb923c" bottom="#fde68a">
    <circle cx="100" cy="62" r="30" fill="#fff7c2" />
    <path d="M0 70q50-30 100 0t100 0v80H0z" fill="#22a45a" />
    <path d="M86 65h28l66 85H20z" fill="#c98a4b" />
    <path d="M100 75v10M100 98v16M100 128v22" stroke="#fff" strokeWidth="4" />
    <ellipse cx="100" cy="135" rx="24" ry="6" fill="#0003" />
    <path d="M92 105l-12 18 8 9M108 105l14 12-4 18" stroke="#1e3a8a" strokeWidth="10" fill="none" strokeLinecap="round" />
    <path d="M87 85l-18 12M113 85l17-10" stroke="#f4c59f" strokeWidth="8" strokeLinecap="round" />
    <rect x="86" y="74" width="28" height="36" rx="11" fill="#ec4899" />
    <circle cx="100" cy="60" r="17" fill="#f4c59f" />
    <path d="M82 62q0-25 22-22t14 20q-12-2-18-10-6 10-18 12zM84 50q-20 2-18 24 12-4 22-14z" fill="#5b3423" />
    <path d="M93 62h.1M107 62h.1" stroke="#222" strokeWidth="4" strokeLinecap="round" />
    <path d="M94 68q6 5 12 0" stroke="#9d174d" strokeWidth="2" fill="none" />
    <Coin x="42" y="88" />
    <Coin x="160" y="78" />
    <Coin x="150" y="112" r="14" />
  </Scene>
);

export const RailArt = () => (
  <Scene id="rail-bg" top="#38bdf8" bottom="#e0f2fe">
    <path d="M0 95L45 30l40 65z" fill="#94a3b8" />
    <path d="M32 49l13-19 13 21-8-4-6 6-5-5z" fill="#fff" />
    <rect y="95" width="200" height="55" fill="#4ade80" />
    <path d="M0 128h200" stroke="#8b5a2b" strokeWidth="16" strokeDasharray="7 6" />
    <path d="M0 123h200M0 134h200" stroke="#475569" strokeWidth="3" />
    <circle cx="140" cy="38" r="10" fill="#fff" />
    <circle cx="157" cy="28" r="14" fill="#fff" />
    <rect x="50" y="62" width="44" height="50" rx="6" fill="#dc2626" />
    <rect x="44" y="55" width="56" height="10" rx="4" fill="#7f1d1d" />
    <rect x="58" y="70" width="28" height="20" rx="4" fill="#bae6fd" />
    <rect x="90" y="78" width="66" height="34" rx="14" fill="#ef4444" />
    <path d="M130 78V52h16v26z" fill="#1f2937" />
    <path d="M155 100l22 18h-22z" fill="#fbbf24" />
    {[66, 108, 140].map((x) => (
      <g key={x}>
        <circle cx={x} cy="115" r="13" fill="#1f2937" />
        <circle cx={x} cy="115" r="5" fill="#fbbf24" />
      </g>
    ))}
  </Scene>
);

export const HouseCardArt = () => (
  <Scene id="house-bg" top="#7dd3fc" bottom="#d9f99d">
    <circle cx="170" cy="28" r="17" fill="#fde047" />
    <path d="M0 115q100-22 200 0v35H0z" fill="#4ade80" />
    <rect x="28" y="85" width="8" height="35" fill="#78350f" />
    <circle cx="32" cy="75" r="24" fill="#16a34a" />
    <path d="M24 70h.1M42 80h.1M28 87h.1" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
    <rect x="133" y="35" width="13" height="30" fill="#b91c1c" />
    <rect x="62" y="70" width="92" height="56" fill="#fde68a" stroke="#92400e" strokeWidth="3" />
    <path d="M50 73L108 28l58 45z" fill="#e11d48" stroke="#9f1239" strokeWidth="4" strokeLinejoin="round" />
    <path d="M97 126V98a11 11 0 0 1 22 0v28z" fill="#92400e" />
    <rect x="70" y="86" width="19" height="19" rx="3" fill="#38bdf8" stroke="#fff" strokeWidth="3" />
    <rect x="127" y="86" width="19" height="19" rx="3" fill="#38bdf8" stroke="#fff" strokeWidth="3" />
    <path d="M60 136h.1M78 140h.1M140 140h.1M160 134h.1M180 140h.1" stroke="#ec4899" strokeWidth="10" strokeLinecap="round" />
  </Scene>
);

export const DressArt = () => (
  <Scene id="dress-bg" top="#f472b6" bottom="#fbcfe8">
    <path d="M100 150L40 0h40zM100 150L160 0h-40z" fill="#fff4" />
    <path d="M100 22q0-12 10-10M100 22L68 40h64z" stroke="#7c2d12" strokeWidth="4" fill="none" />
    <path d="M78 38l22 10 22-10-7 35q30 28 38 66-53 18-106 0 8-38 38-66z" fill="#8b5cf6" stroke="#5b21b6" strokeWidth="3" strokeLinejoin="round" />
    <rect x="83" y="70" width="34" height="8" rx="4" fill="#fbbf24" />
    <path d="M75 108h.1M100 100h.1M122 115h.1M90 130h.1M115 135h.1" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
    <path d="M22 55l6-26 12 14 10-20 10 20 12-14 6 26z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />
    <path d="M148 130h38l5-32h-48zM155 98q0-20 12-20t12 20" fill="#2dd4bf" stroke="#0f766e" strokeWidth="3" />
    <Star x="160" y="35" s="1.4" />
    <Star x="35" y="105" />
  </Scene>
);

export const MatchArt = () => (
  <Scene id="match-bg" top="#7c3aed" bottom="#c4b5fd">
    {[[22, -7, "#ec4899"], [108, 7, "#10b981"]].map(([x, turn, color]) => (
      <g key={x} transform={`rotate(${turn} ${x + 35} 75)`}>
        <rect x={x} y="28" width="70" height="96" rx="12" fill="#fff" />
        <circle cx={x + 35} cy="60" r="20" fill="#f4c59f" />
        <path d={`M${x + 13} 62q0-30 24-28t20 28q-14-2-22-14-6 12-22 14z`} fill="#4a2a1d" />
        <path d={`M${x + 28} 63h.1M${x + 42} 63h.1`} stroke="#222" strokeWidth="5" strokeLinecap="round" />
        <path d={`M${x + 29} 70q6 6 12 0`} stroke="#be123c" strokeWidth="2.5" fill="none" />
        <path d={`M${x + 24} 82h22l12 34H${x + 12}z`} fill={color} />
      </g>
    ))}
    <circle cx="100" cy="122" r="18" fill="#22c55e" stroke="#fff" strokeWidth="4" />
    <path d="M91 122l6 7 12-13" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    <Star x="100" y="20" />
  </Scene>
);