export function words(message, side) {
  const [why, winner] = message.split("|");
  if (winner === undefined) return why;
  const who = Number(winner) === side ? "You win" : "Opponent wins";
  return why === "set" ? `${who} the set!` : `${why} ${who} the point`;
}

export const summary = (s) => ({ points: [...s.points], sets: [...s.sets], message: s.message, winner: s.winner });