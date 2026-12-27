import { useState } from "react";
import { Star } from "lucide-react";
import { CHALLENGES, scoreLook } from "../../data/challenges";

function ChallengeBar({ look, onScore }) {
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const challenge = CHALLENGES[index];

  function check() {
    const score = scoreLook(challenge, look);
    setResult(score);
    onScore(challenge.id, score);
  }

  function next() {
    setIndex((index + 1) % CHALLENGES.length);
    setResult(null);
  }

  return (
    <section className="challenge">
      <div>
        <strong>{challenge.name}</strong>
        <small>{challenge.hint}</small>
      </div>
      {result !== null && (
        <div className="result" role="status" aria-label={`${result} of 3 stars`}>
          {[1, 2, 3].map((n) => (
            <Star key={n} className={n <= result ? "won" : ""} />
          ))}
        </div>
      )}
      <button type="button" onClick={check}>Show my look</button>
      <button type="button" onClick={next}>Next theme</button>
    </section>
  );
}

export default ChallengeBar;