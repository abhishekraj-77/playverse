import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import Phaser from "phaser";
import GirlScene from "./girl";
import "./runner.css";

function RunnerGame() {
  const holder = useRef(null);

  // Start Phaser when the page opens and remove it when the page closes
  useEffect(() => {
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: holder.current,
      width: 400,
      height: 640,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      scene: GirlScene,
    });
    return () => game.destroy(true);
  }, []);

  return (
    <main className="runner">
      <Link to="/" aria-label="Back to home"><Home /> Home</Link>
      <div className="runner-screen" ref={holder} />
    </main>
  );
}

export default RunnerGame;