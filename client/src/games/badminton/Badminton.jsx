import { useState } from "react";
import { Link } from "react-router-dom";
import Solo from "./Solo";
import Friends from "./Friends";
import "./badminton.css";

function Badminton() {
  // Return to an online match after a page reload
  const [mode, setMode] = useState(() => (sessionStorage.getItem("playverse-seat") ? "friends" : ""));
  const menu = () => setMode("");

  return (
    <main className="shuttle">
      <header>
        <Link to="/">Home</Link>
        <b>Badminton Star</b>
        {document.fullscreenEnabled ? (
          <button type="button" onClick={(e) => (document.fullscreenElement ? document.exitFullscreen() : e.currentTarget.closest("main").requestFullscreen())}>⛶ Full</button>
        ) : <span />}
      </header>
      {mode === "solo" && <Solo onMenu={menu} />}
      {mode === "friends" && <Friends onMenu={menu} />}
      {!mode && (
        <div className="lobby">
          <h2>Choose how to play</h2>
          <button type="button" onClick={() => setMode("solo")}>🤖 Play with Computer</button>
          <button type="button" onClick={() => setMode("friends")}>👭 Play with Friends</button>
          <p>Drag to move. Tap to hit. Double tap to smash.</p>
        </div>
      )}
    </main>
  );
}

export default Badminton;