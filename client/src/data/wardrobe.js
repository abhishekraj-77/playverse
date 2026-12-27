// Every item is a list of SVG "parts" drawn on the same 200 x 360 canvas.
const GOLD = "#ffcc4d";
const P = (d, fill, stroke, width, dash) => ({ d, fill, stroke, width, dash });
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");

/* ---------- Dresses ---------- */
const TOP = "M75 137Q100 153 125 137L121 190H79Z";
const sleeves = (c) => P("M77 138L63 160L73 167L81 152ZM123 138L137 160L127 167L119 152Z", c);
const skirt = (w, y) => `M79 188H121Q${100 + w - 8} ${y - 60} ${100 + w} ${y}Q100 ${y + 16} ${100 - w} ${y}Q${108 - w} ${y - 60} 79 188Z`;
const hem = (w, y, c, width = 5) => P(`M${100 - w} ${y - 3}Q100 ${y + 13} ${100 + w} ${y - 3}`, null, c, width);
const sparkles = (c, maxY = 300) => {
  const spots = [[88, 215], [112, 225], [99, 245], [76, 262], [124, 258], [100, 280], [82, 295], [118, 298], [100, 165]];
  return P(spots.filter(([, y]) => y <= maxY).map(([x, y]) => `M${x} ${y}h.1`).join(""), null, c, 6);
};
const belt = (c) => P("M79 190H121", null, c, 6);

const frock = (c, trim, w = 46, y = 265) => [sleeves(c), P(TOP, c), P(skirt(w, y), c), hem(w, y, trim), belt(trim), sparkles(trim, y - 15)];
const gown = (c, trim) => [sleeves(trim), P(TOP, c), P(skirt(62, 325), c), P("M92 192L78 328Q100 336 122 328L108 192Z", trim), hem(62, 325, GOLD), belt(GOLD), sparkles("#fff")];
const layered = (c, trim) => [P(TOP, c), P(skirt(58, 310), trim), P(skirt(50, 270), c), P(skirt(40, 232), trim), belt(c), sparkles("#fff")];

const saree = (c, border) => [
  P("M76 138Q100 152 124 138L121 172H79Z", border),
  sleeves(border),
  P(skirt(40, 328), c),
  hem(40, 328, border, 9),
  P("M92 195L86 334M100 195L98 336M108 195L110 334", null, border, 1.5),
  P("M79 188L120 138L134 143L133 245L120 225L118 172L104 198Z", c, border, 3),
  P("M79 190H121", null, border, 5),
  sparkles(border),
];
const lehenga = (c, veil) => [
  sleeves(c), P("M75 137Q100 153 125 137L121 174H79Z", c),
  P(skirt(64, 322), c), hem(64, 322, GOLD, 12), hem(62, 306, veil, 4), sparkles(GOLD),
  P("M118 139L136 142Q142 220 156 290L130 280Q128 200 112 150Z", veil, GOLD, 3),
  P("M79 189H121", null, GOLD, 5),
];

const dress = (name, parts) => ({ id: slug(name), name, parts, view: "30 130 140 215" });

export const DRESSES = [
  { id: "none", name: "Plain", view: "30 130 140 215", parts: [P("M76 138Q100 150 124 138L120 190L136 255H64L80 190Z", "#fff", "#cdb8f0")] },
  dress("Red saree", saree("#d7263d", GOLD)),
  dress("Royal saree", saree("#2b4eb8", GOLD)),
  dress("Green saree", saree("#0f8a5f", "#ffb347")),
  dress("Pink saree", saree("#ec4899", "#fde68a")),
  dress("Purple saree", saree("#6d28d9", "#f9a8d4")),
  dress("Yellow saree", saree("#f5b301", "#c2185b")),
  dress("Bridal lehenga", lehenga("#b3123b", "#f28ba8")),
  dress("Peacock lehenga", lehenga("#0e7c86", "#a78bfa")),
  dress("Mango lehenga", lehenga("#f59e0b", "#ec4899")),
  dress("Lilac lehenga", lehenga("#9f7aea", "#fbcfe8")),
  dress("Rose gown", gown("#e11d74", "#ffc1dd")),
  dress("Ice gown", gown("#38bdf8", "#e0f7ff")),
  dress("Royal gown", gown("#6d28d9", "#c4b5fd")),
  dress("Emerald gown", gown("#047857", "#a7f3d0")),
  dress("Fairy layers", layered("#c084fc", "#f5d0fe")),
  dress("Candy layers", layered("#fb7185", "#fecdd3")),
  dress("Ocean layers", layered("#0ea5e9", "#bae6fd")),
  dress("Party frock", frock("#ff5fa2", "#fff")),
  dress("Sunny frock", frock("#ffc83d", "#ff7a59", 42, 258)),
  dress("Mint frock", frock("#34d399", "#fff", 50, 272)),
  dress("School dress", frock("#1e3a8a", "#f43f5e", 36, 262)),
  dress("Beach dress", frock("#22d3ee", "#fde047", 34, 245)),
  dress("Snow dress", frock("#f8fafc", "#60a5fa", 52, 285)),
];

