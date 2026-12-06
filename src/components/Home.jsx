
import DifficultySelector from "./DifficultySelector";
import BestScores from "./BestScores";

function Home() {
  return (
    <main className="home">
      <section className="menu">
        <h1 className="game-title">
          Pokemon
          <span>Memory</span>
          Game
        </h1>

        <button className="play-button">
          ▶ Play
        </button>

        <DifficultySelector />

        <BestScores />
      </section>
    </main>
  );
}

export default Home;
