// Sides of a square: 0 = top, 1 = right, 2 = bottom, 3 = left
const ENDS = { straight: [3, 1], curve: [3, 2], bridge: [3, 1], tunnel: [3, 1] };
export const endsOf = (piece) => ENDS[piece.type].map((side) => (side + piece.rot) % 4);
const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const THEMES = ["green", "desert", "snow", "night", "beach", "autumn"];

// The same level number always makes the same map
function random(seed) {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export function getLevel(n) {
  const rand = random(n + 1);
  const cols = Math.min(7, 5 + Math.floor(n / 2));
  const rows = Math.min(9, 5 + Math.floor(n / 2));
  const pick = (max) => Math.floor(rand() * max);
  const river = n >= 1 ? 1 + pick(cols - 2) : -1;
  let mountain = n >= 3 ? 1 + pick(cols - 2) : -1;
  if (mountain === river) mountain = -1;

  // First draw a secret route, so every map can always be solved
  const startRow = pick(rows);
  let y = startRow;
  const route = {};
  let enter = 3;
  for (let x = 0; x < cols; x++) {
    let target = x === river || x === mountain ? y : pick(rows);
    if (n === 0 && x !== 2) target = y;
    while (true) {
      const exit = y === target ? 1 : target > y ? 2 : 0;
      route[`${x},${y}`] = [enter, exit];
      enter = (exit + 2) % 4;
      if (exit === 1) break;
      y += STEP[exit][1];
    }
  }

  // Obstacles go only where the route does not pass (except river and mountain)
  const ground = {};
  for (let cx = 0; cx < cols; cx++) {
    for (let cy = 0; cy < rows; cy++) {
      const key = `${cx},${cy}`;
      if (cx === river) ground[key] = "river";
      else if (cx === mountain) ground[key] = "mountain";
      else if (!route[key] && rand() < Math.min(0.55, 0.15 + n * 0.04)) ground[key] = "tree";
    }
  }

  const spare = Math.max(1, 7 - Math.floor(n / 2));
  return { cols, rows, ground, route, startRow, goalRow: y, theme: THEMES[n % THEMES.length], limit: Object.keys(route).length + spare };
}

// Follow the track from the start and report where the train can go
export function trace(level, tracks) {
  let x = 0;
  let y = level.startRow;
  let enter = 3;
  let path = `M-60 ${y * 100 + 50}H0`;
  const visited = []; // squares the train passes through
  for (let i = 0; i < 120; i++) {
    if (x === level.cols && y === level.goalRow) return { path: `${path}h60`, win: true, visited };
    const piece = tracks[`${x},${y}`];
    if (!piece || !endsOf(piece).includes(enter)) break;
    visited.push(`${x},${y}`);
    const exit = endsOf(piece).find((side) => side !== enter);
    const end = `${x * 100 + 50 + STEP[exit][0] * 50} ${y * 100 + 50 + STEP[exit][1] * 50}`;
    const heading = (enter + 2) % 4;
    path += exit === heading ? `L${end}` : `A50 50 0 0 ${exit === (heading + 1) % 4 ? 1 : 0} ${end}`;
    x += STEP[exit][0];
    y += STEP[exit][1];
    enter = (exit + 2) % 4;
  }
  return { path, win: false, visited };
}