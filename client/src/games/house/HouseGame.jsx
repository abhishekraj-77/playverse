import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import World from "./World";
import { getLevel } from "./levels";
import "./house.css";

const KEY = "playverse-house-v3";
const SPOTS = {
  wood: { name: "Forest", icon: "🪵", x: 85, y: 185, arrowY: 25 },
  stone: { name: "Quarry", icon: "🪨", x: 320, y: 190, arrowY: 35 },
  home: { name: "My house", icon: "🏠", x: 130, y: 320, arrowY: 260 },
};
const WEATHER_TALK = { sunny: "I need a home!", rainy: "I’m getting wet!", hot: "So hot!", snowy: "Brrr, snow!", cold: "So cold!" };

// Progress is just: which level, how many pieces are built, what is in your hands
function load() {
  try {
    return { n: 0, step: 0, have: 0, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { n: 0, step: 0, have: 0 };
  }
}

function HouseGame() {
  const [game, setGame] = useState(load);
  const [man, setMan] = useState({ x: 200, y: 215, tx: 200, ty: 215 });
  const [hits, setHits] = useState(0);

  const level = getLevel(game.n);
  const item = level.items[game.step]; // the one piece to make now
  const done = !item;
  const source = item && item.cost.stone > item.cost.wood ? "stone" : "wood";
  const need = 3 + Math.floor(game.n / 2);
  const full = game.have >= need;
  const goal = SPOTS[full ? "home" : source];
  const walking = man.x !== man.tx || man.y !== man.ty;
  const atGoal = !done && !walking && man.x === goal.x && man.y === goal.y;
  const built = level.items.slice(0, game.step).map((i) => i.id);
  const room = done || (atGoal && full && item.inside);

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
        if (far <= 8) return { ...m, x: m.tx, y: m.ty };
        return { ...m, x: m.x + (dx / far) * 8, y: m.y + (dy / far) * 8 };
      });
    }, 40);
    return () => clearInterval(timer);
  }, []);

  // Once the builder reaches the right place, he works by himself
  useEffect(() => {
    if (!atGoal) return;
    const timer = setTimeout(() => {
      if (!full) {
        setGame({ ...game, have: game.have + 1 });
      } else if (hits < 4) {
        setHits(hits + 1);
      } else {
        setHits(0);
        setGame({ ...game, have: 0, step: game.step + 1 });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [atGoal, full, hits, game]);

  function go() {
    setMan((m) => ({ ...m, tx: goal.x, ty: goal.y }));
  }

  function nextLevel() {
    setMan({ x: 200, y: 215, tx: 200, ty: 215 });
    setGame({ n: (game.n + 1) % 10, step: 0, have: 0 });
  }

  let say = WEATHER_TALK[level.weather];
  if (built.includes("roof")) say = "Cosy!";
  if (atGoal) say = full ? "Tap tap tap!" : `${goal.icon} ${game.have}/${need}`;
  if (done) say = "I love my home!";

  return (
    <main className="house">
      <header>
        <Link to="/">Home</Link>
        <h1>Level {game.n + 1}: {level.place}</h1>
        <span>⭐ {game.n * 3 + Math.floor((game.step / level.items.length) * 3)}</span>
      </header>

      <progress value={game.step} max={level.items.length} aria-label="House progress" />

      {!done && (
        <p className="task" role="status">
          Make the <strong>{item.name}</strong>
          <span>{full ? "Take it to My house" : `Get ${need} ${goal.icon} from the ${goal.name}`}</span>
        </p>
      )}

      <World level={level} built={built} room={room} man={man} busy={atGoal}
        target={done ? null : goal} say={say} />

      {!done && (
        <button type="button" className="go" onClick={go} disabled={walking || atGoal}>
          {atGoal ? "Working…" : walking ? "Walking…" : `${goal.icon} Go to ${goal.name}`}
        </button>
      )}

      {done && (
        <div className="finish">
          <h2>🎉 Congratulations!</h2>
          <p>Your {level.place} home is ready.</p>
          <button type="button" className="go" onClick={nextLevel}>
            {game.n === 9 ? "Play again" : "Next level"}
          </button>
        </div>
      )}
    </main>
  );
}

export default HouseGame;