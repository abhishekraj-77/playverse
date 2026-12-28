const P = (d, fill, stroke, width) => ({ d, fill, stroke, width });
const colors = (shape) => (list) =>
  list.split(" ").map((entry) => {
    const [name, hex] = entry.split(":");
    return { id: name.toLowerCase(), name, color: `#${hex}`, parts: shape(`#${hex}`) };
  });

// Makeup is drawn on top of the doll's face
export const MAKEUP = {
  lips: colors((c) => [P("M90 100Q100 103 110 100Q100 114 90 100Z", c)])("Red:d7263d Pink:ff4f9a Coral:ff7a59 Plum:7b2d6b"),
  eyeshadow: colors((c) => [P("M75 72Q85 62 95 72Q85 68 75 72ZM105 72Q115 62 125 72Q115 68 105 72Z", c, c, 4)])("Blue:3b82f6 Purple:8b5cf6 Gold:eab308 Green:10b981"),
  blush: colors((c) => [P("M66 96a8 6 0 1 0 16 0a8 6 0 1 0-16 0ZM118 96a8 6 0 1 0 16 0a8 6 0 1 0-16 0Z", `${c}99`)])("Rose:f43f5e Peach:fb923c Berry:be185d"),
  nails: colors((c) => [P("M49 232h.1M57 234h.1M143 234h.1M151 232h.1", undefined, c, 7)])("Red:e11d48 Pink:ec4899 Blue:2563eb Gold:eab308"),
  bindi: colors((c) => [P("M96 64a4 4 0 1 0 8 0a4 4 0 1 0-8 0Z", c)])("Red:d7263d Maroon:7f1d3a Green:047857"),
};

export const LABELS = { dress: "Dress", hair: "Hair", shoes: "Shoes", jewel: "Jewellery", lips: "Lipstick", eyeshadow: "Eyeshadow", blush: "Blush", nails: "Nails", bindi: "Bindi" };
export const FACE_TOOLS = ["lips", "eyeshadow", "blush", "bindi"];

// choices: the right answer is always the FIRST one. The game shuffles them.
export const LEVELS = [
  { name: "School day", scene: "classroom", choices: {
    dress: ["school-dress", "party-frock", "sunny-frock", "beach-dress"],
    hair: ["braids", "buns", "long", "pony"],
    shoes: ["blue-sneakers", "pink-heels", "purple-boots", "gold-flats"],
    lips: ["pink", "red", "plum", "coral"] } },
  { name: "Birthday party", scene: "party", choices: {
    dress: ["candy-layers", "fairy-layers", "ocean-layers", "rose-gown"],
    hair: ["space", "curly", "pigtails", "wavy"],
    jewel: ["bow", "crown", "glasses", "flower-crown"],
    shoes: ["pink-flats", "blue-flats", "gold-heels", "purple-sneakers"],
    lips: ["coral", "red", "pink", "plum"],
    eyeshadow: ["purple", "blue", "gold", "green"],
    blush: ["peach", "rose", "berry"] } },
  { name: "Shaadi", scene: "wedding", choices: {
    dress: ["bridal-lehenga", "red-saree", "mango-lehenga", "pink-saree"],
    hair: ["gajra-juda", "juda", "south-indian-braid", "long"],
    jewel: ["jhumka", "pearl-earrings", "nose-ring", "tiara"],
    shoes: ["gold-juttis", "pink-juttis", "gold-heels", "red-kolhapuri"],
    lips: ["red", "pink", "coral", "plum"],
    eyeshadow: ["gold", "green", "purple", "blue"],
    blush: ["rose", "peach", "berry"],
    nails: ["red", "pink", "blue", "gold"],
    bindi: ["maroon", "red", "green"] } },
];