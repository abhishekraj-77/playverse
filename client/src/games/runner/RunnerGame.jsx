import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Home } from "lucide-react";
import Phaser from "phaser";
import RunScene from "./scene";
import "./runner.css";

const BUTTONS = [
  ["left", "Left", ArrowLeft],
  ["jump", "Jump", ArrowUp],
  ["slide", "Slide", ArrowDown],
  ["right", "Right", ArrowRight],
];

function RunnerGame() {
  const holder = useRef(null);
  const game = useRef(null);

  // Start Phaser when the page opens and remove it when the page closes
  useEffect(() => {
    game.current = new Phaser.Game({
      type: Phaser.AUTO,
      parent: holder.current,
      width: 400,
      height: 640,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: RunScene,
    });
    return () => game.current.destroy(true);
  }, []);

  return (
    <main className="runner">
      <Link to="/" aria-label="Back to home"><Home /> Home</Link>
      <div className="runner-screen" ref={holder} />
      <div className="runner-buttons">
        {BUTTONS.map(([action, label, Icon]) => (
          <button key={action} type="button" aria-label={label}
            onPointerDown={() => game.current.events.emit("act", action)}>
            <Icon size={32} />
          </button>
        ))}
      </div>
    </main>
  );
}

export default RunnerGame;