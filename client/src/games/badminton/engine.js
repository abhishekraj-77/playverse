// The rules and physics. The browser and the server both use this file.
export const W = 600, H = 900, NET = 450;
export const COURT = { left: 50, right: 550, top: 50, bottom: 850 };
const SHOTS = { hit: [1.15, 120], smash: [0.68, 25] }; // flight time, arc height
const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const limit = (side, x, y) => ({ x: clamp(x, 40, 560), y: side ? clamp(y, 40, 400) : clamp(y, 500, 860) });

export function newMatch() {
  return { p: [{ x: 300, y: 720 }, { x: 300, y: 180 }], want: ["", ""], until: [0, 0], swing: [0, 0], ball: null, server: 0, points: [0, 0], sets: [0, 0], wait: 1, winner: null, message: "Tap to serve", time: 0 };
}

export function reach(s, side) {
  const b = s.ball;
  return Boolean(b && b.by !== side && b.k > 0.35 && b.z < 170 && Math.hypot(b.x - s.p[side].x, b.y - s.p[side].y) < 105);
}

function launch(s, side, kind, from) {
  const [time, arc] = SHOTS[kind];
  const other = s.p[1 - side];
  const tx = other.x > 300 ? rand(90, 260) : rand(340, 510); // away from the opponent
  const depth = kind === "smash" ? rand(90, 190) : rand(80, 340);
  s.ball = { by: side, kind, t: 0, k: 0, time, arc, x0: from.x, y0: from.y, z0: Math.max(35, from.z), x: from.x, y: from.y, z: from.z, tx, ty: side ? NET + depth : NET - depth };
  s.swing[side] = 0.22;
  s.want[side] = "";
}

// One tap = hit. A second quick tap turns it into a smash.
export function tap(s, side, smash) {
  if (s.winner !== null) return;
  if (!s.ball) {
    if (s.server === side && s.wait <= 0) {
      launch(s, side, "hit", { ...s.p[side], z: 50 });
      s.message = "Rally!";
    }
    return;
  }
  const b = s.ball;
  if (smash && b.by === side && b.kind === "hit" && b.t < 0.35) return launch(s, side, "smash", { x: b.x0, y: b.y0, z: b.z0 });
  if (b.by === side) return; // one hit per shot
  s.want[side] = smash ? "smash" : "hit";
  s.until[side] = s.time + 0.45; // a slightly early tap still counts
  s.swing[side] = 0.22;
}

function point(s, winner, why) {
  s.ball = null;
  s.want = ["", ""];
  s.server = winner;
  s.wait = 1;
  s.points[winner] += 1;
  s.message = `${why}|${winner}`;
  const a = s.points[winner], b = s.points[1 - winner];
  if ((a >= 21 && a - b >= 2) || a === 30) {
    s.sets[winner] += 1;
    s.wait = 3;
    s.message = `set|${winner}`;
    if (s.sets[winner] === 2) s.winner = winner;
    else s.points = [0, 0];
  }
}

export function step(s, dt) {
  s.time += dt;
  s.wait -= dt;
  s.swing = s.swing.map((v) => Math.max(0, v - dt));
  const b = s.ball;
  if (!b) return;
  for (const side of [0, 1]) {
    if (s.want[side] && s.time < s.until[side] && reach(s, side)) return launch(s, side, s.want[side], b);
  }
  const oldY = b.y;
  b.t += dt;
  b.k = Math.min(1, b.t / b.time);
  b.x = b.x0 + (b.tx - b.x0) * b.k;
  b.y = b.y0 + (b.ty - b.y0) * b.k;
  b.z = b.z0 * (1 - b.k) + b.arc * 4 * b.k * (1 - b.k);
  if ((oldY - NET) * (b.y - NET) < 0 && b.z < 30) return point(s, 1 - b.by, "Net!");
  if (b.k === 1) point(s, b.y > NET ? 1 : 0, "Landed!");
}

// The computer player: runs to the landing spot and hits
export function computer(s, dt, level) {
  const cpu = s.p[1], b = s.ball;
  if (!b) {
    if (s.server === 1 && s.wait <= -0.4) tap(s, 1, false);
    return;
  }
  const goal = b.by === 0 ? { x: b.tx, y: clamp(b.ty, 60, 380) } : { x: 300, y: 200 };
  const dx = goal.x - cpu.x, dy = goal.y - cpu.y, far = Math.hypot(dx, dy);
  const move = Math.min(far, (230 + level * 30) * dt);
  if (far > 1) Object.assign(cpu, limit(1, cpu.x + (dx / far) * move, cpu.y + (dy / far) * move));
  if (b.by === 0 && b.k > 0.6 && !b.seen && reach(s, 1)) {
    b.seen = true; // one chance per shot, so it can miss
    if (Math.random() > Math.max(0.04, 0.26 - level * 0.03)) tap(s, 1, Math.random() < level * 0.04);
  }
}