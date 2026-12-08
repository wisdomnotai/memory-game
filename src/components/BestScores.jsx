import { useState } from "react";

const BEST_SCORES_KEY = "pokemon-memory-best-scores";

function getSavedScores() {
  try {
    const savedScores = JSON.parse(localStorage.getItem(BEST_SCORES_KEY));
    return {
      Easy: savedScores?.Easy || 0,
      Medium: savedScores?.Medium || 0,
      Hard: savedScores?.Hard || 0,
    };
  } catch {
    return { Easy: 0, Medium: 0, Hard: 0 };
  }
}

function BestScores() {
  const [scores] = useState(getSavedScores);

  return (
    <section className="best-scores">
      <h2>BEST SCORES</h2>

      <div className="best-score-list">
        {Object.entries(scores).map(([difficulty, score]) => (
          <div className="score-item" key={difficulty}>
            <span>{difficulty}</span>
            <strong>{score}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export default BestScores;