/* ---------- Hair ---------- */
const cap = "M57 82C52 8 148 8 143 82Q100 30 57 82Z";
const FRONTS = [
  "M59 80C52 10 148 10 141 80Q122 70 112 48Q95 72 59 80Z",
  "M59 80C52 12 148 12 141 80Q138 55 124 54H76Q62 55 59 80Z",
  "M59 90C50 8 150 8 141 90Q138 55 100 40Q62 55 59 90Z",
];
const BACKS = {
  cap,
  long: "M50 80C50 5 150 5 150 80L158 165Q100 190 42 165Z",
  short: "M52 80C52 5 148 5 148 80L150 112Q100 132 50 112Z",
  bob: "M52 75C52 5 148 5 148 75Q165 128 135 124H65Q35 128 52 75Z",
  wavy: "M52 70C55 3 145 3 148 70Q170 100 150 125Q175 155 150 185Q125 170 100 190Q75 170 50 185Q25 155 50 125Q30 100 52 70Z",
  rapunzel: "M52 75C50 5 150 5 148 75Q158 180 165 280Q135 265 120 285Q100 200 80 285Q65 265 35 280Q42 180 52 75Z",
  curly: [[60, 45], [85, 26], [115, 26], [140, 45], [152, 75], [48, 75], [50, 108], [150, 108], [65, 130], [135, 130]].map(([x, y]) => dot(x, y, 21)).join(""),
};
const beads = (x) => [110, 130, 150, 170, 190].map((y) => dot(x, y, 12)).join("");
const ADD = {
  buns: dot(62, 34, 18) + dot(138, 34, 18),
  topbun: dot(100, 22, 22),
  pony: "M138 40Q190 45 172 150Q158 130 150 140Q165 90 135 65Z",
  pigtails: "M55 75Q15 90 28 165Q45 140 60 150Q50 110 68 95ZM145 75Q185 90 172 165Q155 140 140 150Q150 110 132 95Z",
  braid: beads(148),
  braids: beads(52) + beads(148),
};
const HAIR_LIST = [
  ["long", "Long", "long", 0], ["short", "Short", "short", 0], ["bob", "Bob", "bob", 1], ["wavy", "Wavy", "wavy", 2],
  ["curly", "Curly", "curly", 1], ["rapunzel", "Rapunzel", "rapunzel", 2], ["buns", "Buns", "cap", 0, "buns"], ["topbun", "Top bun", "cap", 2, "topbun"],
  ["pony", "Ponytail", "cap", 0, "pony"], ["pigtails", "Pigtails", "cap", 1, "pigtails"], ["braid", "Side braid", "cap", 2, "braid"], ["braids", "Two braids", "cap", 1, "braids"],
  ["juda", "Juda", "short", 2, "topbun"], ["space", "Space buns", "long", 1, "buns"], ["princess", "Princess", "wavy", 0, "topbun"], ["halfup", "Half up", "long", 2, "topbun"],
  ["curlypony", "Curly pony", "curly", 0, "pony"], ["bobbuns", "Bob buns", "bob", 2, "buns"], ["longbraids", "Long braids", "long", 1, "braids"], ["fairy", "Fairy tails", "bob", 0, "pigtails"],
];
export const HAIR_STYLES = HAIR_LIST.map(([id, name, back, front, add]) => ({
  id, name, back: BACKS[back], extra: add ? ADD[add] : "", front: FRONTS[front],
}));

