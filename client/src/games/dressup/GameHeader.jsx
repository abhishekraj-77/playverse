import { Link } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";

function GameHeader({ stars }) {
  return (
    <header className="game-header">
      <Link to="/" className="back-button" aria-label="Back to home">
        <ArrowLeft />
      </Link>
      <h1>Fashion Star Studio</h1>
      <div className="star-counter" aria-label={`${stars} stars`}>
        <Star size={20} fill="#ffc83d" color="#e0a100" />
        <span>{stars}</span>
      </div>
    </header>
  );
}

export default GameHeader;