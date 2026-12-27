// New items are added here, so wardrobe.js does not need any changes.
import { HAIR_STYLES, SHOES, EXTRAS } from "./wardrobe";

const P = (d, fill, stroke, width, dash) => ({ d, fill, stroke, width, dash });
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const dots = (list, r) => list.map(([x, y]) => dot(x, y, r)).join("");
const chain = (x, from, to, r = 11) =>
  Array.from({ length: Math.floor((to - from) / 17) + 1 }, (_, i) => dot(x, from + i * 17, r)).join("");
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");
const base = (id) => HAIR_STYLES.find((item) => item.id === id);
const flowers = (list, color) => P(dots(list, 5), color, "#f59e0b", 1);

// name, starting style, extra hair shape, decorations
const hair = (name, from, extra = "", deco = []) => {
  const style = base(from);
  return { ...style, id: slug(name), name, extra: style.extra + extra, deco };
};

export const ALL_HAIR = [
  ...HAIR_STYLES,
  // India
  hair("Gajra juda", "juda", "", [P("M76 24Q100 58 124 24", null, "#fff", 8, "0.1 9")]),
  hair("South Indian braid", "short", chain(148, 105, 260), [flowers([[148, 112], [148, 146], [148, 180], [148, 214]], "#fff")]),
  hair("Punjabi paranda", "topbun", chain(52, 105, 230), [P("M52 236L40 268M52 236V272M52 236L64 268", null, "#e11d48", 5)]),
  hair("Rajasthani choti", "braid", "", [P("M148 108V192", null, "#facc15", 4, "0.1 16")]),
  hair("Mogra waves", "wavy", "", [flowers([[58, 48], [68, 36], [82, 28]], "#fff")]),
  hair("Kerala bun", "long", dot(148, 100, 20), [P("M134 88Q148 76 164 92", null, "#fff", 7, "0.1 8")]),
  // Around the world
  hair("French bob", "bob", dot(100, 30, 8)),
  hair("Japanese hime", "long", "M55 60H72V125H55ZM128 60H145V125H128Z"),
  hair("Chinese odango", "pigtails", dot(60, 35, 20) + dot(140, 35, 20)),
  hair("Afro puffs", "buns", dots([[48, 42], [152, 42], [60, 22], [140, 22]], 20)),
  hair("Box braids", "long", [42, 56, 144, 158].map((x) => chain(x, 80, 210, 6)).join("")),
  hair("Spanish rose bun", "juda", "", [P(dot(130, 34, 11), "#be123c"), P("M124 34q6-9 12 0t-10 4", null, "#fecdd3", 2)]),
  hair("Hawaiian waves", "wavy", "", [flowers([[140, 45], [148, 58], [134, 58]], "#f472b6")]),
  hair("Greek crown braid", "wavy", dots([[66, 42], [80, 32], [96, 28], [112, 30], [128, 38]], 10), [P("M64 48Q100 16 136 46", null, "#facc15", 3)]),
  hair("Victorian ringlets", "short", chain(48, 95, 160, 13) + chain(152, 95, 160, 13)),
  hair("Viking braids", "long", chain(56, 110, 230) + chain(144, 110, 230), [P("M45 180H67M133 180H155", null, "#9ca3af", 6)]),
];

const SHOE_SHAPES = {
  kolhapuri: "M64 344H92V349H64ZM72 344L84 332L90 344ZM108 344H136V349H108ZM110 344L116 332L128 344Z",
  maryjanes: "M65 338Q80 350 92 336V348H67ZM70 332H90V336H70ZM135 338Q120 350 108 336V348H133ZM130 332H110V336H130Z",
  platforms: "M64 334H92V352H64ZM136 334H108V352H136Z",
  ballet: "M66 340Q80 346 91 335V347H68ZM74 318L90 334L88 337L72 321ZM134 340Q120 346 109 335V347H132ZM126 318L110 334L112 337L128 321Z",
  cowboy: "M72 290L82 298L92 290V347H62Q60 336 74 334ZM128 290L118 298L108 290V347H138Q140 336 126 334Z",
};
const SHOE_COLORS = { Red: "#dc2626", Green: "#0f9f6e", Black: "#2b2230", Silver: "#aab2c5" };

export const ALL_SHOES = [
  ...SHOES,
  ...Object.entries(SHOE_SHAPES).flatMap(([type, d]) =>
    Object.entries(SHOE_COLORS).map(([color, hex]) => ({
      id: slug(`${color} ${type}`), name: `${color} ${type}`, view: "55 285 90 70", parts: [P(d, hex, "#35205c", 1)],
    }))),
];

const extra = (name, view, parts) => ({ id: slug(name), name, view, parts, back: false });
// Items with "stars" stay locked until the player earns that many stars.
const LOCKED = { crown: 3, cape: 6, "magic-wand": 10, "fairy-wings": 15 };

export const ALL_EXTRAS = [
  ...EXTRAS.map((item) => ({ ...item, stars: LOCKED[item.id] })),
  extra("Nose ring", "70 70 60 45", [P(dot(106, 94, 4), null, "#e0a100", 2)]),
  extra("Kamarband", "60 170 80 50", [P("M79 191Q100 208 121 191", null, "#ffcc4d", 5), P("M90 199v9M100 201v11M110 199v9", null, "#ffcc4d", 3)]),
  extra("Payal", "60 305 80 45", [P("M76 328H90M110 328H124", null, "#c7cddd", 4), P("M77 333h.1M84 334h.1M116 334h.1M123 333h.1", null, "#c7cddd", 4)]),
  extra("Sun hat", "40 0 120 75", [P("M48 46Q100 20 152 46Q100 62 48 46ZM70 40Q72 4 100 4T130 40Z", "#f6d58e", "#a16207")]),
  extra("Beret", "55 5 90 55", [P("M60 44Q58 12 108 14Q150 20 138 40Q100 30 60 44Z", "#dc2626")]),
  extra("Flower lei", "65 125 70 70", [P("M84 138Q100 205 116 138", null, "#f472b6", 10, "0.1 12")]),
];

export const SCENES = [
  { id: "studio", name: "Studio", background: "radial-gradient(circle at 50% 30%, #fff, #e9d5ff 45%, #a78bfa)" },
  { id: "palace", name: "Palace", background: "repeating-linear-gradient(90deg, #fde68a 0 34px, #f59e0b 34px 40px)" },
  { id: "garden", name: "Garden", background: "linear-gradient(#bae6fd 60%, #4ade80 60%)" },
  { id: "beach", name: "Beach", background: "linear-gradient(#7dd3fc 50%, #0ea5e9 50% 68%, #fde68a 68%)" },
  { id: "diwali", name: "Diwali night", background: "radial-gradient(circle, #fbbf24 3px, transparent 5px) 0 0 / 48px 48px, #312e81" },
  { id: "snow", name: "Snow", background: "radial-gradient(circle, #fff 4px, transparent 5px) 0 0 / 36px 36px, #93c5fd" },
  { id: "party", name: "Party", background: "radial-gradient(circle, #fde047 7px, transparent 8px) 0 0 / 60px 70px, #f472b6" },
  { id: "school", name: "School", background: "linear-gradient(#166534 55%, #b45309 55% 60%, #fed7aa 60%)" },
];