const COLOR_LIST = "Brown:6b3f2a Black:2b2230 Blonde:e8b84a Red:b8432f Purple:7c4dcc Chestnut:8b4a2b Honey:c98a3c Gold:f4c542 Ginger:e2711d Cherry:9f1239 Pink:ec4899 Rose:fb7185 Lilac:b794f6 Blue:2563eb Sky:38bdf8 Teal:0d9488 Green:16a34a Silver:a8b0bd Snow:e9e4f0 Plum:581c5f";
export const HAIR_COLORS = COLOR_LIST.split(" ").map((entry) => {
  const [name, hex] = entry.split(":");
  return { id: name.toLowerCase(), name, color: `#${hex}` };
});

/* ---------- Shoes: 5 styles x 4 colours ---------- */
const SHOE_SHAPES = {
  flats: "M65 340Q78 345 91 335V347H68Q65 346 65 340ZM135 340Q122 345 109 335V347H132Q135 346 135 340Z",
  sneakers: "M63 340Q64 328 81 328H92V347H66Q63 346 63 340ZM137 340Q136 328 119 328H108V347H134Q137 346 137 340Z",
  boots: "M72 295H92V347H68Q62 346 63 338L72 331ZM128 295H108V347H132Q138 346 137 338L128 331Z",
  heels: "M66 342L90 330V350H86V342L74 347H66ZM134 342L110 330V350H114V342L126 347H134Z",
  juttis: "M60 334Q68 346 91 336V347H70Q62 345 60 334ZM140 334Q132 346 109 336V347H130Q138 345 140 334Z",
};
const SHOE_COLORS = { Pink: "#e0447c", Blue: "#2f7de1", Gold: "#d99a00", Purple: "#7c3aed" };
export const SHOES = [
  { id: "none", name: "None", parts: [] },
  ...Object.entries(SHOE_SHAPES).flatMap(([type, d]) =>
    Object.entries(SHOE_COLORS).map(([color, hex]) => ({
      id: slug(`${color} ${type}`), name: `${color} ${type}`, view: "55 290 90 65", parts: [P(d, hex, "#35205c", 1)],
    }))),
];

/* ---------- Accessories ---------- */
const extra = (name, view, parts, back = false) => ({ id: slug(name), name, view, parts, back });
const HEAD = "55 0 90 70";
const FACE = "60 50 80 60";
const NECK = "70 125 60 60";
export const EXTRAS = [
  extra("Crown", HEAD, [P("M72 38L68 10L86 24L100 4L114 24L132 10L128 38Z", GOLD, "#b77f00")]),
  extra("Tiara", HEAD, [P("M70 40Q100 22 130 40L112 30L100 14L88 30Z", "#e5e7eb", "#8b93a7"), P(dot(100, 26, 3), "#ec4899")]),
  extra("Flower crown", HEAD, [70, 85, 100, 115, 130].map((x, i) => P(dot(x, i % 4 ? 30 : 38, 8), i % 2 ? "#fde047" : "#f472b6", "#fff"))),
  extra("Bow", HEAD, [P("M100 28L76 14V42ZM100 28L124 14V42Z", "#f43f5e"), P(dot(100, 28, 6), "#be123c")]),
  extra("Hair band", HEAD, [P("M62 60Q100 8 138 60", null, "#14b8a6", 6)]),
  extra("Glasses", FACE, [P(dot(85, 80, 11) + dot(115, 80, 11) + "M96 78h8", null, "#35205c", 3)]),
  extra("Sunglasses", FACE, [P("M72 73H97Q96 93 84 92Q73 91 72 73ZM103 73H128Q127 91 116 92Q104 93 103 73Z", "#1f1533"), P("M96 76H104", null, "#1f1533", 3)]),
  extra("Bindi", FACE, [P(dot(100, 64, 4), "#d7263d", GOLD, 1)]),
  extra("Maang tikka", FACE, [P("M100 32V58", null, GOLD, 2, "1 4"), P(dot(100, 62, 5), GOLD, "#d7263d")]),
  extra("Jhumka", FACE, [P("M54 100Q61 86 68 100ZM132 100Q139 86 146 100Z", GOLD, "#b77f00")]),
  extra("Pearl earrings", FACE, [P(dot(61, 96, 5) + dot(139, 96, 5), "#fff", "#b9a7d9")]),
  extra("Gold necklace", NECK, [P("M88 139Q100 172 112 139", null, "#e0a100", 4)]),
  extra("Pearls", NECK, [P("M87 138Q100 165 113 138", null, "#fff", 6, "0.1 7")]),
  extra("Heart pendant", NECK, [P("M89 139L100 157L111 139", null, GOLD, 2), P("M100 168L93 160Q94 153 100 158Q106 153 107 160Z", "#f43f5e")]),
  extra("Bangles", "35 185 130 60", [P("M52 208l14 4M50 215l14 4M148 208l-14 4M150 215l-14 4", null, "#e11d74", 4)]),
  extra("Handbag", "125 212 46 62", [P("M139 240C139 216 157 216 157 240", null, "#35205c", 3), P("M134 238H162L166 268H130Z", "#2fc4a8", "#35205c")]),
  extra("Magic wand", "20 160 60 80", [P("M52 228L40 180", null, "#a855f7", 5), P("M40 164L45 175L57 176L48 184L51 196L40 189L29 196L32 184L23 176L35 175Z", GOLD)]),
  extra("Balloon", "135 40 60 190", [P("M148 225Q170 180 165 115", null, "#35205c", 1.5), P("M165 55C200 55 195 110 165 118C135 110 130 55 165 55Z", "#fb7185")]),
  extra("Flower", "55 30 45 45", [P([[70, 42], [78, 50], [70, 58], [62, 50]].map(([x, y]) => dot(x, y, 7)).join(""), "#fff", "#f472b6"), P(dot(70, 50, 5), "#facc15")]),
  extra("Fairy wings", "0 90 200 180", [P("M90 160C20 60 0 160 60 185C10 210 40 280 95 195ZM110 160C180 60 200 160 140 185C190 210 160 280 105 195Z", "#a5f3fccc", "#8b5cf6")], true),
  extra("Cape", "20 130 160 210", [P("M80 140H120L170 310Q100 345 30 310Z", "#be123c", GOLD, 4)], true),
];

