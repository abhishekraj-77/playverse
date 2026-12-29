import Phaser from "phaser";
import { makeArt } from "./art";

const W = 400, H = 640, HORIZON = 200, GROUND = 555, LANE = 112, FAR = 26, JUMP = 0.68, SLIDE = 0.65;
const BEST_KEY = "playverse-runner-best";
const WORLDS = [
  { name: "Jungle", sky: [0x38bdf8, 0xe0f7ff], land: 0x2f9e58, road: 0xd9a86c, edge: 0x7c4a21, deco: 0x15803d },
  { name: "Snow Land", sky: [0x7aa7e8, 0xf0f7ff], land: 0xeef6ff, road: 0x8fa8cf, edge: 0xffffff, deco: 0x2dd4bf },
  { name: "Candy City", sky: [0xc084fc, 0xffe4f3], land: 0xf472b6, road: 0xfff1b8, edge: 0x8b5cf6, deco: 0xc026d3 },
  { name: "Sunset Desert", sky: [0xf97316, 0xfde68a], land: 0xe9a84c, road: 0xa8652a, edge: 0x6b3410, deco: 0x3f8f3f },
  { name: "Night Sky", sky: [0x0f0c29, 0x4c3a9e], land: 0x221c55, road: 0x55607a, edge: 0x22d3ee, deco: 0x7c6cf0 },
];
const MISSIONS = [
  { key: "coins", text: "Collect coins", goal: 8 },
  { key: "jumps", text: "Jump over logs", goal: 3 },
  { key: "slides", text: "Slide under bars", goal: 3 },
  { key: "meters", text: "Run metres", goal: 120 },
];
const TEXT = { fontFamily: "Trebuchet MS, Arial, sans-serif", fontStyle: "bold", color: "#ffffff", stroke: "#35205c", strokeThickness: 5, align: "center" };

export default class RunScene extends Phaser.Scene {
  constructor() {
    super("run");
  }

  create() {
    makeArt(this);
    this.back = this.add.graphics(); // sky and road: redrawn only when the world changes
    this.lines = this.add.graphics().setDepth(1);
    this.clouds = [[60, 70], [250, 115], [380, 55]].map(([x, y]) => this.add.image(x, y, "cloud").setAlpha(0.8));
    this.trees = Array.from({ length: 10 }, (_, i) =>
      this.add.image(0, 0, "tree").setOrigin(0.5, 1).setData({ side: i % 2 ? 2.5 : -2.5, z: Math.floor(i / 2) * 5.4 }));
    this.shadow = this.add.ellipse(W / 2, GROUND, 66, 16, 0x000000, 0.25).setDepth(500);
    this.player = this.add.image(W / 2, GROUND, "run0").setOrigin(0.5, 0.95).setDepth(502);
    this.bubble = this.add.circle(W / 2, GROUND - 70, 82, 0x38bdf8, 0.25).setStrokeStyle(4, 0xffffff).setDepth(503).setVisible(false);

    this.add.graphics().setDepth(900).fillStyle(0x35205c, 0.55).fillRoundedRect(10, 10, 380, 84, 20);
    const hud = (x, y, size, origin = 0) => this.add.text(x, y, "", { ...TEXT, fontSize: size }).setOrigin(origin, 0).setDepth(901);
    this.distanceText = hud(24, 16, "24px");
    this.levelText = hud(200, 18, "20px", 0.5);
    this.coinText = hud(376, 16, "24px", 1);
    this.missionText = hud(200, 48, "17px", 0.5);
    this.add.rectangle(30, 80, 340, 7, 0xffffff, 0.3).setOrigin(0, 0.5).setDepth(901);
    this.bar = this.add.rectangle(30, 80, 340, 7, 0xfde047).setOrigin(0, 0.5).setDepth(902);

    this.card = this.add.rectangle(W / 2, 250, 330, 220, 0x35205c, 0.88).setStrokeStyle(6, 0xfde047).setDepth(950);
    this.banner = this.add.text(W / 2, 250, "", { ...TEXT, fontSize: "24px", lineSpacing: 8 }).setOrigin(0.5).setDepth(951);
    this.toast = this.add.text(W / 2, 140, "", { ...TEXT, fontSize: "26px" }).setOrigin(0.5).setDepth(940);

    const keys = { LEFT: "left", RIGHT: "right", UP: "jump", DOWN: "slide", SPACE: "jump" };
    Object.entries(keys).forEach(([key, act]) => this.input.keyboard.on(`keydown-${key}`, () => this.act(act)));

    // A swipe acts as soon as the finger has moved a little, not when it is lifted
    let start = null;
    this.input.on("pointerdown", (p) => {
      start = { x: p.x, y: p.y };
      if (this.state !== "run") this.act("tap");
    });
    this.input.on("pointermove", (p) => {
      if (!start || !p.isDown) return;
      const dx = p.x - start.x;
      const dy = p.y - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      start = null;
      if (Math.abs(dx) > Math.abs(dy)) this.act(dx < 0 ? "left" : "right");
      else this.act(dy < 0 ? "jump" : "slide");
    });

    this.game.events.on("act", this.act, this);
    this.events.once("destroy", () => this.game.events.off("act", this.act, this));
    this.items = [];
    this.reset();
    this.state = "ready";
    this.showCard("Sky Treasure Runner\n\nSwipe or use the arrows\nTap to start!");
  }

