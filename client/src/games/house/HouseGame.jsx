import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import World from "./World";
import { STORY, THINGS } from "./story";
import "./house.css";

const KEY = "playverse-house-v4";
const START = { n: 0, t: 0, have: 0, coins: 0, colors: {} };
const SPOTS = {
  wood: { name: "Forest", icon: "🪵", x: 85, y: 180, arrowY: 25 },
  stone: { name: "Quarry", icon: "🪨", x: 320, y: 185, arrowY: 35 },
  work: { name: "Work", icon: "💼", x: 110, y: 465, arrowY: 420 },
  shop: { name: "Shop", icon: "🛒", x: 290, y: 465, arrowY: 420 },
  home: { name: "My house", icon: "🏠", x: 150, y: 372, arrowY: 190 },
};
const COLORS = [["Pink", "#ec4899"], ["Blue", "#3b82f6"], ["Green", "#10b981"], ["Purple", "#8b5cf6"], ["Red", "#ef4444"]];
const WALLS = ["#fbcfe8", "#bfdbfe", "#fde68a", "#c4b5fd", "#bbf7d0"];

function load() {
  try {
    return { ...START, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return START;
  }
}

function HouseGame() {
  const [game, setGame] = useState(load);
  const [man, setMan] = useState({ x: 200, y: 215, tx: 200, ty: 215 });
  const [hits, setHits] = useState(0);
  const [peek, setPeek] = useState(false);

  const level = STORY[game.n];
  const id = level.tasks[game.t];
  const done = !id;
  const [name, how] = done ? ["", "wood"] : THINGS[id];
  const buying = typeof how === "number";
  const full = buying ? game.have > 0 : game.have >= 3;
  let where = buying ? (game.coins >= how ? "shop" : "work") : how;
  if (full) where = "home";
  const goal = SPOTS[where];
  const walking = man.x !== man.tx || man.y !== man.ty;
  const atGoal = !done && !walking && man.x === goal.x && man.y === goal.y;
  const atShop = atGoal && where === "shop";

  // Everything from earlier levels stays in the house
  const built = [...STORY.slice(0, game.n).flatMap((l) => l.tasks), ...level.tasks.slice(0, game.t)];
  const indoorTask = atGoal && where === "home" && buying && !["flowers", "bench", "tree"].includes(id);
  const room = built.includes("roof") && (peek || indoorTask);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(game));
    } catch {
      // The game still works if saving is blocked
    }
  }, [game]);

  // Walking
  useEffect(() => {
    const timer = setInterval(() => {
      setMan((m) => {
        const dx = m.tx - m.x;
        const dy = m.ty - m.y;
        const far = Math.hypot(dx, dy);
        if (far === 0) return m;
        if (far <= 9) return { ...m, x: m.tx, y: m.ty };
        return { ...m, x: m.x + (dx / far) * 9, y: m.y + (dy / far) * 9 };
      });
    }, 40);
    return () => clearInterval(timer);
  }, []);

  // At the right place the builder works by himself. In the shop, you choose.
  useEffect(() => {
    if (!atGoal || atShop) return;
    const timer = setTimeout(() => {
      if (where === "work") setGame({ ...game, coins: game.coins + 5 });
      else if (where !== "home") setGame({ ...game, have: game.have + 1 });
      else if (hits < 3) setHits(hits + 1);
      else {
        setHits(0);
        setGame({ ...game, have: 0, t: game.t + 1 });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [atGoal, atShop, where, hits, game]);

  function go() {
    setPeek(false);
    setMan((m) => ({ ...m, tx: goal.x, ty: goal.y }));
  }

  function buy(color) {
    setGame({ ...game, coins: game.coins - how, have: 1, colors: { ...game.colors, [id]: color } });
  }

  function nextLevel() {
    setPeek(false);
    setMan({ x: 200, y: 215, tx: 200, ty: 215 });
    setGame(game.n === STORY.length - 1 ? START : { ...game, n: game.n + 1, t: 0 });
  }

  let say = { sunny: "Let’s work!", rainy: "I’m getting wet!", snowy: "Brrr!", hot: "So hot!" }[level.weather];
  if (atGoal) say = { work: `🪙 ${game.coins}/${how}`, shop: "Which colour?", home: "Tap tap!" }[where] ?? `${goal.icon} ${game.have}/3`;
  if (done) say = "I love my home!";

  let hint = `Get 3 ${goal.icon} from the ${goal.name}`;
  if (where === "work") hint = `Earn ${how} coins at Work`;
  if (where === "shop") hint = `Buy it at the Shop for ${how} coins`;
  if (where === "home") hint = "Take it to My house";

  return (
    <main className="house">
      <header>
        <Link to="/">Home</Link>
        <h1>Level {game.n + 1}: {level.name}</h1>
        <span>🪙 {game.coins}</span>
      </header>

      <progress value={game.t} max={level.tasks.length} aria-label="Level progress" />

      {!done && (
        <p className="task" role="status">
          <small>{level.story}</small>
          <strong>{name}</strong>
          <span>{hint}</span>
        </p>
      )}

      <World built={built} colors={game.colors} wall={WALLS[game.n % WALLS.length]} weather={level.weather}
        room={room} man={man} busy={atGoal && !atShop} target={done ? null : goal} say={say} />

      {atShop && (
        <div className="shelf" aria-label={`Choose a colour for your ${name}`}>
          {COLORS.map(([label, color]) => (
            <button key={label} type="button" style={{ background: color }} onClick={() => buy(color)}>{label}</button>
          ))}
        </div>
      )}

      {!done && !atShop && (
        <button type="button" className="go" onClick={go} disabled={walking || atGoal}>
          {atGoal ? "Working…" : walking ? "Walking…" : `${goal.icon} Go to ${goal.name}`}
        </button>
      )}

      {built.includes("roof") && (
        <button type="button" className="peek" onClick={() => setPeek(!peek)}>
          {room ? "🌳 See outside" : "🛋️ See inside"}
        </button>
      )}

      {done && (
        <div className="finish">
          <h2>🎉 Congratulations!</h2>
          <p>You finished “{level.name}”.</p>
          <button type="button" className="go" onClick={nextLevel}>
            {game.n === STORY.length - 1 ? "Play again" : `Next: ${STORY[game.n + 1].name}`}
          </button>
        </div>
      )}
    </main>
  );
}

export default HouseGame;