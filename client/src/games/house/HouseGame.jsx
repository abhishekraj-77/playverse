import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import World from "./World";
import { getLevel } from "./levels";
import { PLACES_ON_MAP } from "./map";
import "./house.css";

const KEY = "playverse-house-v2";
const START = { n: 0, points: 0, built: [], bag: { wood: 0, stone: 0 }, store: { wood: 0, stone: 0 }, coins: 0, tool: 1 };
const HITS = 6; // hammer hits needed to fix one piece

function load() {
  try {
    return { ...START, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return START;
  }
}

const standAt = (x, y) => ({ x, y, tx: x, ty: y });

function HouseGame() {
  const [game, setGame] = useState(load);
  const [man, setMan] = useState(() => standAt(200, 310));
  const [inside, setInside] = useState(false);
  const [job, setJob] = useState(null);

  const level = getLevel(game.n);
  const has = (id) => game.built.includes(id);
  const walking = man.x !== man.tx || man.y !== man.ty;
  const near = PLACES_ON_MAP.find((p) => Math.hypot(p.x - man.x, p.y - man.y) < 45);
  const place = walking ? null : inside ? "site" : near?.id;
  const capacity = 10 + game.tool * 5;
  const carried = game.bag.wood + game.bag.stone;
  const canHammer = place === "site" && job && job.item.inside === inside;

  function moveTo(x, y) {
    const minY = inside ? 200 : 40;
    const maxY = inside ? 270 : 420;
    setMan((m) => ({ ...m, tx: Math.min(375, Math.max(25, x)), ty: Math.min(maxY, Math.max(minY, y)) }));
  }

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(game));
    } catch {
      // The game still works if saving is blocked
    }
  }, [game]);

  // Walking: a small step many times a second
  useEffect(() => {
    const timer = setInterval(() => {
      setMan((m) => {
        const dx = m.tx - m.x;
        const dy = m.ty - m.y;
        const far = Math.hypot(dx, dy);
        if (far === 0) return m;
        if (far <= 6) return { ...m, x: m.tx, y: m.ty };
        return { ...m, x: m.x + (dx / far) * 6, y: m.y + (dy / far) * 6 };
      });
    }, 40);
    return () => clearInterval(timer);
  }, []);

  // Working: what happens depends on where the builder is standing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (place === "wood" || place === "stone") {
        setGame((g) => {
          const room = capacity - g.bag.wood - g.bag.stone;
          if (room <= 0) return g;
          return { ...g, bag: { ...g.bag, [place]: g.bag[place] + Math.min(room, g.tool) } };
        });
      } else if (place === "coins") {
        setGame((g) => ({ ...g, coins: g.coins + g.tool * 2 }));
      } else if (place === "site" && carried > 0) {
        setGame((g) => ({
          ...g,
          bag: { wood: 0, stone: 0 },
          store: { wood: g.store.wood + g.bag.wood, stone: g.store.stone + g.bag.stone },
        }));
      } else if (canHammer) {
        if (job.hits + 1 < HITS) {
          setJob({ ...job, hits: job.hits + 1 });
        } else {
          setGame((g) => ({ ...g, built: [...g.built, job.item.id], points: g.points + 10 * (g.n + 1) }));
          setJob(null);
        }
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [place, job, canHammer, carried, capacity, game]);

  // Arrow keys also move the builder
  useEffect(() => {
    const steps = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] };
    function onKey(event) {
      const step = steps[event.key];
      if (!step) return;
      event.preventDefault();
      setMan((m) => ({
        ...m,
        tx: Math.min(375, Math.max(25, m.tx + step[0])),
        ty: Math.min(inside ? 270 : 420, Math.max(inside ? 200 : 40, m.ty + step[1])),
      }));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inside]);

  const enough = ({ cost }) =>
    game.store.wood >= cost.wood && game.store.stone >= cost.stone && game.coins >= cost.coins;
  const ready = (item) => item.id === "floor" || (item.id === "walls" ? has("floor") : has("walls"));

  function start(item) {
    setGame({
      ...game,
      coins: game.coins - item.cost.coins,
      store: { wood: game.store.wood - item.cost.wood, stone: game.store.stone - item.cost.stone },
    });
    setJob({ item, hits: 0 });
  }

  function goInside() {
    setInside(!inside);
    setMan(standAt(200, inside ? 310 : 250));
  }

  function nextLevel() {
    setInside(false);
    setMan(standAt(200, 310));
    setGame(game.n === 9 ? START : { ...game, n: game.n + 1, built: [] });
  }

  const done = level.items.every((item) => has(item.id));
  const sheltered = has("walls") && has("roof");
  let message = "Tap the map to walk. Start at the Quarry.";
  if (place === "wood" || place === "stone") message = carried >= capacity ? "Bag full! Carry it to My land." : "Collecting…";
  if (place === "coins") message = "Working for coins…";
  if (place === "shop") message = "Welcome to the tool shop!";
  if (place === "site") message = canHammer ? `Fixing the ${job.item.name}…` : "Choose a piece to build.";
  if (walking) message = "Walking…";

  return (
    <main className="house">
      <header>
        <Link to="/">Home</Link>
        <h1>Level {game.n + 1}: {level.place}</h1>
        <span>{game.points} pts</span>
      </header>

      <div className="stats">
        <span>🎒 {carried}/{capacity}</span>
        <span>🪵 {game.store.wood}</span>
        <span>🪨 {game.store.stone}</span>
        <span>🪙 {game.coins}</span>
      </div>

      <World level={level} built={game.built} inside={inside} man={man} busy={Boolean(place) && place !== "shop"} bag={carried} onMove={moveTo} />

      <p role="status">{message} {sheltered ? "You feel cosy." : `The weather is ${level.weather}.`}</p>
      {job && <progress value={job.hits} max={HITS} aria-label={`Building ${job.item.name}`} />}

      <div className="row">
        {!inside && PLACES_ON_MAP.map((p) => (
          <button key={p.id} type="button" onClick={() => moveTo(p.x, p.y)}>{p.name}</button>
        ))}
        {has("door") && sheltered && (
          <button type="button" onClick={goInside}>{inside ? "Go outside" : "Go inside"}</button>
        )}
      </div>

      {place === "shop" && game.tool < 4 && (
        <button type="button" disabled={game.coins < game.tool * 40}
          onClick={() => setGame({ ...game, coins: game.coins - game.tool * 40, tool: game.tool + 1 })}>
          Better tool and bigger bag: {game.tool * 40} coins
        </button>
      )}

      <div className="shop">
        {level.items.filter((item) => item.inside === inside && !has(item.id)).map((item) => (
          <button key={item.id} type="button"
            disabled={place !== "site" || Boolean(job) || !enough(item) || !ready(item)}
            onClick={() => start(item)}>
            <strong>{item.name}</strong>
            <small>
              {item.cost.wood > 0 && `🪵${item.cost.wood} `}
              {item.cost.stone > 0 && `🪨${item.cost.stone} `}
              {item.cost.coins > 0 && `🪙${item.cost.coins}`}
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