import { Link } from "react-router-dom";
import { Play, Sparkles, Footprints } from "lucide-react";
import Doll from "../games/dressup/Doll";
import HouseArt from "../games/house/HouseArt";
import { getLevel } from "../games/house/levels";
import { DRESSES, HAIR_COLORS, LOOKS } from "../data/wardrobe";
import { ALL_HAIR, ALL_SHOES, ALL_EXTRAS } from "../data/collection";
import "./Home.css";

// Draws one of the ready-made outfits from the dress-up game
function LookDoll({ name }) {
  const { look } = LOOKS.find((item) => item.name === name);
  const hair = ALL_HAIR.find((item) => item.id === look.hair);

  return (
    <Doll
      dress={DRESSES.find((item) => item.id === look.dress)}
      hair={hair}
      hairColor={HAIR_COLORS.find((item) => item.id === look.color).color}
      shoes={ALL_SHOES.find((item) => item.id === look.shoes)}
      extras={ALL_EXTRAS.filter((item) => look.extras.includes(item.id))}
    />
  );
}

const GAMES = [
  { path: "/games/dressup", title: "Fashion Star Studio", text: "Dress up your doll and win stars", looks: ["Princess"], color: "pink" },
  { path: "/games/match", title: "Copy the Look", text: "Match the picture, level by level", looks: ["School", "Birthday"], color: "blue" },
  { path: "/games/house", title: "Dream House Builder", text: "Build and decorate your own home", looks: [], color: "green" },
  { path: "/games/runner", title: "Sky Treasure Runner", text: "Run, jump, slide and collect coins", looks: [], color: "blue" },
];

// The house shown on the house game card
const SAMPLE_HOUSE = ["floor", "walls", "door", "roof", "windows", "fence", "garden"];

function Home() {
  return (
    <main className="home">
      <h1>
        <Sparkles aria-hidden="true" /> PlayVerse <Sparkles aria-hidden="true" />
      </h1>
      <p>Dress up, create and play!</p>

      <div className="heroes" aria-hidden="true">
        <LookDoll name="Fairy" />
        <LookDoll name="Indian bride" />
        <LookDoll name="Queen" />
      </div>

      <div className="games">
        {GAMES.map((game) => (
          <Link key={game.path} to={game.path} className={`card ${game.color}`}>
            <div className="card-art" aria-hidden="true">
              {game.looks.map((name) => <LookDoll key={name} name={name} />)}
              {game.path === "/games/house" && (
                <div style={{ width: 240 }}>
                  <HouseArt level={getLevel(0)} built={SAMPLE_HOUSE} inside={false} />
                </div>
              )}
              {game.path === "/games/runner" && <Footprints size={140} color="#ea580c" />}
            </div>
            <h2>{game.title}</h2>
            <span>{game.text}</span>
            <strong>
              <Play size={22} fill="currentColor" aria-hidden="true" /> Play
            </strong>
          </Link>
        ))}
      </div>
    </main>
  );
}

export default Home;