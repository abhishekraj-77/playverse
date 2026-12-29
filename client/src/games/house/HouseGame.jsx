import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HouseArt from "./HouseArt";
import { getLevel } from "./levels";
import "./house.css";

const KEY = "playverse-house";
const START = { n: 0, points: 0, built: [], wood: 0, stone: 0, coins: 0, tool: 1 };
const JOBS = [["wood", "Chop tree", 5], ["stone", "Break rock", 4], ["coins", "Do a job", 8]];

function load() {
  try {
    return { ...START, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return START;
  }
}

function HouseGame() {
  const [game, setGame] = useState(load);
  const [inside, setInside] = useState(false);
  const [swings, setSwings] = useState({ wood: 0, stone: 0, coins: 0 });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(game));
    } catch {
      // The game still works if saving is blocked
    }
  }, [game]);

  const level = getLevel(game.n);
  const has = (id) => game.built.includes(id);
  const done = level.items.every((item) => has(item.id));
  const sheltered = has("walls") && has("roof");
  const canEnter = sheltered && has("door");
  const comfort = Math.round((level.items.filter((i) => has(i.id)).length / level.items.length) * 100);

  function work(type, amount) {
    const count = swings[type] + 1;
    setSwings({ ...swings, [type]: count % 3 });
    // Three taps of hard work earn one reward
    if (count === 3) setGame({ ...game, [type]: game[type] + amount * game.tool });
  }

  const affordable = ({ cost }) => Object.entries(cost).every(([type, value]) => game[type] >= value);
  const ready = (item) =>
    item.id === "floor" || (item.id === "walls" ? has("floor") : has("walls"));

  function build(item) {
    const { wood, stone, coins } = item.cost;
    setGame({
      ...game,
      wood: game.wood - wood,
      stone: game.stone - stone,
      coins: game.coins - coins,
      points: game.points + 10 * (game.n + 1),
      built: [...game.built, item.id],
    });
  }

  function nextLevel() {
    setInside(false);
    setGame(game.n === 9 ? START : { ...game, n: game.n + 1, built: [] });
  }

  const feeling = sheltered
    ? "Safe and cosy!"
    : { sunny: "I need a home.", rainy: "I’m getting wet!", hot: "It’s too hot!", snowy: "I’m freezing!", cold: "It’s so cold!" }[level.weather];

  return (
    <main className="house">
      <header>
        <Link to="/">Home</Link>
        <h1>Level {game.n + 1}: {level.place}</h1>
        <span>{game.points} pts</span>
      </header>

      <HouseArt level={level} built={game.built} inside={inside} />

      <p role="status">{feeling} Comfort {comfort}%</p>
      <progress value={comfort} max="100" aria-label="Comfort" />

      <p>Wood {game.wood} · Stone {game.stone} · Coins {game.coins}</p>
      <div className="row">
        {JOBS.map(([type, name, amount]) => (
          <button key={type} type="button" onClick={() => work(type, amount)}>
            {name} ({swings[type]}/3)
          </button>
        ))}
      </div>

      <div className="row">
        <button type="button" disabled={!canEnter} onClick={() => setInside(!inside)}>
          {inside ? "Go outside" : "Go inside"}
        </button>
        <button type="button" disabled={game.tool === 4 || game.coins < game.tool * 40}
          onClick={() => setGame({ ...game, coins: game.coins - game.tool * 40, tool: game.tool + 1 })}>
          {game.tool === 4 ? "Best tools" : `Better tools (${game.tool * 40} coins)`}
        </button>
      </div>

      <h2>{inside ? "Furnish your home" : "Build your house"}</h2>
      <div className="shop">
        {level.items.filter((item) => item.inside === inside).map((item) => (
          <button key={item.id} type="button"
            disabled={has(item.id) || !affordable(item) || !ready(item)}
            onClick={() => build(item)}>
            <strong>{item.name}</strong>
            <small>
              {has(item.id)
                ? "Done ✓"
                : Object.entries(item.cost).filter(([, v]) => v).map(([t, v]) => `${v} ${t}`).join(", ")}
            </small>
          </button>
        ))}
      </div>

      {done && (
        <div className="win" role="dialog" aria-label="Level complete">
          <div>
            <h2>Congratulations!</h2>
            <p>Your {level.place} home is complete.</p>
            <button type="button" onClick={nextLevel}>{game.n === 9 ? "Play again" : "Next level"}</button>
          </div>
        </div>
      )}
    </main>
  );
}

export default HouseGame;