import RunScene from "./scene";

const FRAMES = 12;

// A thick line with round ends, used for arms and legs
function limb(c, points, width, color) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}

function oval(c, x, y, rx, ry, color, turn = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  c.fill();
}

function shade(c, x1, x2, light, dark) {
  const g = c.createLinearGradient(x1, 0, x2, 0);
  g.addColorStop(0, dark);
  g.addColorStop(0.45, light);
  g.addColorStop(1, dark);
  return g;
}

// The girl seen from behind. "kick" (0 to 1) says how high each heel is.
function drawGirl(c, leftKick, rightKick, swing, sway, arms) {
  [[-1, leftKick], [1, rightKick]].forEach(([side, kick]) => {
    const hip = [70 + side * 11, 116];
    const knee = [70 + side * 13, 148 - kick * 10];
    const foot = [70 + side * 12, 182 - kick * 46];
    limb(c, [hip, knee], 17, "#1e3a8a");
    limb(c, [knee, foot], 13, "#2b4fb0");
    oval(c, foot[0], foot[1] + 4, 10, 8 + kick * 3, "#f8fafc");
    oval(c, foot[0], foot[1] + 7 + kick * 3, 8, 3 + kick * 2, "#ec4899");
  });

  [[-1, swing], [1, -swing]].forEach(([side, move]) => {
    const shoulder = [70 + side * 24, 72];
    const elbow = arms ? [70 + side * 46, 52] : [70 + side * 37, 94 + move * 9];
    const hand = arms ? [70 + side * 52, 22] : [70 + side * 36, 112 + move * 22];
    limb(c, [shoulder, elbow], 12, "#db2777");
    limb(c, [elbow, hand], 9, "#e9b08a");
    oval(c, hand[0], hand[1], 6, 6, "#f4c59f");
  });

  // Top and shorts
  c.fillStyle = shade(c, 42, 98, "#f472b6", "#be185d");
  c.beginPath();
  c.moveTo(46, 68);
  c.quadraticCurveTo(70, 56, 94, 68);
  c.lineTo(84, 108);
  c.lineTo(56, 108);
  c.fill();
  c.fillStyle = shade(c, 52, 88, "#3b82f6", "#1e3a8a");
  c.beginPath();
  c.roundRect(54, 104, 32, 22, 9);
  c.fill();

  // Backpack with straps
  limb(c, [[55, 66], [58, 88]], 5, "#5b21b6");
  limb(c, [[85, 66], [82, 88]], 5, "#5b21b6");
  c.fillStyle = shade(c, 52, 88, "#a78bfa", "#6d28d9");
  c.beginPath();
  c.roundRect(52, 74, 36, 36, 12);
  c.fill();
  limb(c, [[60, 96], [80, 96]], 4, "#ddd6fe");

  // Neck, head, hair and ponytail
  limb(c, [[70, 54], [70, 66]], 11, "#e9b08a");
  oval(c, 45, 40, 5, 7, "#f4c59f");
  oval(c, 95, 40, 5, 7, "#f4c59f");
  oval(c, 70, 36, 26, 28, "#4a2a1d");
  oval(c, 62, 26, 9, 14, "#6b3f2a", 0.5);
  limb(c, [[70, 34], [70 + sway * 6, 62], [70 + sway * 15, 86]], 17, "#4a2a1d");
  limb(c, [[68, 40], [68 + sway * 7, 66], [69 + sway * 14, 84]], 4, "#6b3f2a");
  oval(c, 70, 38, 11, 6, "#fde047");
}

function makeGirl(scene) {
  const make = (key, draw) => {
    if (scene.textures.exists(key)) return;
    const canvas = scene.textures.createCanvas(key, 140, 200);
    draw(canvas.context);
    canvas.refresh();
  };
  for (let i = 0; i < FRAMES; i++) {
    const t = (i / FRAMES) * Math.PI * 2;
    make(`girl${i}`, (c) => drawGirl(c, Math.max(0, Math.sin(t)), Math.max(0, -Math.sin(t)), Math.sin(t), Math.sin(t)));
  }
  make("girlJump", (c) => drawGirl(c, 0.7, 0.9, 0, 0.3, true));
  make("girlSlide", (c) => {
    limb(c, [[38, 184], [102, 184]], 20, "#1e3a8a");
    oval(c, 30, 186, 11, 9, "#f8fafc");
    oval(c, 110, 186, 11, 9, "#f8fafc");
    limb(c, [[44, 160], [24, 180]], 10, "#e9b08a");
    limb(c, [[96, 160], [116, 180]], 10, "#e9b08a");
    oval(c, 70, 168, 32, 24, "#db2777");
    oval(c, 70, 170, 18, 17, "#8b5cf6");
    oval(c, 70, 140, 24, 24, "#4a2a1d");
    limb(c, [[70, 140], [82, 164]], 14, "#4a2a1d");
    oval(c, 72, 143, 10, 6, "#fde047");
  });
}

// Same game as before, with a new animated runner
export default class GirlScene extends RunScene {
  create() {
    super.create();
    makeGirl(this);
  }

  draw(dt) {
    super.draw(dt);
    if (!this.textures.exists("girlSlide")) return;
    const frame = Math.floor(this.meters * 4.5) % FRAMES;
    let pose = `girl${frame}`;
    if (this.slide > 0) pose = "girlSlide";
    else if (this.jump > 0) pose = "girlJump";
    this.player.setTexture(pose);
    // A small bounce with every step
    if (pose === `girl${frame}`) this.player.y -= Math.abs(Math.sin((frame / FRAMES) * Math.PI * 2)) * 6;
  }
}