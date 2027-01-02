import { Link } from "react-router-dom";
import { Play, Sparkles } from "lucide-react";
import { RunnerArt, RailArt, HouseCardArt, DressArt, MatchArt } from "./cardArt";
import BadmintonArt from "./BadmintonArt";
import LudoArt from "../games/ludo/LudoArt";
import "./Home.css";

// To add a new game later, add one line here
const GAMES = [
  { path: "/games/ludo", title: "Ludo", type: "Board", Art: LudoArt, color: "#4338ca" },
  { path: "/games/badminton", title: "Badminton Star", type: "Sports", Art: BadmintonArt, color: "#2563eb" },
  { path: "/games/runner", title: "Sky Treasure Runner", type: "Action", Art: RunnerArt, color: "#f97316" },
  { path: "/games/railway", title: "Railway Builder", type: "Puzzle", Art: RailArt, color: "#0ea5e9" },
  { path: "/games/house", title: "Dream House Builder", type: "Building", Art: HouseCardArt, color: "#22c55e" },
  { path: "/games/dressup", title: "Fashion Star Studio", type: "Creative", Art: DressArt, color: "#ec4899" },
  { path: "/games/match", title: "Copy the Look", type: "Memory", Art: MatchArt, color: "#8b5cf6" },
];

function Home() {
  return (
    <main className="home">
      <header>
        <img src="/favicon.svg" alt="" width="52" height="52" />
        <h1>Play<span>Verse</span></h1>
      </header>
      <p><Sparkles size={18} aria-hidden="true" /> Pick a game and have fun!</p>

      <div className="games">
        {GAMES.map(({ path, title, type, Art, color }) => (
          <Link key={path} to={path} className="tile" style={{ "--c": color }}>
            <div className="art">
              <Art />
              <span>{type}</span>
              <i><Play size={20} fill="currentColor" aria-hidden="true" /></i>
            </div>
            <h2>{title}</h2>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default Home;