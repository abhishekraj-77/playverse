import HouseArt from "./HouseArt";

function House({ level, built }) {
  const has = (id) => built.includes(id);
  const w = level.width * 0.8;
  const x = 200 - w / 2;
  const top = has("upper") ? 232 : 282;

  return (
    <g stroke="#4a3222" strokeWidth="3">
      <rect x="95" y="345" width="210" height="14" rx="6" fill={has("floor") ? "#78716c" : "#0002"} strokeDasharray={has("floor") ? "" : "8 6"} />
      {has("walls") && <rect x={x} y="282" width={w} height="63" fill={level.wall} />}
      {has("upper") && <rect x={x} y="232" width={w} height="50" fill={level.wall} />}
      {has("chimney") && <rect x={x + w - 30} y={top - 48} width="16" height="40" fill="#b91c1c" />}
      {has("roof") && <path d={`M${x - 15} ${top}L200 ${top - 55}L${x + w + 15} ${top}Z`} fill="#e11d48" />}
      {has("door") && <rect x="187" y="305" width="26" height="40" rx="10" fill="#92400e" />}
      {has("windows") && <path d={`M${x + 12} 297h26v24h-26zM${x + w - 38} 297h26v24h-26z`} fill="#bae6fd" />}
      {has("fence") && <path d="M60 372H165M235 372H340" stroke="#a16207" strokeWidth="14" strokeDasharray="7 7" />}
      {has("garden") && <path d="M80 395h.1M120 400h.1M280 400h.1M320 395h.1" stroke="#ec4899" strokeWidth="18" strokeLinecap="round" />}
      {has("pool") && <ellipse cx="200" cy="405" rx="55" ry="14" fill="#38bdf8" />}
    </g>
  );
}

function World({ level, built, room, man, busy, target, say }) {
  const moving = man.x !== man.tx || man.y !== man.ty;
  const wet = level.weather === "rainy";

  return (
    <svg className="world" viewBox={room ? "0 0 400 300" : "0 0 400 420"} role="img" aria-label={say}>
      {room ? (
        <HouseArt level={level} built={built} inside />
      ) : (
        <>
          <rect width="400" height="420" fill={level.ground} />
          {/* Forest */}
          {[[40, 75], [85, 55], [125, 85]].map(([x, y]) => (
            <g key={x}>
              <rect x={x - 6} y={y} width="12" height="35" fill="#78350f" />
              <circle cx={x} cy={y - 8} r="28" fill="#166534" />
            </g>
          ))}
          {/* Quarry */}
          <path d="M260 135l25-70 30 22 28-35 37 83z" fill="#94a3b8" stroke="#475569" strokeWidth="4" />
          <text x="85" y="155" textAnchor="middle" className="label">Forest</text>
          <text x="320" y="160" textAnchor="middle" className="label">Quarry</text>
          <text x="200" y="190" textAnchor="middle" className="label">My house</text>
          <House level={level} built={built} />
          {/* Big arrow over the place to visit next */}
          {target && !moving && !busy && (
            <path className="arrow" transform={`translate(${target.x} ${target.arrowY})`}
              d="M-12-34h24v20h12L0 8l-24-22h12z" fill="#fde047" stroke="#b45309" strokeWidth="3" />
          )}
        </>
      )}

      <g transform={room ? "translate(200 250)" : `translate(${man.x} ${man.y})`}>
        <g className={moving ? "walking" : ""} transform="scale(1.4)">
          <path d="M-5 10v14M5 10v14" stroke="#1e3a8a" strokeWidth="6" strokeLinecap="round" />
          <rect x="-10" y="-12" width="20" height="24" rx="7" fill="#f97316" />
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

      {!room && (wet || level.weather === "snowy") && (
        <g className="fall" stroke={wet ? "#dbeafe" : "#fff"} strokeWidth={wet ? 2 : 6} strokeLinecap="round">
          {Array.from({ length: 50 }, (_, i) => (
            <path key={i} d={`M${(i * 47) % 400} ${(i * 67) % 410}${wet ? "l-4 12" : "h.1"}`} />
          ))}
        </g>
      )}
    </svg>
  );
}

export default World;