
import { useEffect, useState } from "react";

const BEST_SCORES_KEY = "pokemon-memory-best-scores";

function BestScores() {
  const [scores, setScores] = useState({
    Easy: 0,
    Medium: 0,
    Hard: 0,
  });

  useEffect(() => {
    try {
      const savedScores = JSON.parse(
        localStorage.getItem(BEST_SCORES_KEY)
      );

      if (savedScores) {
        setScores({
          Easy: savedScores.Easy || 0,
          Medium: savedScores.Medium || 0,
          Hard: savedScores.Hard || 0,
        });
      }
    } catch {
      setScores({
        Easy: 0,
        Medium: 0,
        Hard: 0,
      });
    }
  }, []);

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
