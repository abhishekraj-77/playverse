// Ludo rules. The browser and the online server both use this file.
export const NAMES = ["Red", "Green", "Yellow", "Blue"];
export const COLORS = ["#e53935", "#2eaf4a", "#f9b70a", "#1e88e5"];
export const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];
export const HOME = 56; // a token's progress: -1 yard, 0-50 track, 51-55 home lane, 56 home
const SEATS = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };

export function newGame(count) {
  return { players: SEATS[count], tokens: SEATS[4].map(() => [-1, -1, -1, -1]), turn: 0, die: null, last: 6, sixes: 0, winner: null, message: "Red starts. Roll the dice!", moves: 0 };
}

export const current = (g) => g.players[g.turn];
export const square = (color, progress) => (color * 13 + progress) % 52;

export function movable(g) {
  if (!g.die || g.winner !== null) return [];
  return [0, 1, 2, 3].filter((i) => {
    const at = g.tokens[current(g)][i];
    return at < 0 ? g.die === 6 : at + g.die <= HOME;
  });
}

function nextTurn(g) {
  g.turn = (g.turn + 1) % g.players.length;
  g.die = null;
  g.sixes = 0;
}

export function roll(g, value = 1 + Math.floor(Math.random() * 6)) {
  if (g.die || g.winner !== null) return;
  const name = NAMES[current(g)];
  g.die = value;
  g.last = value;
  g.moves += 1;
  g.sixes = value === 6 ? g.sixes + 1 : 0;
  if (g.sixes === 3) {
    g.message = `${name} rolled three sixes. Turn lost!`;
    nextTurn(g);
  } else if (movable(g).length === 0) {
    g.message = `${name} rolled ${value}. No move.`;
    nextTurn(g);
  } else g.message = `${name} rolled ${value}. Pick a token.`;
}

export function move(g, i) {
  if (!movable(g).includes(i)) return;
  const color = current(g);
  const mine = g.tokens[color];
  const die = g.die;
  mine[i] = mine[i] < 0 ? 0 : mine[i] + die;
  g.moves += 1;
  let bonus = die === 6 || mine[i] === HOME;

  // Landing on another colour sends it back, except on safe squares
  if (mine[i] <= 50 && !SAFE.includes(square(color, mine[i]))) {
    for (const other of g.players) {
      if (other === color) continue;
      g.tokens[other].forEach((at, j) => {
        if (at >= 0 && at <= 50 && square(other, at) === square(color, mine[i])) {
          g.tokens[other][j] = -1;
          g.message = `${NAMES[color]} captured ${NAMES[other]}!`;
          bonus = true;
        }
      });
    }
  }
  if (mine.every((at) => at === HOME)) {
    g.winner = color;
    g.die = null;
    g.message = `${NAMES[color]} wins!`;
  } else if (bonus) {
    g.die = null;
    g.message = `${NAMES[color]} rolls again.`;
  } else {
    nextTurn(g);
    g.message = `${NAMES[current(g)]}’s turn. Roll the dice!`;
  }
}

// The computer's choice: finish, capture, leave the yard, stay safe, else go furthest
export function botChoice(g) {
  const color = current(g);
  const score = (i) => {
    const at = g.tokens[color][i];
    const to = at < 0 ? 0 : at + g.die;
    if (to === HOME) return 1000;
    const spot = square(color, to);
    const hits = to <= 50 && !SAFE.includes(spot) && g.players.some((o) => o !== color && g.tokens[o].some((p) => p >= 0 && p <= 50 && square(o, p) === spot));
    return (hits ? 500 : 0) + (at < 0 ? 300 : 0) + (to > 50 || SAFE.includes(spot) ? 100 : 0) + to;
  };
  return movable(g).sort((a, b) => score(b) - score(a))[0];
}