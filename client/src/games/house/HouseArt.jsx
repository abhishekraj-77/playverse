const SKY = { sunny: "#93d5ff", rainy: "#7b8ca6", hot: "#ffb86b", snowy: "#b9c9de", cold: "#a9bfd9" };

const box = (x, y, w, h, fill) => <rect x={x} y={y} width={w} height={h} rx="4" fill={fill} stroke="#4a3222" strokeWidth="2" />;

const FURNITURE = {
  picture: <>{box(170, 40, 60, 45, "#fde68a")}<circle cx="200" cy="62" r="12" fill="#f472b6" /></>,
  cupboard: <>{box(20, 80, 70, 130, "#92400e")}<path d="M55 85v120" stroke="#fde68a" strokeWidth="3" /></>,
  fridge: box(340, 90, 45, 120, "#e2e8f0"),
  tv: <>{box(250, 80, 75, 50, "#1f2937")}{box(245, 150, 85, 25, "#92400e")}</>,
  cooler: <>{box(105, 25, 55, 25, "#fff")}<path d="M112 58v12M132 58v12M152 58v12" stroke="#38bdf8" strokeWidth="3" /></>,
  heater: <>{box(105, 165, 45, 40, "#64748b")}<path d="M112 198q8-30 15 0q8-25 15 0" fill="#f97316" /></>,
  rug: <ellipse cx="205" cy="255" rx="110" ry="28" fill="#f43f5e" opacity="0.8" />,
  bed: <>{box(20, 210, 140, 45, "#b45309")}{box(30, 198, 40, 20, "#fff")}</>,
  blanket: box(72, 205, 90, 35, "#8b5cf6"),
  sofa: <>{box(270, 205, 110, 35, "#0d9488")}{box(260, 230, 130, 30, "#14b8a6")}</>,
  table: <>{box(180, 215, 65, 12, "#a16207")}{box(188, 227, 6, 30, "#a16207")}{box(231, 227, 6, 30, "#a16207")}</>,
  lamp: <><path d="M240 215v-30" stroke="#4a3222" strokeWidth="4" /><path d="M225 190l8-22h16l8 22z" fill="#fde047" /></>,
  plant: <>{box(350, 260, 25, 25, "#c2410c")}<circle cx="362" cy="245" r="20" fill="#16a34a" /></>,
};

function HouseArt({ level, built, inside }) {
  const has = (id) => built.includes(id);

  if (inside) {
    return (
      <svg viewBox="0 0 400 300" role="img" aria-label="Inside your house">
        <rect width="400" height="300" fill={level.wall} />
        <rect y="210" width="400" height="90" fill="#d6a56c" />
        {Object.entries(FURNITURE).map(([id, art]) => has(id) && <g key={id}>{art}</g>)}
      </svg>
    );
  }

  const w = level.width;
  const x = 200 - w / 2;
  const top = has("upper") ? 85 : 150;
  const wet = level.weather === "rainy";

  return (
    <svg viewBox="0 0 400 300" role="img" aria-label="Your land">
      <rect width="400" height="300" fill={SKY[level.weather]} />
      <circle cx="350" cy="45" r={level.weather === "hot" ? 36 : 22} fill={wet ? "#cbd5e1" : "#fde047"} />
      <rect y="230" width="400" height="70" fill={level.ground} />
      <path d="M28 180h12v55H28z" fill="#78350f" /><circle cx="34" cy="170" r="28" fill="#15803d" />
      {has("floor") && box(x - 6, 228, w + 12, 12, "#78716c")}
      {has("walls") && box(x, 150, w, 78, level.wall)}
      {has("upper") && box(x, 85, w, 65, level.wall)}
      {has("chimney") && box(x + w - 35, top - 55, 20, 50, "#b91c1c")}
      {has("roof") && <path d={`M${x - 15} ${top}L200 ${top - 60}L${x + w + 15} ${top}Z`} fill="#9f1239" />}
      {has("door") && box(186, 178, 28, 50, "#78350f")}
      {has("windows") && <>{box(x + 15, 170, 30, 28, "#bae6fd")}{box(x + w - 45, 170, 30, 28, "#bae6fd")}</>}
      {has("windows") && has("upper") && box(185, 103, 30, 28, "#bae6fd")}
      {has("fence") && <path d="M0 262H130M270 262H400" stroke="#92400e" strokeWidth="14" strokeDasharray="6 8" />}
      {has("garden") && <path d="M60 280h.1M85 290h.1M110 278h.1M135 288h.1" stroke="#ec4899" strokeWidth="14" strokeLinecap="round" />}
      {has("pool") && <ellipse cx="320" cy="280" rx="65" ry="15" fill="#38bdf8" />}
      {(wet || level.weather === "snowy") && (
        <g className={wet ? "fall rain" : "fall"} stroke={wet ? "#dbeafe" : "#fff"} strokeWidth={wet ? 2 : 7} strokeLinecap="round">
          {Array.from({ length: 40 }, (_, i) => (
            <path key={i} d={`M${(i * 47) % 400} ${(i * 31) % 300}${wet ? "l-4 12" : "h.1"}`} />
          ))}
        </g>
      )}
    </svg>
  );
}

export default HouseArt;