/* ---------- Ready-made combinations ---------- */
const LOOK_LIST = [
  ["Indian bride", "bridal-lehenga", "juda", "black", "gold-juttis", "maang-tikka jhumka gold-necklace bangles bindi"],
  ["Diwali", "red-saree", "braid", "black", "gold-juttis", "bindi jhumka bangles"],
  ["Wedding guest", "royal-saree", "juda", "brown", "gold-heels", "pearls pearl-earrings bindi"],
  ["Navratri", "mango-lehenga", "braids", "black", "pink-juttis", "jhumka bangles bindi"],
  ["Puja day", "yellow-saree", "long", "brown", "gold-flats", "flower bindi bangles"],
  ["Teej", "green-saree", "braid", "chestnut", "gold-juttis", "maang-tikka jhumka"],
  ["Sangeet", "peacock-lehenga", "halfup", "plum", "purple-heels", "gold-necklace jhumka"],
  ["Festival", "pink-saree", "wavy", "black", "pink-heels", "pearls bangles"],
  ["Queen", "royal-gown", "rapunzel", "gold", "purple-heels", "crown cape gold-necklace"],
  ["Snow queen", "ice-gown", "longbraids", "snow", "blue-heels", "tiara pearls"],
  ["Princess", "rose-gown", "princess", "honey", "pink-heels", "tiara heart-pendant"],
  ["Fairy", "fairy-layers", "curly", "lilac", "purple-flats", "fairy-wings magic-wand flower-crown"],
  ["Mermaid", "ocean-layers", "wavy", "teal", "blue-flats", "flower pearls"],
  ["Birthday", "candy-layers", "space", "rose", "pink-flats", "balloon bow"],
  ["Party", "party-frock", "pony", "red", "pink-heels", "hair-band handbag"],
  ["Summer", "sunny-frock", "pigtails", "ginger", "gold-flats", "sunglasses handbag"],
  ["School", "school-dress", "braids", "brown", "blue-sneakers", "glasses"],
  ["Beach", "beach-dress", "bob", "blonde", "gold-flats", "sunglasses flower"],
  ["Winter", "snow-dress", "bobbuns", "silver", "blue-boots", "tiara"],
  ["Garden", "mint-frock", "fairy", "cherry", "purple-sneakers", "flower-crown"],
];
export const LOOKS = LOOK_LIST.map(([name, d, hair, color, shoes, extras]) => ({
  id: slug(name), name, look: { dress: d, hair, color, shoes, extras: extras.split(" ") },
}));