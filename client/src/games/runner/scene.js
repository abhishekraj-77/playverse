import Phaser from "phaser";

const W = 400, H = 640, HORIZON = 190, GROUND = 540, LANE = 110, FAR = 24;
const BEST_KEY = "playverse-runner-best";
const WORLDS = [
  { name: "Jungle", sky: 0x8fd3ff, land: 0x3f9b4f, road: 0xc9975b, deco: 0x166534 },
  { name: "Snow Land", sky: 0xb9d4f5, land: 0xf1f5f9, road: 0x93a9c9, deco: 0x0f766e },
  { name: "Candy City", sky: 0xfbcfe8, land: 0xc084fc, road: 0xfde68a, deco: 0xec4899 },
  { name: "Desert", sky: 0xfed7aa, land: 0xe8b86a, road: 0xa16207, deco: 0x15803d },
  { name: "Night Sky", sky: 0x1e1b4b, land: 0x312e81, road: 0x64748b, deco: 0xfde047 },
];
const MISSIONS = [
  { key: "coins", text: "Collect coins", goal: 8 },
  { key: "jumps", text: "Jump over logs", goal: 3 },
  { key: "slides", text: "Slide under bars", goal: 3 },
  { key: "meters", text: "Run metres", goal: 120 },
];

export default class RunScene extends Phaser.Scene {
  constructor() {
    super("run");
  }

  create() {
    this.g = this.add.graphics();
    const style = { fontFamily: "Trebuchet MS", fontSize: "20px", fontStyle: "bold", color: "#fff", stroke: "#35205c", strokeThickness: 5, align: "center" };
    this.hud = this.add.text(12, 10, "", { ...style, align: "left" });
    this.banner = this.add.text(W / 2, 130, "", style).setOrigin(0.5);

    const keys = { LEFT: "left", RIGHT: "right", UP: "jump", DOWN: "slide", SPACE: "jump" };
    Object.entries(keys).forEach(([key, act]) => this.input.keyboard.on(`keydown-${key}`, () => this.act(act)));

    // Swipe on the screen
    this.input.on("pointerup", (p) => {
      const dx = p.upX - p.downX;
      const dy = p.upY - p.downY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) this.act("tap");
      else if (Math.abs(dx) > Math.abs(dy)) this.act(dx < 0 ? "left" : "right");
      else this.act(dy < 0 ? "jump" : "slide");
    });

