const BestScores = () => {
  return (
    <section className="best-scores" aria-labelledby="best-scores-title">
      <h2 id="best-scores-title">Best Score</h2>
      <div className="scores-container">
        <div className="score-item">
          <span>Easy</span>
          <strong>8</strong>
          <small>BEST</small>
        </div>
        <div className="score-item">
          <span>Medium</span>
          <strong>0</strong>
          <small>BEST</small>
        </div>
        <div className="score-item">
          <span>Hard</span>
          <strong>0</strong>
          <small>BEST</small>
        </div>
      </div>
    </section>
  );
};

export default BestScores;