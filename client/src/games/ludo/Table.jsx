import Board from "./Board";
import { NAMES, COLORS, HOME, current } from "./engine";

const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

// The board, the players and the dice
function Table({ game, names, canPlay, onRoll, onMove }) {
  const color = current(game);
  return (
    <>
      <div className="ludo-players">
        {game.players.map((c) => (
          <div key={c} className={c === color && game.winner === null ? "on" : ""} style={{ "--c": COLORS[c] }}>
            <b>{names[c] ?? NAMES[c]}</b>
            <small>Home {game.tokens[c].filter((at) => at === HOME).length}/4</small>
          </div>
        ))}
      </div>
      <Board game={game} canPlay={canPlay} onMove={onMove} />
      <p role="status">{game.message}</p>
      <button type="button" className="ludo-die" key={game.moves} style={{ "--c": COLORS[color] }}
        disabled={!canPlay || Boolean(game.die)} onClick={onRoll} aria-label={`Roll dice. Last roll ${game.last}`}>
        {Array.from({ length: 9 }, (_, i) => <i key={i} className={PIPS[game.last].includes(i) ? "pip" : ""} />)}
      </button>
      <small>{canPlay && !game.die ? "Tap the dice" : canPlay ? "Tap a glowing token" : "Please wait…"}</small>
    </>
  );
}

export default Table;