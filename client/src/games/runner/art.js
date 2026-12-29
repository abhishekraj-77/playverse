// Every picture is drawn ONCE and saved as a texture. Moving a picture is much faster than redrawing it.
export function makeArt(scene) {
  const make = (key, w, h, draw) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ add: false });
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };
  const box = (g, color, x, y, w, h, r = 8) => g.fillStyle(color).fillRoundedRect(x, y, w, h, r);
  const dot = (g, color, x, y, r, alpha = 1) => g.fillStyle(color, alpha).fillCircle(x, y, r);

  make("wall", 96, 136, (g) => {
    box(g, 0x4b5563, 0, 6, 96, 130, 16);
    box(g, 0x9ca3af, 0, 0, 96, 124, 16);
    [[8, 14, 38], [52, 14, 36], [8, 48, 22], [36, 48, 52], [8, 84, 46], [60, 84, 28]].forEach(([x, y, w]) => box(g, 0xd1d5db, x, y, w, 28));
  });
  make("log", 110, 52, (g) => {
    box(g, 0x5b2c0f, 0, 6, 110, 46, 22);
    box(g, 0x9a5a24, 0, 0, 110, 44, 22);
    box(g, 0xb9762f, 12, 8, 66, 8, 4);
    dot(g, 0xf0c27b, 87, 22, 19);
    dot(g, 0x9a5a24, 87, 22, 11);
    dot(g, 0xf0c27b, 87, 22, 5);
  });
  make("bar", 112, 136, (g) => {
    box(g, 0x334155, 2, 0, 12, 136, 6);
    box(g, 0x334155, 98, 0, 12, 136, 6);
    box(g, 0xef4444, 0, 8, 112, 54, 12);
    g.fillStyle(0xffffff);
    for (let x = 10; x < 96; x += 28) g.fillTriangle(x, 18, x + 16, 18, x + 8, 50);
  });
  make("coin", 44, 44, (g) => {
    dot(g, 0xb45309, 22, 22, 22);
    dot(g, 0xffd23f, 22, 21, 19);
    dot(g, 0xfff1a8, 22, 21, 12);
    box(g, 0xf59e0b, 19, 12, 6, 19, 3);
  });
  [["magnet", 0xef4444, "M"], ["shield", 0x0ea5e9, "S"], ["double", 0x16a34a, "2"]].forEach(([key, color, letter]) => {
    if (scene.textures.exists(key)) return;
    const circle = scene.make.graphics({ add: false });
    dot(circle, 0xffffff, 32, 32, 32);
    dot(circle, color, 32, 32, 26);
    const text = scene.make.text({ text: letter, style: { fontSize: "34px", fontStyle: "bold", color: "#fff" }, add: false }).setOrigin(0.5);
    const canvas = scene.textures.createCanvas(key, 64, 64);
    circle.generateTexture(`${key}-bg`, 64, 64);
    canvas.context.drawImage(scene.textures.get(`${key}-bg`).getSourceImage(), 0, 0);
    canvas.context.drawImage(text.canvas, 32 - text.width / 2, 32 - text.height / 2);
    canvas.refresh();
    circle.destroy();
    text.destroy();
  });
  make("tree", 110, 150, (g) => {
    box(g, 0x7c4a21, 47, 80, 16, 70);
    dot(g, 0xffffff, 55, 55, 50);
    dot(g, 0xffffff, 28, 80, 28);
    dot(g, 0xffffff, 82, 80, 28);
  });
  make("cloud", 120, 60, (g) => {
    dot(g, 0xffffff, 35, 38, 22);
    dot(g, 0xffffff, 62, 28, 28);
    dot(g, 0xffffff, 90, 40, 20);
    box(g, 0xffffff, 30, 36, 66, 24, 12);
  });

  // Runner seen from behind: two running poses, a jump and a slide
  [["run0", 18, -6], ["run1", -6, 18], ["jump", 14, 14]].forEach(([key, left, right]) =>
    make(key, 100, 160, (g) => {
      const leg = (x, lift) => {
        box(g, 0x1e3a8a, x, 98, 15, 44 - Math.max(lift, 0), 7);
        box(g, 0xffffff, x - 2, 138 - Math.max(lift, 0), 19, 13, 6);
      };
      leg(33, left);
      leg(52, right);
      box(g, 0xf4c59f, 14, 62 + (key === "jump" ? -30 : left / 2), 13, 40, 6);
      box(g, 0xf4c59f, 73, 62 + (key === "jump" ? -30 : right / 2), 13, 40, 6);
      box(g, 0xec4899, 25, 56, 50, 52, 18);
      box(g, 0x7c3aed, 33, 66, 34, 32, 10);
      box(g, 0xa78bfa, 38, 80, 24, 12, 6);
      dot(g, 0x5b3423, 50, 32, 27);
      box(g, 0x5b3423, 39, 40, 22, 36, 11);
      dot(g, 0xfde047, 50, 48, 6);
    }));
  make("slide", 100, 70, (g) => {
    box(g, 0x1e3a8a, 10, 46, 80, 20, 10);
    box(g, 0xec4899, 18, 22, 64, 36, 16);
    dot(g, 0x5b3423, 50, 24, 23);
    dot(g, 0xfde047, 50, 38, 5);
  });
}