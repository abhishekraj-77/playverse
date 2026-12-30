import { getLevel, endsOf } from "./levels";

// Turns a level into a puzzle: most of the track is laid, some parts are missing
export function getPuzzle(n) {
  const level = getLevel(n);
  const answer = {};
  for (const [key, [a, b]] of Object.entries(level.route)) {
    const ground = level.ground[key];
    let type = (a + 2) % 4 === b ? "straight" : "curve";
    if (ground === "river") type = "bridge";
    if (ground === "mountain") type = "tunnel";
    const rot = [0, 1, 2, 3].find((r) => [a, b].every((side) => endsOf({ type, rot: r }).includes(side)));
    answer[key] = { type, rot };
  }

  // Bridges and tunnels are always missing; the rest are picked in a mixed order
  const mix = (key) => [...key].reduce((sum, c) => (sum * 31 + c.charCodeAt(0) + n * 7) % 997, 0);
  const special = (key) => (level.ground[key] ? 0 : 1);
  const order = Object.keys(answer).sort((a, b) => special(a) - special(b) || mix(a) - mix(b));
  // One more missing part each level, up to most of the track
  const gaps = order.slice(0, Math.min(Math.ceil(order.length * 0.8), 2 + n));

  // From level 3, passengers wait beside the track
  const plain = Object.keys(answer).filter((key) => !level.ground[key]);
  const count = n < 2 ? 0 : Math.min(4, 1 + Math.floor(n / 3));
  const people = Array.from({ length: count }, (_, i) => plain[Math.floor(((i + 1) * plain.length) / (count + 1))]);

  const fixed = {};
  const stock = { straight: 0, curve: 0, bridge: 0, tunnel: 0 };
  for (const [key, piece] of Object.entries(answer)) {
    if (gaps.includes(key)) stock[piece.type] += 1;
    else fixed[key] = piece;
  }
  // Extra parts from level 4, so the player has to think
  if (n >= 3) {
    stock.straight += 1;
    stock.curve += 1;
  }
  return { level, answer, gaps, fixed, stock, people };
}