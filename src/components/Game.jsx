
function Game({ onBack, difficulty }) {
  return (
    <main className="game-page">
      <header className="game-header">
        <button type="button" onClick={onBack}>
          ← Back
        </button>

        <h1>Pokémon Memory Game</h1>
      </header>

      <section className="game-content">
        <h2>Game Arena</h2>
        <p>Difficulty: {difficulty}</p>
        <p>Your Pokémon cards will appear here.</p>
      </section>
    </main>
  );
}

export default Game;
