import Room from "./Room";

const Label = ({ x, y, text }) => <text x={x} y={y} textAnchor="middle" className="label">{text}</text>;

function Outside({ built, colors, weather }) {
  const has = (id) => built.includes(id);
  const c = (id, other) => colors[id] ?? other;
  const top = has("upper") ? 228 : 282;

  return (
    <g stroke="#4a3222" strokeWidth="3">
      <rect x="95" y="345" width="210" height="14" rx="6" fill={has("floor") ? "#78716c" : "#0002"} />
      {has("walls") && <rect x="120" y="282" width="160" height="63" fill="#fde68a" />}
      {has("upper") && <rect x="120" y="228" width="160" height="54" fill="#fbcfe8" />}
      {has("chimney") && <rect x="245" y={top - 52} width="18" height="45" fill="#b91c1c" />}
      {has("roof") && <path d={`M102 ${top}L200 ${top - 60}L298 ${top}Z`} fill={has("raincover") ? "#1d4ed8" : "#e11d48"} />}
      {has("door") && <rect x="187" y="302" width="28" height="43" rx="12" fill="#92400e" />}
      {has("windows") && <path d="M135 298h30v26h-30zM237 298h30v26h-30z" fill="#bae6fd" />}
      {has("balcony") && <path d="M140 262h120M145 262v18M175 262v18M205 262v18M235 262v18M258 262v18" stroke="#fff" strokeWidth="5" />}
      {has("lights") && <path d="M122 288h156" stroke={c("lights", "#fde047")} strokeWidth="9" strokeDasharray="1 14" strokeLinecap="round" />}
      {has("drain") && <path d="M295 284v75h30" stroke="#64748b" strokeWidth="8" fill="none" />}
      {has("fence") && <path d="M20 392H165M235 392H380" stroke="#a16207" strokeWidth="16" strokeDasharray="7 7" />}
      {has("flowers") && <path d="M45 415h.1M75 422h.1M105 414h.1M135 422h.1M265 422h.1M295 414h.1M325 422h.1M355 415h.1" stroke={c("flowers", "#ec4899")} strokeWidth="18" strokeLinecap="round" />}
      {has("tree") && <><path d="M45 310v45" stroke="#78350f" strokeWidth="12" /><circle cx="45" cy="295" r="30" fill="#22c55e" /><path d="M35 288h.1M55 298h.1M42 308h.1" stroke={c("tree", "#ef4444")} strokeWidth="10" strokeLinecap="round" /></>}
      {has("bench") && <path d="M310 330h65M310 348h65M318 348v16M367 348v16" stroke={c("bench", "#b45309")} strokeWidth="9" />}
      {has("pool") && <ellipse cx="200" cy="418" rx="48" ry="14" fill="#38bdf8" />}
      {weather === "snowy" && has("roof") && <path d={`M165 ${top - 40}L200 ${top - 62}L235 ${top - 40}Z`} fill="#fff" />}
    </g>
  );
}

function World({ built, colors, wall, weather, room, man, busy, target, say }) {
  const moving = man.x !== man.tx || man.y !== man.ty;
  const wet = weather === "rainy";
  const ground = { sunny: "#86c65a", hot: "#e8c27a", rainy: "#4d8b4a", snowy: "#eef6ff" }[weather];

  return (
    <svg className="world" viewBox={room ? "0 0 400 420" : "0 0 400 520"} role="img" aria-label={say}>
      {room ? (
        <Room built={built} colors={colors} wall={wall} weather={weather} />
      ) : (
        <>
          <rect width="400" height="520" fill={ground} />
          {[40, 85, 125].map((x) => (
            <g key={x}>
              <rect x={x - 6} y="70" width="12" height="45" fill="#78350f" />
              <circle cx={x} cy="62" r="28" fill="#166534" />
            </g>
          ))}
          <path d="M260 135l25-70 30 22 28-35 37 83z" fill="#94a3b8" stroke="#475569" strokeWidth="4" />
          {/* Work place and shop */}
          <path d="M20 455h100v40H20z" fill="#fde68a" /><path d="M12 455l58-28 58 28z" fill="#b45309" />
          <path d="M280 455h100v40H280z" fill="#fff" /><path d="M275 440h110v18H275z" fill="#ec4899" />
          <Label x={85} y={150} text="Forest" />
          <Label x={320} y={158} text="Quarry" />
          <Label x={70} y={514} text="Work" />
          <Label x={330} y={514} text="Shop" />
          <Outside built={built} colors={colors} weather={weather} />
          {target && !moving && !busy && (
            <path className="arrow" transform={`translate(${target.x} ${target.arrowY})`}
              d="M-12-34h24v20h12L0 8l-24-22h12z" fill="#fde047" stroke="#b45309" strokeWidth="3" />
          )}
        </>
      )}

      <g transform={room ? "translate(215 385)" : `translate(${man.x} ${man.y})`}>
        <g className={moving ? "walking" : ""} transform="scale(1.4)">
          <path d="M-5 10v14M5 10v14" stroke="#1e3a8a" strokeWidth="6" strokeLinecap="round" />
          <rect x="-10" y="-12" width="20" height="24" rx="7" fill={weather === "snowy" ? "#7c3aed" : "#f97316"} />
          <circle cy="-22" r="11" fill="#e8b083" />
          <path d="M-13-25Q0-44 13-25z" fill="#facc15" />
          <path d="M-4-22h.1M4-22h.1" stroke="#222" strokeWidth="3" strokeLinecap="round" />
          <path d="M-4-17Q0-13 4-17" stroke="#9d174d" strokeWidth="2" fill="none" />
          <g className={busy ? "swing" : ""}>
            <path d="M8-5L22-14" stroke="#78350f" strokeWidth="4" />
            <rect x="17" y="-21" width="12" height="8" fill="#64748b" />
          </g>
        </g>
        <text y="-62" textAnchor="middle" className="label">{say}</text>
      </g>

      {!room && (wet || weather === "snowy") && (
        <g className="fall" stroke={wet ? "#dbeafe" : "#fff"} strokeWidth={wet ? 2 : 6} strokeLinecap="round">
          {Array.from({ length: 50 }, (_, i) => (
            <path key={i} d={`M${(i * 47) % 400} ${(i * 67) % 510}${wet ? "l-4 12" : "h.1"}`} />
          ))}
        </g>
      )}
    </svg>
  );
}

export default World;