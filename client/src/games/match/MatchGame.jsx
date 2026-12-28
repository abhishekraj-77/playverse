import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import Doll from "../dressup/Doll";
import Parts from "../dressup/Parts";
import Scene from "./Scene";
import { DRESSES } from "../../data/wardrobe";
import { ALL_HAIR, ALL_SHOES, ALL_EXTRAS } from "../../data/collection";
import { LEVELS, MAKEUP, LABELS, FACE_TOOLS } from "../../data/match";
import "./match.css";

const LISTS = { dress: DRESSES, hair: ALL_HAIR, shoes: ALL_SHOES, jewel: ALL_EXTRAS, ...MAKEUP };
const find = (type, id) => LISTS[type].find((item) => item.id === id);
const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);
const shuffleLevel = (level) =>
  Object.fromEntries(Object.entries(level.choices).map(([type, ids]) => [type, shuffle(ids)]));

// Turns the chosen ids into a drawn doll
function Model({ look }) {
  const hair = find("hair", look.hair ?? "long");
  const makeup = Object.keys(MAKEUP)
    .filter((type) => look[type])
    .map((type) => ({ id: type, parts: find(type, look[type]).parts }));

  return (
    <Doll
      dress={find("dress", look.dress ?? "none")}
      hair={hair}
      hairColor="#2b2230"
      shoes={find("shoes", look.shoes ?? "none")}
      extras={[
        ...makeup,
        { id: "deco", parts: hair.deco ?? [] },
        ...(look.jewel ? [find("jewel", look.jewel)] : []),
      ]}
    />
  );
}

function Option({ type, id }) {
  const item = find(type, id);
  if (item.color) return <span className="swatch" style={{ background: item.color }} />;
  return (
    <svg viewBox={type === "hair" ? "20 0 160 280" : item.view} aria-hidden="true">
      {type === "hair" ? (
        <>
          <path d={item.back} />
          <path d={item.extra} />
          <ellipse cx="100" cy="75" rx="40" ry="44" fill="#f4c59f" />
          <path d={item.front} />
          <Parts parts={item.deco ?? []} />
        </>
      ) : (
        <Parts parts={item.parts} />
      )}
    </svg>
  );
}

function MatchGame() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [look, setLook] = useState({});
  const [tool, setTool] = useState("dress");
  const [choices, setChoices] = useState(() => shuffleLevel(LEVELS[0]));

  const level = LEVELS[levelIndex];
  const types = Object.keys(level.choices);
  const target = Object.fromEntries(types.map((type) => [type, level.choices[type][0]]));
  const correct = types.filter((type) => look[type] === target[type]).length;
  const done = correct === types.length;
  // Move closer to the face or hands while using those tools
  const view = tool === "nails" ? "hands" : FACE_TOOLS.includes(tool) ? "zoom" : "";

  function start(index) {
    setLevelIndex(index);
    setLook({});
    setTool("dress");
    setChoices(shuffleLevel(LEVELS[index]));
  }

  return (
    <main className="match">
      <header>
        <Link to="/" aria-label="Back to home"><ArrowLeft /></Link>
        <h1>Copy the Look</h1>
        <span>Level {levelIndex + 1}</span>
      </header>

      <label className="progress">
        {level.name}: {correct} of {types.length} correct
        <progress value={correct} max={types.length} />
      </label>

      <div className="stage">
        <Scene name={level.scene} />
        <div className={`model ${view}`}>
          <Model look={look} />
        </div>
        <figure className="target">
          <figcaption>Copy me</figcaption>
          <div className={view}>
            <Model look={target} />
          </div>
        </figure>
      </div>

      <nav>
        {types.map((type) => (
          <button key={type} type="button" aria-pressed={type === tool} onClick={() => setTool(type)}>
            {LABELS[type]}
            {look[type] === target[type] && <Check size={16} aria-label="correct" />}
          </button>
        ))}
      </nav>

      <div className="options">
        {choices[tool].map((id) => (
          <button key={id} type="button" aria-pressed={look[tool] === id}
            aria-label={find(tool, id).name} onClick={() => setLook({ ...look, [tool]: id })}>
            <Option type={tool} id={id} />
            <small>{find(tool, id).name}</small>
          </button>
        ))}
      </div>

      {done && (
        <div className="win" role="dialog" aria-label="Level complete">
          <div>
            <h2>Congratulations!</h2>
            <p>You copied the {level.name} look perfectly.</p>
            <button type="button" onClick={() => start((levelIndex + 1) % LEVELS.length)}>
              {levelIndex + 1 < LEVELS.length ? "Next level" : "Play again"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default MatchGame;