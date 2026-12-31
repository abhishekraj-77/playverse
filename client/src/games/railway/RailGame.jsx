import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Home, Play, RotateCcw, Lightbulb } from "lucide-react";
import { trace } from "./levels";
import { getPuzzle } from "./puzzle";
import { Track, Obstacle, Decor, Station } from "./Art";
import { Engine } from "./Train";
import "./rail.css";
import "./themes.css";

const KEY = "playverse-railway";
// Every shape has its own button, so nothing needs turning
const PARTS = [
  ["Flat", "straight", 0], ["Up-down", "straight", 1], ["Bridge", "bridge", 0], ["Tunnel", "tunnel", 0],
  ["Left-down", "curve", 0], ["Left-up", "curve", 1], ["Right-up", "curve", 2], ["Right-down", "curve", 3],
];
const NEEDS = { bridge: "river", tunnel: "mountain" };
const same = (a, b) => a?.type === b.type && a.rot % (b.type === "curve" ? 4 : 2) === b.rot % (b.type === "curve" ? 4 : 2);

function load() {
  try {
    return { n: 0, coins: 0, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { n: 0, coins: 0 };
  }
}

function RailGame() {
  const [game, setGame] = useState(load);
  const [placed, setPlaced] = useState({});
  const [tool, setTool] = useState(PARTS[0]);
  const [run, setRun] = useState(null); // the train journey
  const [result, setResult] = useState("");
  const [hint, setHint] = useState(null); // the square we are helping with
  const [used, setUsed] = useState(0);
  const [warning, setWarning] = useState("");
  const [trip, setTrip] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [spent, setSpent] = useState({}); // every part you place is used up
  const engine = useRef(null);
  const route = useRef(null);
  const dragging = useRef(null);
  const { level, answer, gaps, fixed, people } = getPuzzle(game.n);
  const tracks = { ...fixed, ...placed };
  const { cols, rows } = level;
  const moving = Boolean(run) && !result;
  // Stars: one for finishing, one for no hints, one for being quick
  const target = 10 + gaps.length * 7;
  const stars = 1 + (used === 0 ? 1 : 0) + (seconds <= target ? 1 : 0);
  const reward = stars * 25 + people.length * 10;

  // Few spare parts: one of each in levels 1 to 4, after that only one spare in total
  const shapeName = (piece) => PARTS.find(([, type, rot]) => same({ type, rot }, piece))[0];
  const stock = {};
  for (const key of gaps) stock[shapeName(answer[key])] = (stock[shapeName(answer[key])] ?? 0) + 1;
  const shapes = Object.keys(stock);
  shapes.forEach((name, i) => {
    if (game.n < 4 || i === game.n % shapes.length) stock[name] += 1;
  });
  // From level 3 there is also a part you don't need, to trick you
  const trick = PARTS.slice(4).map(([name]) => name).find((name) => !stock[name]);
  if (game.n >= 2 && trick) stock[trick] = 1;
  const left = (name) => (stock[name] ?? 0) - (spent[name] ?? 0);

  // Game over when the squares still to fill need more of a part than you have
  const needed = {};
  for (const key of gaps) {
    if (!same(tracks[key] ?? {}, answer[key])) needed[shapeName(answer[key])] = (needed[shapeName(answer[key])] ?? 0) + 1;
  }
  const journeyNow = trace(level, tracks);
  const solved = journeyNow.win && people.every((p) => journeyNow.visited.includes(p));
  const ranOut = solved ? undefined : Object.keys(needed).find((name) => needed[name] > left(name));

  // The clock stops when the level is won
  useEffect(() => {
    if (result === "win") return;
    const clock = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(clock);
  }, [result, game.n]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(game));
    } catch {
      // The game still works if saving is blocked
    }
  }, [game]);

  // Drive the train
  useEffect(() => {
    if (!run) return;
    const line = route.current;
    const length = line.getTotalLength();
    let frame;
    let start;
    function move(time) {
      start ??= time;
      const d = Math.min(length, (time - start) * 0.26);
      const a = line.getPointAtLength(d);
      const b = line.getPointAtLength(Math.max(0, d - 4));
      const angle = d > 4 ? (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI : 0;
      engine.current.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${angle})`);
      // Passengers get on when the train reaches them
      for (const person of engine.current.ownerSVGElement.querySelectorAll("[data-person]")) {
        const [px, py] = person.dataset.person.split(",").map(Number);
        if (Math.hypot(a.x - (px * 100 + 50), a.y - (py * 100 + 50)) < 55) person.style.opacity = 0;
      }
      if (d < length) frame = requestAnimationFrame(move);
      else setResult(!run.win ? "stop" : run.all ? "win" : "missed");
    }
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [run]);

  // A new "trip" number draws a fresh engine back at the start
  function stopTrain() {
    setRun(null);
    setResult("");
    setWarning("");
    setTrip((t) => t + 1);
  }

  function attach(key, part) {
    if (moving || ranOut || !gaps.includes(key)) return;
    stopTrain();
    const [name, type, rot] = part;
    if (level.ground[key] !== NEEDS[type]) {
      const ground = level.ground[key];
      setWarning(ground === "river" ? "Water here: use the Bridge." : ground === "mountain" ? "Mountain here: use the Tunnel." : `${name} can’t go on this square.`);
      return;
    }
    if (same(placed[key] ?? {}, { type, rot })) return; // already there
    if (left(name) <= 0) return setWarning(`No “${name}” left!`);
    setSpent({ ...spent, [name]: (spent[name] ?? 0) + 1 });
    setPlaced({ ...placed, [key]: { type, rot } });
    if (key === hint && same({ type, rot }, answer[key])) setHint(null);
  }

  function drop(event) {
    const spot = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-cell]");
    if (spot && dragging.current) attach(spot.dataset.cell, dragging.current);
    dragging.current = null;
  }

  // Help with the first wrong or empty square, counting from START
  function giveHint() {
    stopTrain();
    const key = Object.keys(answer).find((k) => gaps.includes(k) && !same(placed[k], answer[k]));
    if (!key) return setWarning("All parts are right. Start the train!");
    setHint(key);
    setUsed(used + 1);
  }

  function reset() {
    setPlaced({});
    setSpent({});
    setHint(null);
    stopTrain();
  }

  function nextLevel() {
    setGame({ n: game.n + 1, coins: game.coins + reward });
    setUsed(0);
    setSeconds(0);
    setTool(PARTS[0]);
    reset();
  }

  const cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cells.push([x, y]);
  const missing = gaps.filter((g) => !placed[g]).length;
  const hintPart = hint && PARTS.find(([, type, rot]) => same({ type, rot }, answer[hint]));

  let tip = missing ? `Fill ${missing} ? squares. Pick a part, then tap.` : "All squares filled. Start the train!";
  if (hintPart) tip = `Hint: put “${hintPart[0]}” on the glowing square.`;
  if (result === "stop") tip = "The train stopped. Change that part, or press Hint.";
  if (result === "missed") tip = "A passenger was left behind! Change the route.";
  if (warning) tip = warning;

  return (
    <main className={`rail ${level.theme}`} onPointerUp={drop}>
      <header>
        <Link to="/" aria-label="Back to home"><Home /></Link>
        <div className="sign"><h1>Railway Builder</h1><small>Build • Connect • Reach</small></div>
        <span>🪙 {game.coins}</span>
      </header>
      <div className="level">
        <b>⭐ Level {game.n + 1} &nbsp; ⏱ {seconds}s / {target}s{people.length > 0 && ` \u00a0 🧍 ${people.length}`}</b>
        <span role="status">{tip}</span>
      </div>

      <svg className="board" viewBox={`-100 -30 ${(cols + 2) * 100} ${rows * 100 + 30}`}>
        <rect x="-100" y="-30" width={(cols + 2) * 100} height={rows * 100 + 30} className="land" />
        {cells.map(([x, y]) => {
          const key = `${x},${y}`;
          const gap = gaps.includes(key);
          return (
            <g key={key} data-cell={key} transform={`translate(${x * 100} ${y * 100})`} onPointerDown={() => attach(key, tool)}>
              <rect width="100" height="100" fill="transparent" />
              {level.ground[key] ? <Obstacle type={level.ground[key]} snow={level.theme === "snow"} /> : !tracks[key] && !gap && <Decor seed={x * 3 + y * 5 + game.n} />}
              {tracks[key] && <g className={gap ? "snap" : ""}><Track piece={tracks[key]} /></g>}
              {gap && !placed[key] && (
                <g className="gap">
                  <rect x="8" y="8" width="84" height="84" rx="16" />
                  <text x="50" y="68" textAnchor="middle">?</text>
                </g>
              )}
              {hint === key && (
                <g className="gap">
                  <g opacity="0.7"><Track piece={answer[key]} /></g>
                  <rect x="3" y="3" width="94" height="94" rx="16" style={{ fill: "none", stroke: "#fde047", strokeWidth: 10 }} />
                </g>
              )}
            </g>
          );
        })}
        <path d={trace(level, tracks).path} className="linked" />
        {people.map((key, i) => {
          const [x, y] = key.split(",").map(Number);
          return (
            <g key={`${key}-${trip}`} data-person={key} className="person" transform={`translate(${x * 100 + 80} ${y * 100 + 30})`}>
              <g>
                <path d="M-14 30q0-26 14-26t14 26z" fill={["#ec4899", "#8b5cf6", "#f97316", "#0d9488"][i]} stroke="#fff" strokeWidth="3" />
                <circle cy="-8" r="13" fill="#f4c59f" stroke="#4a2a1d" strokeWidth="4" />
                <path d="M-5-9h.1M5-9h.1" stroke="#222" strokeWidth="5" strokeLinecap="round" />
              </g>
            </g>
          );
        })}
        <Station x={-100} y={level.startRow * 100 - 8} label="START" color="#2563eb" />
        <Station x={cols * 100} y={level.goalRow * 100 - 8} label="GOAL" color="#dc2626" flag />
        {run && <path ref={route} d={run.path} fill="none" />}
        <g key={trip} ref={engine} transform={`translate(-30 ${level.startRow * 100 + 50})`}><Engine /></g>
      </svg>

      <div className="tray">
        {PARTS.map((part) => {
          const [name, type, rot] = part;
          return (
            <button key={name} type="button" data-part={name} aria-pressed={tool[0] === name}
              style={{ minHeight: 68, opacity: left(name) > 0 ? 1 : 0.4, boxShadow: hintPart?.[0] === name ? "0 0 0 5px #fde047, 0 0 18px 8px #f97316" : undefined }}
              onClick={() => setTool(part)}
              onPointerDown={(e) => { e.target.releasePointerCapture?.(e.pointerId); dragging.current = part; setTool(part); }}>
              <svg viewBox="0 0 100 100" aria-hidden="true" style={{ width: 38, height: 38 }}><Track piece={{ type, rot }} /></svg>
              {name}
              <b>{left(name)}</b>
            </button>
          );
        })}
      </div>

      <div className="drive">
        <button type="button" onClick={reset}><RotateCcw /> Restart</button>
        <button type="button" onClick={giveHint} disabled={moving}><Lightbulb /> Hint</button>
        <button type="button" className="go" disabled={moving}
          onClick={() => {
            stopTrain();
            const journey = trace(level, tracks);
            setRun({ ...journey, all: people.every((p) => journey.visited.includes(p)) });
          }}>
          <Play fill="currentColor" /> Start Train
        </button>
      </div>

      {ranOut && (
        <div className="win" role="alertdialog" aria-label="Level failed">
          <div>
            <h2>💥 Game over!</h2>
            <p>You have no spare “{ranOut}” left to finish the track.</p>
            <button type="button" className="go" onClick={() => { reset(); setSeconds(0); setUsed(0); }}>Play this level again</button>
          </div>
        </div>
      )}

      {result === "win" && (
        <div className="win" role="dialog" aria-label="Level complete">
          <div>
            <h2>🎉 Train arrived!</h2>
            <p className="big-stars" aria-label={`${stars} of 3 stars`}>{"⭐".repeat(stars)}{"☆".repeat(3 - stars)}</p>
            <p>You earned {reward} coins in {seconds} seconds.</p>
            <button type="button" className="go" onClick={nextLevel}>Next level</button>
          </div>
        </div>
      )}
    </main>
  );
}

export default RailGame;