    this.game.events.on("act", this.act, this);
    this.events.once("destroy", () => this.game.events.off("act", this.act, this));
    this.reset();
    this.state = "ready";
    this.banner.setText("Tap to start!\nSwipe or use arrow keys");
  }

  reset() {
    this.lane = 0;
    this.x = 0;
    this.jump = 0;
    this.slide = 0;
    this.items = [];
    this.meters = 0;
    this.coins = 0;
    this.level = 1;
    this.speed = 7;
    this.nextRow = 6;
    this.power = { magnet: 0, shield: 0, double: 0 };
    this.world = Phaser.Utils.Array.GetRandom(WORLDS);
    this.newMission();
  }

  // Missions are random and grow with the level, so every run is different
  newMission() {
    const m = Phaser.Utils.Array.GetRandom(MISSIONS);
    this.mission = { ...m, goal: Math.round(m.goal * (1 + (this.level - 1) * 0.3)), done: 0 };
  }

  progress(key, amount = 1) {
    if (this.mission.key !== key) return;
    this.mission.done += amount;
    if (this.mission.done < this.mission.goal) return;
    this.level += 1;
    this.coins += 10;
    this.speed = Math.min(15, this.speed + 0.7);
    this.world = Phaser.Utils.Array.GetRandom(WORLDS.filter((w) => w !== this.world));
    this.newMission();
    this.flash(`Level ${this.level}!\nWelcome to ${this.world.name}`);
  }

  flash(text) {
    this.banner.setText(text);
    this.time.delayedCall(1600, () => this.state === "run" && this.banner.setText(""));
  }

  act(action) {
    if (this.state !== "run") {
      if (this.state === "over" && this.time.now < this.overAt + 700) return;
      this.reset();
      this.state = "run";
      this.flash(`${this.world.name}\nGo!`);
      return;
    }
    if (action === "left") this.lane = Math.max(-1, this.lane - 1);
    if (action === "right") this.lane = Math.min(1, this.lane + 1);
    if (action === "jump" && this.jump <= 0) {
      this.jump = 0.75;
      this.slide = 0;
    }
    if (action === "slide") {
      this.slide = 0.75;
      this.jump = 0;
    }
  }

  // A random row: at least one lane is always free of walls
  addRow() {
    const lanes = Phaser.Utils.Array.Shuffle([-1, 0, 1]);
    const hard = Phaser.Math.Between(1, this.level > 2 ? 2 : 1);
    lanes.slice(0, hard).forEach((lane) =>
      this.items.push({ lane, d: FAR, type: Phaser.Utils.Array.GetRandom(["wall", "log", "bar"]) }));
    const free = lanes[2];
    if (Math.random() < 0.08) {
      this.items.push({ lane: free, d: FAR, type: Phaser.Utils.Array.GetRandom(["magnet", "shield", "double"]) });
    } else {
      for (let i = 0; i < 3; i++) this.items.push({ lane: free, d: FAR + i * 1.2, type: "coin" });
    }
  }

  update(_, delta) {
    const dt = Math.min(delta, 50) / 1000;
    if (this.state === "run") this.step(dt);
    this.x += (this.lane - this.x) * Math.min(1, dt * 14);
    this.draw();
  }

  step(dt) {
    const move = this.speed * dt;
    this.meters += move;
    this.progress("meters", move);
    this.jump -= dt;
    this.slide -= dt;
    Object.keys(this.power).forEach((k) => (this.power[k] -= dt));

    this.nextRow -= move;
    if (this.nextRow <= 0) {
      this.addRow();
      this.nextRow = Math.max(7, this.speed * 0.95);
    }

    for (const item of this.items) {
      if (this.state !== "run") break;
      const before = item.d;
      item.d -= move;
      if (item.type === "coin" && this.power.magnet > 0 && item.d < 5) item.lane = this.lane;
      if (before > 0 && item.d <= 0 && item.lane === this.lane) this.touch(item);
    }
    this.items = this.items.filter((i) => i.d > -2 && !i.gone);
  }

  touch(item) {
    if (item.type === "coin") {
      item.gone = true;
      this.coins += this.power.double > 0 ? 2 : 1;
      this.progress("coins");
      return;
    }
    if (item.type in this.power) {
      item.gone = true;
      this.power[item.type] = 8;
      this.flash({ magnet: "Coin magnet!", shield: "Shield!", double: "Double coins!" }[item.type]);
      return;
    }
    if (item.type === "log" && this.jump > 0) return this.progress("jumps");
    if (item.type === "bar" && this.slide > 0) return this.progress("slides");
    if (this.power.shield > 0) {
      item.gone = true;
      this.power.shield = 0;
      return;
    }
    this.gameOver();
  }

  gameOver() {
    this.state = "over";
    this.overAt = this.time.now;
    let best = 0;
    try {
      best = Number(localStorage.getItem(BEST_KEY)) || 0;
      localStorage.setItem(BEST_KEY, Math.max(best, Math.floor(this.meters)));
    } catch {
      // Saving can be blocked; the game still works
    }
    this.banner.setText(`Oops! Well run!\n${Math.floor(this.meters)} m, ${this.coins} coins\nBest: ${Math.max(best, Math.floor(this.meters))} m\nTap to play again`);
  }

  // Far things are small and near the horizon
  point(lane, d) {
    const s = 6 / (6 + Math.max(d, -1.5));
    return { x: W / 2 + lane * LANE * s, y: HORIZON + (GROUND - HORIZON) * s, s };
  }

  draw() {
    const g = this.g.clear();
    const w = this.world;
    g.fillStyle(w.sky).fillRect(0, 0, W, H);
    g.fillStyle(w.land).fillRect(0, HORIZON, W, H - HORIZON);

    const a = this.point(-1.6, FAR), b = this.point(1.6, FAR), c = this.point(1.6, -1.4), d = this.point(-1.6, -1.4);
    g.fillStyle(w.road).fillPoints([a, b, c, d], true);
    g.lineStyle(3, 0xffffff, 0.6);
    for (const lane of [-0.5, 0.5]) {
      for (let z = 3 - (this.meters % 3) - 1; z < FAR; z += 3) {
        const p = this.point(lane, z), q = this.point(lane, z + 1.4);
        g.lineBetween(p.x, p.y, q.x, q.y);
      }
    }
    for (let z = 6 - (this.meters % 6); z < FAR; z += 6) {
      for (const side of [-2.4, 2.4]) {
        const p = this.point(side, z);
        g.fillStyle(w.deco).fillCircle(p.x, p.y - 70 * p.s, 34 * p.s);
        g.fillStyle(0x78350f).fillRect(p.x - 6 * p.s, p.y - 45 * p.s, 12 * p.s, 45 * p.s);
      }
    }

    const sorted = [...this.items].sort((m, n) => n.d - m.d);
    sorted.filter((i) => i.d > 0).forEach((i) => this.drawItem(g, i));
    this.drawRunner(g);
    sorted.filter((i) => i.d <= 0).forEach((i) => this.drawItem(g, i));

    const powers = Object.keys(this.power).filter((k) => this.power[k] > 0).join(" + ");
    this.hud.setText(`${Math.floor(this.meters)} m    🪙 ${this.coins}    Level ${this.level}\n${this.mission.text}: ${Math.floor(this.mission.done)}/${this.mission.goal}\n${powers}`);
  }

  drawItem(g, item) {
    const { x, y, s } = this.point(item.lane, item.d);
    const box = (dx, dy, bw, bh, color) => g.fillStyle(color).fillRoundedRect(x + dx * s, y + dy * s, bw * s, bh * s, 8 * s);
    if (item.type === "wall") {
      box(-44, -130, 88, 130, 0x6b7280);
      box(-32, -112, 64, 20, 0x9ca3af);
    } else if (item.type === "log") {
      box(-48, -34, 96, 34, 0x8b4513);
      g.fillStyle(0xd9a066).fillCircle(x + 36 * s, y - 17 * s, 12 * s);
    } else if (item.type === "bar") {
      box(-50, -130, 12, 130, 0x475569);
      box(38, -130, 12, 130, 0x475569);
      box(-50, -130, 100, 55, 0xef4444);
    } else {
      const color = { coin: 0xffd23f, magnet: 0xef4444, shield: 0x38bdf8, double: 0x22c55e }[item.type];
      g.fillStyle(color).fillCircle(x, y - 45 * s, (item.type === "coin" ? 17 : 26) * s);
      g.lineStyle(4 * s, 0xffffff).strokeCircle(x, y - 45 * s, (item.type === "coin" ? 10 : 18) * s);
    }
  }

  drawRunner(g) {
    const x = W / 2 + this.x * LANE;
    const up = this.jump > 0 ? Math.sin((1 - this.jump / 0.75) * Math.PI) * 110 : 0;
    const y = GROUND - up;
    const low = this.slide > 0;
    const swing = this.state === "run" && up === 0 ? Math.sin(this.meters * 3) * 14 : 0;
    g.fillStyle(0x000000, 0.25).fillEllipse(x, GROUND, 60, 14);

    if (low) {
      g.fillStyle(0xec4899).fillRoundedRect(x - 32, y - 40, 64, 34, 14);
      g.fillStyle(0x6b3f2a).fillCircle(x, y - 46, 20);
    } else {
      g.lineStyle(13, 0x1e3a8a).lineBetween(x - 10, y - 45, x - 14, y - swing - 6).lineBetween(x + 10, y - 45, x + 14, y + swing - 6);
      g.lineStyle(10, 0xf4c59f).lineBetween(x - 20, y - 88, x - 36, y - 60 + swing).lineBetween(x + 20, y - 88, x + 36, y - 60 - swing);
      g.fillStyle(0xec4899).fillRoundedRect(x - 24, y - 98, 48, 58, 16);
      g.fillStyle(0xf4c59f).fillCircle(x, y - 116, 23);
      g.fillStyle(0x6b3f2a).fillCircle(x, y - 122, 23).fillCircle(x, y - 96, 10);
    }
    if (this.power.shield > 0) g.lineStyle(5, 0x38bdf8, 0.8).strokeCircle(x, y - (low ? 35 : 75), low ? 50 : 82);
  }
}