export function Track({ piece }) {
  const curve = piece.type === "curve";
  const middle = curve ? "M0 50A50 50 0 0 1 50 100" : "M0 50H100";
  const rails = curve ? "M0 32A68 68 0 0 1 68 100M0 68A32 32 0 0 1 32 100" : "M0 32H100M0 68H100";

  return (
    <g transform={`rotate(${piece.rot * 90} 50 50)`} fill="none">
      <path d={middle} stroke="#6b4a2f" strokeWidth="60" />
      <path d={middle} stroke="#b9a48a" strokeWidth="52" />
      <path d={middle} stroke="#7c4a24" strokeWidth="50" strokeDasharray="9 8" />
      <path d={rails} stroke="#475569" strokeWidth="9" />
      <path d={rails} stroke="#f1f5f9" strokeWidth="3.5" />
      {piece.type === "bridge" && (
        <g>
          <path d="M0 14H100M0 86H100" stroke="#cbd5e1" strokeWidth="15" />
          <path d="M8 8v12M36 8v12M64 8v12M92 8v12M8 80v12M36 80v12M64 80v12M92 80v12" stroke="#64748b" strokeWidth="7" />
        </g>
      )}
      {piece.type === "tunnel" && (
        <g>
          <rect x="5" y="8" width="90" height="84" rx="32" fill="#9ca3af" stroke="#4b5563" strokeWidth="5" />
          <path d="M5 30v40a20 20 0 0 0 0-40zM95 30v40a20 20 0 0 1 0-40z" fill="#111827" />
          <path d="M28 26h20M56 26h18M22 50h24M54 50h24M28 74h18M54 74h18" stroke="#6b7280" strokeWidth="9" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

const Tree = ({ snow }) => (
  <g>
    <ellipse cx="50" cy="88" rx="28" ry="7" fill="#0003" />
    <rect x="43" y="60" width="14" height="28" rx="4" fill="#8b5a2b" />
    <circle cx="50" cy="40" r="32" fill={snow ? "#2f8f83" : "#2e7d32"} />
    <circle cx="30" cy="52" r="20" fill={snow ? "#3aa396" : "#388e3c"} />
    <circle cx="70" cy="52" r="20" fill={snow ? "#3aa396" : "#388e3c"} />
    <circle cx="40" cy="30" r="15" fill={snow ? "#e0f2fe" : "#66bb6a"} />
  </g>
);

export function Obstacle({ type, snow }) {
  if (type === "river") {
    return (
      <>
        <rect width="100" height="101" fill="#1e88e5" />
        <path d="M4 0q9 25 0 50t0 50M96 0q-9 25 0 50t0 50" stroke="#8d5a34" strokeWidth="10" fill="none" />
        <path d="M22 28q12-10 24 0t24 0M34 74q12-10 24 0t24 0" stroke="#90caf9" strokeWidth="5" fill="none" strokeLinecap="round" />
      </>
    );
  }
  if (type === "mountain") {
    return (
      <>
        <path d="M0 96L42 10l20 34 12-16 26 68z" fill="#8d97a5" />
        <path d="M42 10L62 44 56 96h44L74 28 62 44z" fill="#6b7482" />
        <path d="M28 39l14-29 18 31-10-5-8 10-6-9z" fill="#fff" />
      </>
    );
  }
  return <Tree snow={snow} />;
}

// Small flowers and stones on empty squares
export function Decor({ seed }) {
  if (seed % 5 === 0) return <><circle cx="26" cy="70" r="7" fill="#fff" /><circle cx="26" cy="70" r="3" fill="#fbbf24" /><circle cx="72" cy="28" r="6" fill="#fde047" /></>;
  if (seed % 7 === 0) return <><ellipse cx="60" cy="68" rx="15" ry="10" fill="#9ca3af" /><ellipse cx="42" cy="73" rx="9" ry="7" fill="#b6bdc8" /></>;
  return <path d="M28 72l4-10 4 10M66 36l4-10 4 10" stroke="#0002" strokeWidth="4" fill="none" />;
}

export function Station({ x, y, label, color, flag }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="6" y="90" width="88" height="10" rx="3" fill="#9ca3af" />
      <rect x="13" y="42" width="74" height="50" fill="#fde0b2" stroke="#8d5a34" strokeWidth="3" />
      <path d="M2 46L20 14h60l18 32z" fill={color} stroke="#0004" strokeWidth="3" />
      <path d="M34 92V74a16 16 0 0 1 32 0v18z" fill="#3e2413" />
      <rect x="12" y="32" width="76" height="25" rx="6" fill={color} stroke="#fff" strokeWidth="3" />
      <text x="50" y="50" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#fff">{label}</text>
      {flag && (
        <g>
          <path d="M50 14V-22" stroke="#4b5563" strokeWidth="4" />
          <path d="M50-22h30v20H50z" fill="#fff" />
          <path d="M50-22h10v10H50zM70-22h10v10H70zM60-12h10v10H60z" fill="#111827" />
        </g>
      )}
    </g>
  );
}

export function Engine() {
  return (
    <g>
      <rect x="-44" y="-25" width="34" height="50" rx="7" fill="#b91c1c" stroke="#450a0a" strokeWidth="3" />
      <rect x="-36" y="-17" width="18" height="34" rx="4" fill="#bae6fd" />
      <rect x="-14" y="-20" width="52" height="40" rx="17" fill="#ef4444" stroke="#450a0a" strokeWidth="3" />
      <path d="M2-20v40M20-20v40" stroke="#fbbf24" strokeWidth="5" />
      <circle cx="28" cy="0" r="10" fill="#1f2937" />
      <path d="M38-16l14 16-14 16z" fill="#fbbf24" />
      <circle className="smoke" cx="28" cy="-30" r="10" fill="#fff" />
    </g>
  );
}