import HouseArt from "./HouseArt";
import { PLACES_ON_MAP } from "./map";

const Tree = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-5" y="0" width="10" height="28" fill="#78350f" />
    <circle cy="-8" r="22" fill="#166534" />
  </g>
);

function Scenery() {
  return (
    <>
      <path d="M200 260L70 90M200 260L330 90M200 260L75 420M200 260L325 420" stroke="#d6a56c" strokeWidth="22" strokeLinecap="round" />
      <Tree x={35} y={60} /><Tree x={95} y={50} /><Tree x={45} y={115} />
      <path d="M295 120l18-45 25 15 22-25 25 55z" fill="#94a3b8" stroke="#475569" strokeWidth="3" />
      <g transform="translate(35 390)">
        <path d="M-5 20L40-12 85 20z" fill="#b91c1c" />
        <rect y="20" width="80" height="45" fill="#fde68a" />
      </g>
      <g transform="translate(285 390)">
        <rect y="15" width="80" height="50" fill="#c4b5fd" />
        <path d="M-5 15h90l-8-20H3z" fill="#7c3aed" />
      </g>
    </>
  );
}

function House({ level, built }) {
  const has = (id) => built.includes(id);
  const w = level.width * 0.7;
  const x = 200 - w / 2;
  const top = has("upper") ? 188 : 230;

  return (
    <g stroke="#4a3222" strokeWidth="2">
      <rect x="120" y="200" width="160" height="110" rx="8" fill="#0000001a" strokeDasharray="7 6" />
      {has("floor") && <rect x={x - 5} y="282" width={w + 10} height="10" fill="#78716c" />}
      {has("walls") && <rect x={x} y="230" width={w} height="52" fill={level.wall} />}
      {has("upper") && <rect x={x} y="188" width={w} height="42" fill={level.wall} />}
      {has("chimney") && <rect x={x + w - 25} y={top - 40} width="14" height="35" fill="#b91c1c" />}
      {has("roof") && <path d={`M${x - 12} ${top}L200 ${top - 45}L${x + w + 12} ${top}Z`} fill="#9f1239" />}
      {has("door") && <rect x="190" y="248" width="20" height="34" fill="#78350f" />}
      {has("windows") && <path d={`M${x + 10} 242h20v18h-20zM${x + w - 30} 242h20v18h-20z`} fill="#bae6fd" />}
      {has("fence") && <path d="M115 318H175M225 318H285" stroke="#92400e" strokeWidth="10" strokeDasharray="5 6" />}
      {has("garden") && <path d="M135 335h.1M155 340h.1M245 340h.1M265 335h.1" stroke="#ec4899" strokeWidth="11" strokeLinecap="round" />}
      {has("pool") && <ellipse cx="200" cy="355" rx="55" ry="13" fill="#38bdf8" />}
    </g>
  );
}

function Man({ man, busy, bag }) {
  const moving = man.x !== man.tx || man.y !== man.ty;

  return (
    <g transform={`translate(${man.x} ${man.y})`}>
      <ellipse cy="24" rx="15" ry="5" fill="#0003" />
      <g className={moving ? "walking" : ""}>
        {bag > 0 && <rect x="-22" y="-10" width="14" height="20" rx="3" fill="#a16207" />}
        <path d="M-5 10v14M5 10v14" stroke="#1e3a8a" strokeWidth="6" strokeLinecap="round" />
        <rect x="-10" y="-12" width="20" height="24" rx="7" fill="#f97316" />
        <circle cy="-22" r="11" fill="#e8b083" />
        <path d="M-13-25Q0-44 13-25z" fill="#facc15" />
        <path d="M-4-22h.1M4-22h.1" stroke="#222" strokeWidth="3" strokeLinecap="round" />
        <g className={busy ? "swing" : ""}>
          <path d="M8-5L22-14" stroke="#78350f" strokeWidth="4" />
          <rect x="17" y="-21" width="12" height="8" fill="#64748b" />
        </g>
      </g>
    </g>
  );
}

function World({ level, built, inside, man, busy, bag, onMove }) {
  // Turn a screen position into a position on the drawing
  function point(event) {
    const svg = event.currentTarget;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    onMove(p.x, p.y);
  }

  const snowy = level.weather === "snowy";
  const wet = level.weather === "rainy";

  return (
    <svg className="world" viewBox={inside ? "0 0 400 300" : "0 0 400 470"}
      role="img" aria-label="Tap or drag to move your builder"
      onPointerDown={point} onPointerMove={(e) => e.buttons && point(e)}>
      {inside ? (
        <HouseArt level={level} built={built} inside />
      ) : (
        <>
          <rect width="400" height="470" fill={level.ground} />
          <Scenery />
          {PLACES_ON_MAP.map((p) => (
            <text key={p.id} x={p.x} y={p.labelY} textAnchor="middle" className="label">{p.name}</text>
          ))}
          <House level={level} built={built} />
          {level.weather === "hot" && <rect width="400" height="470" fill="#fb923c33" />}
        </>
      )}
      <Man man={man} busy={busy} bag={bag} />
      {!inside && (wet || snowy) && (
        <g className="fall" stroke={wet ? "#dbeafe" : "#fff"} strokeWidth={wet ? 2 : 6} strokeLinecap="round">
          {Array.from({ length: 60 }, (_, i) => (
            <path key={i} d={`M${(i * 47) % 400} ${(i * 67) % 460}${wet ? "l-4 12" : "h.1"}`} />
          ))}
        </g>
      )}
    </svg>
  );
}

export default World;