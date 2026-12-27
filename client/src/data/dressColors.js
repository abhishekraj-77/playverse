const LIST = "Red:d7263d Maroon:8e1537 Pink:ec4899 Peach:fb923c Orange:ea580c Yellow:f5b301 Lime:84cc16 Green:16a34a Emerald:047857 Teal:0d9488 Sky:38bdf8 Blue:2563eb Navy:1e3a8a Purple:7c3aed Lilac:b794f6 Magenta:c026d3 Brown:92512f Black:2b2230 Grey:8b93a7 White:f8fafc";

export const DRESS_COLORS = [
  { id: "original", name: "Original" },
  ...LIST.split(" ").map((entry) => {
    const [name, hex] = entry.split(":");
    return { id: name.toLowerCase(), name, color: `#${hex}` };
  }),
];

// Returns a copy of the dress with its main colour changed. Borders stay the same.
export function recolorDress(dress, colorId) {
  const chosen = DRESS_COLORS.find((item) => item.id === colorId);
  if (!chosen || !chosen.color) return dress;

  const skirt = dress.parts.find((part) => part.d.startsWith("M79 188H121"));
  const main = dress.id.endsWith("layers") || !skirt ? dress.parts[0].fill : skirt.fill;

  return {
    ...dress,
    parts: dress.parts.map((part) =>
      part.fill === main ? { ...part, fill: chosen.color } : part
    ),
  };
}