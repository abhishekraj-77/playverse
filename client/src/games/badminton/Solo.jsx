import { useRef, useState } from "react";
import Court from "./Court";
import Score from "./Score";
import { summary } from "./text";
import { newMatch, step, tap, computer } from "./engine";

const KEY = "playverse-badminton";
const loadLevel = () => {
  try {
    return Number(localStorage.getItem(KEY)) || 1;
  } catch {
    return 1;
  }
};

function Solo({ onMenu }) {
  const match = useRef(null);
  const [level, setLevel] = useState(loadLevel);
  const [view, setView] = useState(() => summary(newMatch()));
  const get = () => (match.current ??= newMatch());

  function update(dt) {
    const s = get();
    const before = s.message;
    computer(s, dt, level);
    step(s, dt);
    if (s.message !== before) {
      setView(summary(s));
      if (s.winner === 0) {
        try {
          localStorage.setItem(KEY, level + 1);
        } catch {
          // Saving can be blocked
        }
      }
    }
    return s;
  }

  function again() {
    match.current = newMatch();
    setLevel(loadLevel());
    setView(summary(match.current));
  }

  return (
    <>
      <Score view={view} side={0} names={["You", `Computer L${level}`]} />
      <Court update={update} onTap={(double) => tap(get(), 0, double)} onMove={(p) => Object.assign(get().p[0], p)} />
      {view.winner !== null && (
        <div className="over">
          <h2>{view.winner === 0 ? "🏆 You win the match!" : "The computer wins"}</h2>
          <button type="button" onClick={again}>Play Again</button>
          <button type="button" onClick={onMenu}>Return to Menu</button>
        </div>
      )}
    </>
  );
}

export default Solo;