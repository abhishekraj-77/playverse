import { useEffect, useState } from "react";
import Table from "./Table";
import { NAMES, newGame, roll, move, current, botChoice } from "./engine";

// Play against the computer, or pass one device around
function Local({ count, computer, onMenu }) {
  const [game, setGame] = useState(() => newGame(count));
  const botTurn = computer && current(game) !== 0;
  const names = computer ? ["You", "CPU Green", "CPU Yellow", "CPU Blue"] : NAMES;

  function act(change) {
    const next = structuredClone(game);
    change(next);
    setGame(next);
  }

  useEffect(() => {
    if (!botTurn || game.winner !== null) return;
    const timer = setTimeout(() => {
      const next = structuredClone(game);
      if (next.die) move(next, botChoice(next));
      else roll(next);
      setGame(next);
    }, 900);
    return () => clearTimeout(timer);
  }, [game, botTurn]);

  return (
    <>
      <Table game={game} names={names} canPlay={!botTurn && game.winner === null}
        onRoll={() => act((g) => roll(g))} onMove={(i) => act((g) => move(g, i))} />
      {game.winner !== null && (
        <div className="ludo-over">
          <h2>🏆 {names[game.winner]} won!</h2>
          <button type="button" onClick={() => setGame(newGame(count))}>Play Again</button>
          <button type="button" onClick={onMenu}>Menu</button>
        </div>
      )}
    </>
  );
}

export default Local;