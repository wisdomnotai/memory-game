import { useEffect, useState } from "react";
import "../styles/Game.css";
import PokemonCard from "./PokemonCards";

const difficultyCounts = {
  Easy: 30,
  Medium: 70,
  Hard: 100,
};

const BEST_SCORES_KEY = "pokemon-memory-best-scores";

function getSavedBestScores() {
  try {
    const savedScores = JSON.parse(
      localStorage.getItem(BEST_SCORES_KEY)
    );

    return {
      Easy: savedScores?.Easy || 0,
      Medium: savedScores?.Medium || 0,
      Hard: savedScores?.Hard || 0,
    };
  } catch {
    return { Easy: 0, Medium: 0, Hard: 0 };
  }
}

function getRandomPokemon(pokemon, count = 3) {
  const shuffled = [...pokemon];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[i],
    ];
  }

  return shuffled.slice(0, count);
}

function Game({ onBack, difficulty, gameAudio }) {
  const [pokemon, setPokemon] = useState([]);
  const [displayedPokemon, setDisplayedPokemon] = useState([]);
  const [clickedPokemon, setClickedPokemon] = useState([]);
  const [score, setScore] = useState(0);

  const [bestScore, setBestScore] = useState(
    () => getSavedBestScores()[difficulty]
  );

  const [gameStatus, setGameStatus] = useState("playing");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const pokemonCount = difficultyCounts[difficulty];

  const {
    playSelect,
    playSuccess,
    playGameOver,
    playVictory,
  } = gameAudio;

  // Fetch Pokémon
  useEffect(() => {
    const fetchPokemon = async () => {
      const loadingStartedAt = Date.now();

      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${pokemonCount}`
        );

        if (!response.ok) {
          throw new Error("Unable to load Pokémon. Please try again.");
        }

        const data = await response.json();

        const pokemonData = data.results.map((item) => {
          const id = Number(
            item.url.split("/").filter(Boolean).pop()
          );

          return {
            id,
            name: item.name,
            image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
          };
        });

        setPokemon(pokemonData);
        setDisplayedPokemon(getRandomPokemon(pokemonData));
      } catch (error) {
        setError(error.message);
      } finally {
        const elapsedTime = Date.now() - loadingStartedAt;
        const remainingTime = Math.max(0, 1250 - elapsedTime);

        await new Promise((resolve) =>
          setTimeout(resolve, remainingTime)
        );

        setIsLoading(false);
      }
    };

    fetchPokemon();
  }, [pokemonCount]);

  // Handle Pokémon selection
  const handlePokemonClick = (selectedPokemon) => {
    if (gameStatus !== "playing") return;

    const alreadyClicked = clickedPokemon.includes(selectedPokemon.id);

    if (alreadyClicked) {
      playGameOver();
      setGameStatus("gameOver");
      return;
    }

    playSelect();

    const updatedClickedPokemon = [
      ...clickedPokemon,
      selectedPokemon.id,
    ];

    const updatedScore = score + 1;

    setClickedPokemon(updatedClickedPokemon);
    setScore(updatedScore);

    if (updatedScore > bestScore) {
      setBestScore(updatedScore);

      const savedScores = getSavedBestScores();

      const updatedBestScores = {
        ...savedScores,
        [difficulty]: updatedScore,
      };

      localStorage.setItem(
        BEST_SCORES_KEY,
        JSON.stringify(updatedBestScores)
      );
    }

    if (updatedScore === pokemonCount) {
      playVictory();
      setGameStatus("won");
      return;
    }

    playSuccess();
    setDisplayedPokemon(getRandomPokemon(pokemon));
  };

  // Restart game
  const restartGame = () => {
    setScore(0);
    setClickedPokemon([]);
    setGameStatus("playing");
    setDisplayedPokemon(getRandomPokemon(pokemon));
  };

  return (
    <main className="game-page">

      <header className="game-header">

        <button
          className="menu-button"
          type="button"
          onClick={onBack}
          aria-label="Return to menu"
          title="Return to menu"
        >
          <span aria-hidden="true">←</span>
          <span>Menu</span>
        </button>

        <div className="scoreboard" aria-label="Game score">

          <div className="score-item">
            <span>YOUR SCORE</span>
            <strong>{score}</strong>
          </div>

          <div className="score-item">
            <span>BEST SCORE</span>
            <strong>{bestScore}</strong>
          </div>

          <div className="score-item">
            <span>CHARACTERS LEFT</span>
            <strong>
              {pokemonCount - score}/{pokemonCount}
            </strong>
          </div>

        </div>

        <div className="audio-controls" aria-label="Audio controls">
          <button type="button" onClick={gameAudio.toggleMusic} aria-label={gameAudio.musicEnabled ? "Mute music" : "Enable music"} title={gameAudio.musicEnabled ? "Mute music" : "Enable music"}>
            <span aria-hidden="true">{gameAudio.musicEnabled ? "🎵" : "🔇"}</span>
          </button>
          <button type="button" onClick={gameAudio.toggleSfx} aria-label={gameAudio.sfxEnabled ? "Mute sound effects" : "Enable sound effects"} title={gameAudio.sfxEnabled ? "Mute sound effects" : "Enable sound effects"}>
            <span aria-hidden="true">{gameAudio.sfxEnabled ? "🔊" : "🔈"}</span>
          </button>
        </div>

      </header>

      {isLoading ? (

        <section className="loading-screen">
          <div className="pokeball-loader">
            <div className="pokeball-center"></div>
          </div>

          <p>Searching for Pokémon...</p>
        </section>

      ) : error ? (

        <section className="error-screen">
          <h2>Something went wrong!</h2>
          <p>{error}</p>

          <button type="button" onClick={onBack}>
            Return to Menu
          </button>
        </section>

      ) : gameStatus !== "playing" ? (

        <section className="game-result">

          <h2>
            {gameStatus === "won" ? "You Win!" : "Game Over!"}
          </h2>

          <p>
            {gameStatus === "won"
              ? "You caught every Pokémon!"
              : "You selected a Pokémon you had already caught!"}
          </p>

          <p>
            Final Score: {score}/{pokemonCount}
          </p>

          <p>Best Score: {bestScore}</p>

          <button type="button" onClick={restartGame}>
            Play Again
          </button>

          <button
            type="button"
            onClick={() => {
              onBack();
            }}
          >
            Return to Menu
          </button>

        </section>

      ) : (

        <section className="pokemon-grid">

          {displayedPokemon.map((item) => (
            <PokemonCard
              key={item.id}
              pokemon={item}
              onClick={() => handlePokemonClick(item)}
            />
          ))}

        </section>

      )}

      {!isLoading && !error && gameStatus === "playing" && (
        <section className="game-instructions" aria-label="How to play">
          <span className="instruction-icon" aria-hidden="true">◎</span>
          <p><strong>How to play:</strong> Select each Pokémon once. Choose a new Pokémon every turn.</p>
          <span className="difficulty-badge">{difficulty}</span>
        </section>
      )}

    </main>
  );
}

export default Game;
