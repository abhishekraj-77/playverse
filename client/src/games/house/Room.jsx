const box = (x, y, w, h, fill, r = 6) => <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke="#4a3222" strokeWidth="2" />;
const line = (d, color, width = 4) => <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" />;
const dot = (x, y, r, fill) => <circle cx={x} cy={y} r={r} fill={fill} />;

// Each drawing receives the colour chosen in the shop. Later ones are drawn on top.
const ART = {
  rug: (c) => <><ellipse cx="200" cy="345" rx="125" ry="45" fill={c} /><ellipse cx="200" cy="345" rx="95" ry="32" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="8 8" /></>,
  curtains: (c) => <><path d="M18 30h35q-5 70-30 115zM142 30h-35q5 70 30 115z" fill={c} />{line("M15 30H145", "#78350f", 6)}</>,
  picture: (c) => <>{box(170, 45, 70, 52, "#fde68a")}{box(178, 53, 54, 36, c, 2)}{dot(192, 64, 6, "#fde047")}{line("M180 86l18-18 12 12 10-8 10 14", "#166534")}</>,
  shelf: (c) => <>{box(165, 125, 90, 10, c)}{box(172, 105, 18, 20, "#fff")}{box(196, 100, 14, 25, "#f87171")}{box(218, 110, 28, 15, "#60a5fa")}</>,
  fan: (c) => <>{line("M200 0V22", "#475569")}<path d="M200 25L140 15V30zM200 25l60-10v15z" fill={c} />{dot(200, 25, 9, "#475569")}</>,
  cooler: (c) => <>{box(300, 30, 80, 30, c)}{line("M315 68v12M340 68v16M365 68v12", "#38bdf8")}</>,
  lamp: (c) => <>{line("M135 260v-85", "#4a3222")}<path d="M115 178l10-32h20l10 32z" fill={c} />{dot(135, 185, 26, "#fde04740")}</>,
  cupboard: (c) => <>{box(325, 110, 65, 165, c)}{line("M357 116v152", "#4a3222", 2)}{dot(350, 192, 3, "#fff")}{dot(365, 192, 3, "#fff")}</>,
  fridge: (c) => <>{box(272, 135, 48, 135, c)}{line("M272 180h48M282 150v18M282 195v30", "#64748b")}</>,
  tv: (c) => <>{box(165, 160, 92, 58, "#111827")}{box(171, 166, 80, 46, "#38bdf8", 2)}{box(155, 222, 112, 32, c)}</>,
  stove: (c) => <>{box(215, 250, 55, 50, c)}{dot(230, 250, 8, "#1f2937")}{dot(255, 250, 8, "#1f2937")}{box(222, 232, 22, 16, "#94a3b8")}</>,
  heater: (c) => <>{box(150, 230, 40, 45, c)}<path d="M156 268q7-32 14 0q7-28 14 0" fill="#f97316" /></>,
  bed: (c) => <>{box(12, 225, 20, 85, "#78350f")}{box(20, 270, 130, 40, "#b45309")}{box(28, 255, 118, 22, c)}{box(34, 243, 36, 22, "#fff", 10)}</>,
  blanket: (c) => <>{box(72, 251, 78, 36, c, 10)}{line("M80 262h62M80 275h62", "#fff8", 3)}</>,
  sofa: (c) => <>{box(260, 310, 115, 55, c, 14)}{box(248, 340, 140, 40, c, 12)}{box(280, 322, 30, 25, "#fff9")}{box(325, 322, 30, 25, "#fff9")}</>,
  table: (c) => <>{box(140, 325, 90, 14, c)}{box(148, 339, 8, 36, c, 2)}{box(214, 339, 8, 36, c, 2)}</>,
  food: (c) => <>{dot(172, 312, 10, "#ef4444")}{dot(188, 308, 11, "#f59e0b")}{dot(203, 312, 10, "#22c55e")}<path d="M157 312h62l-9 15h-44z" fill={c} /></>,
  umbrella: (c) => <><path d="M15 180q25-35 50 0z" fill={c} />{line("M40 180v40q0 8-8 6", "#4a3222")}</>,
  plant: (c) => <>{dot(30, 350, 22, "#16a34a")}{dot(48, 335, 16, "#22c55e")}{box(20, 362, 32, 32, c)}</>,
  rangoli: (c) => <>{dot(95, 385, 26, c)}{dot(95, 385, 17, "#fde047")}{dot(95, 385, 8, "#ec4899")}</>,
  diyas: (c) => [150, 200, 250].map((x) => <g key={x}><path d={`M${x - 12} 395q12 16 24 0z`} fill={c} />{dot(x, 389, 5, "#f97316")}</g>),
  lights: (c) => <>{line("M0 8q50 25 100 0t100 0 100 0 100 0", "#475569", 2)}{Array.from({ length: 16 }, (_, i) => <circle key={i} className="twinkle" cx={12 + i * 25} cy={i % 4 === 1 || i % 4 === 2 ? 20 : 12} r="5" fill={i % 2 ? c : "#fde047"} />)}</>,
};

function Room({ built, colors, wall, weather }) {
  const has = (id) => built.includes(id);
  const sky = { sunny: "#93d5ff", hot: "#fdba74", rainy: "#64748b", snowy: "#cbd5e1" }[weather];

  return (
    <>
      <rect width="400" height="270" fill={wall} />
      <path d={Array.from({ length: 60 }, (_, i) => `M${20 + (i % 10) * 40} ${30 + Math.floor(i / 10) * 40}h.1`).join("")} stroke="#fff7" strokeWidth="7" strokeLinecap="round" />
      <rect y="270" width="400" height="150" fill="#d6a56c" />
      {line("M0 310H400M0 350H400M0 390H400", "#b7834f", 2)}
      {line("M0 270H400", "#fff", 8)}
      {has("windows") && (
        <>
          {box(35, 45, 90, 85, sky)}
          {weather === "rainy" && line("M50 65l-4 12M80 60l-4 12M110 75l-4 12M65 100l-4 12M100 105l-4 12", "#e0f2fe", 2)}
          {weather === "snowy" && line("M50 65h.1M82 80h.1M108 62h.1M65 105h.1M100 110h.1", "#fff", 8)}
          {(weather === "sunny" || weather === "hot") && dot(102, 68, 13, "#fde047")}
          {line("M80 45v85M35 88h90", "#fff", 5)}
        </>
      )}
      {Object.entries(ART).map(([id, draw]) => has(id) && <g key={id} className="pop">{draw(colors[id] ?? "#ec4899")}</g>)}
    </>
  );
}

export default Room;