  reset() {
    this.items.forEach((i) => i.pic.destroy());
    this.items = [];
    Object.assign(this, { lane: 0, x: 0, jump: 0, slide: 0, wantJump: 0, meters: 0, coins: 0, level: 1, speed: 8, nextRow: 8, shake: "" });
    this.power = { magnet: 0, shield: 0, double: 0 };
    this.setWorld(Phaser.Utils.Array.GetRandom(WORLDS));
    this.newMission();
  }

  setWorld(world) {
    this.world = world;
    const [top, bottom] = world.sky;
    const a = this.point(-1.65, FAR), b = this.point(1.65, FAR), c = this.point(1.65, -1.5), d = this.point(-1.65, -1.5);
    const g = this.back.clear();
    g.fillGradientStyle(top, top, bottom, bottom).fillRect(0, 0, W, HORIZON);
    g.fillStyle(0xfff7c2).fillCircle(320, 135, 28);
    g.fillStyle(world.deco, 0.55).fillEllipse(70, HORIZON + 8, 230, 80).fillEllipse(340, HORIZON + 8, 250, 100);
    g.fillStyle(world.land).fillRect(0, HORIZON, W, H - HORIZON);
    g.fillStyle(world.road).fillPoints([a, b, c, d], true);
    g.lineStyle(8, world.edge).lineBetween(a.x, a.y, d.x, d.y).lineBetween(b.x, b.y, c.x, c.y);
    this.trees.forEach((t) => t.setTint(world.deco));
  }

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
    this.speed = Math.min(16, this.speed + 0.7);
    this.setWorld(Phaser.Utils.Array.GetRandom(WORLDS.filter((w) => w !== this.world)));
    this.newMission();
    this.flash(`Level ${this.level}: ${this.world.name}!`);
  }

  showCard(text) {
    this.card.setVisible(Boolean(text));
    this.banner.setText(text);
  }

  flash(text) {
    this.toast.setText(text).setAlpha(1).setScale(0.5);
    this.tweens.killTweensOf(this.toast);
    this.tweens.add({ targets: this.toast, scale: 1, duration: 200, ease: "Back.out" });
    this.tweens.add({ targets: this.toast, alpha: 0, delay: 1200, duration: 300 });
  }

  act(action) {
    if (this.state !== "run") {
      if (this.state === "over" && this.time.now < this.overAt + 700) return;
      this.reset();
      this.state = "run";
      this.showCard("");
      this.flash(`${this.world.name}: Go!`);
      return;
    }
    if (action === "left") this.lane = Math.max(-1, this.lane - 1);
    if (action === "right") this.lane = Math.min(1, this.lane + 1);
    if (action === "jump") {
      this.slide = 0;
      if (this.jump <= 0) this.jump = JUMP;
      else this.wantJump = 0.18; // pressed just before landing: remember it
    }
    if (action === "slide") {
      this.slide = SLIDE;
      this.jump = 0;
    }
  }

  add3d(lane, d, type) {
    this.items.push({ lane, d, type, pic: this.add.image(0, -200, type).setOrigin(0.5, 1) });
  }

  addRow() {
    const lanes = Phaser.Utils.Array.Shuffle([-1, 0, 1]);
    const hard = Phaser.Math.Between(1, this.level > 2 ? 2 : 1);
    lanes.slice(0, hard).forEach((lane) => this.add3d(lane, FAR, Phaser.Utils.Array.GetRandom(["wall", "log", "bar"])));
    if (Math.random() < 0.08) this.add3d(lanes[2], FAR, Phaser.Utils.Array.GetRandom(["magnet", "shield", "double"]));
    else for (let i = 0; i < 3; i++) this.add3d(lanes[2], FAR + i * 1.3, "coin");
  }

  update(_, delta) {
    const dt = Math.min(delta, 50) / 1000;
    if (this.state === "run") this.step(dt);
    this.x += (this.lane - this.x) * (1 - Math.exp(-dt * 22));
    this.draw(dt);
  }

  step(dt) {
    const move = this.speed * dt;
    this.meters += move;
    this.progress("meters", move);
    this.jump -= dt;
    this.slide -= dt;
    this.wantJump -= dt;
    if (this.wantJump > 0 && this.jump <= 0) {
      this.jump = JUMP;
      this.wantJump = 0;
    }
    Object.keys(this.power).forEach((k) => (this.power[k] -= dt));

    this.nextRow -= move;
    if (this.nextRow <= 0) {
      this.addRow();
      this.nextRow = Math.max(8, this.speed);
    }

    for (const item of this.items) {
      if (this.state !== "run") break;
      const before = item.d;
      item.d -= move;
      if (item.type === "coin" && this.power.magnet > 0 && item.d < 6) item.lane += (this.lane - item.lane) * 0.3;
      if (before > 0 && item.d <= 0 && Math.abs(item.lane - this.lane) < 0.5) this.touch(item);
    }
    this.items = this.items.filter((i) => {
      if (i.d > -1.5 && !i.gone) return true;
      i.pic.destroy();
      return false;
    });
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
    // A little forgiveness at the very start and end of a jump
    if (item.type === "log" && this.jump > 0.05) return this.progress("jumps");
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
    this.cameras.main.shake(200, 0.015);
    const meters = Math.floor(this.meters);
    let best = meters;
    try {
      best = Math.max(meters, Number(localStorage.getItem(BEST_KEY)) || 0);
      localStorage.setItem(BEST_KEY, best);
    } catch {
      // Saving can be blocked; the game still works
    }
    this.showCard(`Well run!\n\n${meters} m   •   ${this.coins} coins\nBest: ${best} m\nTap to play again`);
  }

  point(lane, d) {
    const s = 6 / (6 + Math.max(d, -1.5));
    return { x: W / 2 + lane * LANE * s, y: HORIZON + (GROUND - HORIZON) * s, s };
  }

  place(pic, lane, d, lift = 0, size = 1) {
    const p = this.point(lane, d);
    pic.setPosition(p.x, p.y - lift * p.s).setScale(p.s * size).setDepth(d > 0 ? 400 - d * 10 : 600);
  }

  draw(dt) {
    const g = this.lines.clear().lineStyle(4, 0xffffff, 0.7);
    for (const lane of [-0.55, 0.55]) {
      for (let z = 2 - (this.meters % 3); z < FAR; z += 3) {
        const p = this.point(lane, z), q = this.point(lane, z + 1.3);
        g.lineBetween(p.x, p.y, q.x, q.y);
      }
    }
    this.clouds.forEach((c, i) => (c.x = c.x > W + 70 ? -70 : c.x + dt * (6 + i * 3)));
    this.trees.forEach((t) => this.place(t, t.data.values.side, (((t.data.values.z - this.meters) % 27) + 27) % 27 - 1));
    this.items.forEach((i) => {
      const flying = !["wall", "log", "bar"].includes(i.type);
      this.place(i.pic, i.lane, i.d, flying ? 30 : 0);
      if (i.type === "coin") i.pic.scaleX *= Math.abs(Math.cos(this.meters * 2 + i.d));
    });

    const up = this.jump > 0 ? Math.sin((1 - this.jump / JUMP) * Math.PI) * 120 : 0;
    let pose = `run${Math.floor(this.meters * 1.1) % 2}`;
    if (up > 0) pose = "jump";
    if (this.slide > 0) pose = "slide";
    const x = W / 2 + this.x * LANE;
    this.player.setTexture(pose).setPosition(x, GROUND - up).setAngle((this.lane - this.x) * 12);
    this.shadow.setPosition(x, GROUND).setScale(1 - up / 260);
    this.bubble.setPosition(x, GROUND - up - (pose === "slide" ? 30 : 70)).setVisible(this.power.shield > 0);

    // setText only redraws when the words have changed
    this.distanceText.setText(`${Math.floor(this.meters)} m`);
    this.coinText.setText(`🪙 ${this.coins}`);
    this.levelText.setText(`Level ${this.level}`);
    this.missionText.setText(`${this.mission.text}: ${Math.floor(this.mission.done)}/${this.mission.goal}`);
    this.bar.scaleX = Math.min(1, this.mission.done / this.mission.goal);
  }
}