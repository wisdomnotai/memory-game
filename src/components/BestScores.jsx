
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

      <div className="score-item">
        <span>Easy</span>
        <strong>{scores.Easy}</strong>
      </div>

      <div className="score-item">
        <span>Medium</span>
        <strong>{scores.Medium}</strong>
      </div>

      <div className="score-item">
        <span>Hard</span>
        <strong>{scores.Hard}</strong>
      </div>
    </section>
  );
}

export default BestScores;
