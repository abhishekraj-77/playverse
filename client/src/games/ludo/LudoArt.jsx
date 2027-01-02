const LudoArt = () => (
  <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="200" height="150" fill="#312e81" />
    <g transform="translate(35 10)">
      <rect width="130" height="130" rx="10" fill="#fff" stroke="#a16207" strokeWidth="6" />
      {[["#e53935", 5, 5], ["#2eaf4a", 77, 5], ["#f9b70a", 77, 77], ["#1e88e5", 5, 77]].map(([color, x, y]) => (
        <g key={color}>
          <rect x={x} y={y} width="48" height="48" rx="6" fill={color} />
          <circle cx={x + 24} cy={y + 24} r="12" fill="#fff" />
          <circle cx={x + 24} cy={y + 24} r="7" fill={color} />
        </g>
      ))}
      <path d="M53 53h24L65 65z" fill="#2eaf4a" />
      <path d="M77 53v24L65 65z" fill="#f9b70a" />
      <path d="M77 77H53l12-12z" fill="#1e88e5" />
      <path d="M53 77V53l12 12z" fill="#e53935" />
    </g>
    <rect x="150" y="100" width="38" height="38" rx="8" fill="#fff" stroke="#111" strokeWidth="3" transform="rotate(-14 169 119)" />
    <path d="M160 112h.1M169 119h.1M178 126h.1" stroke="#111" strokeWidth="7" strokeLinecap="round" />
  </svg>
);

export default LudoArt;