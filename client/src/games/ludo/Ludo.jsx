import { useState } from "react";
import { Link } from "react-router-dom";
import Local from "./Local";
import Online from "./Online";
import "./ludo.css";

function Ludo() {
  const [count, setCount] = useState(4);
  const [mode, setMode] = useState(() => (sessionStorage.getItem("playverse-ludo-seat") ? "online" : ""));
  const menu = () => setMode("");

  return (
    <main className="ludo">
      <header>
        <Link to="/">Home</Link>
        <h1>🎲 PlayVerse Ludo</h1>
        {mode ? <button type="button" onClick={() => window.confirm("Leave this game?") && menu()}>Menu</button> : <span />}
      </header>
      {mode === "online" && <Online count={count} onMenu={menu} />}
      {(mode === "computer" || mode === "device") && <Local count={count} computer={mode === "computer"} onMenu={menu} />}
      {!mode && (
        <div className="ludo-menu">
          <h2>How many players?</h2>
          <div className="ludo-count">
            {[2, 3, 4].map((n) => (
              <button key={n} type="button" aria-pressed={n === count} onClick={() => setCount(n)}>{n}</button>
            ))}
          </div>
          <button type="button" onClick={() => setMode("computer")}>🤖 Play with Computer</button>
          <button type="button" onClick={() => setMode("device")}>📱 Same Device</button>
          <button type="button" onClick={() => setMode("online")}>🌐 Play Online</button>
          <p>Roll a 6 to bring a token out. Land on a rival to send it home. Stars are safe. Get all 4 home to win.</p>
        </div>
      )}
    </main>
  );
}

export default Ludo;