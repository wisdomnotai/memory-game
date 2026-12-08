
import { useEffect, useState } from "react";
import "../styles/Game.css";
import PokemonCard from "./PokemonCards";

const difficultyCounts = {
  Easy: 30,
  Medium: 70,
  Hard: 100,
};

function Game({ onBack, difficulty }) {
  const [pokemon, setPokemon] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const pokemonCount = difficultyCounts[difficulty];

  useEffect(() => {
    const fetchPokemon = async () => {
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
      } catch (error) {
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPokemon();
  }, [pokemonCount]);

  return (
    <main className="game-page">
      <header className="game-header">
        <button
          className="menu-button"
          type="button"
          onClick={onBack}
        >
          Menu
        </button>

        <div className="scoreboard">
          <div className="score-item">
            <span>YOUR SCORE</span>
            <strong>0</strong>
          </div>

          <div className="score-item">
            <span>CHARACTERS LEFT</span>
            <strong>0/{pokemonCount}</strong>
          </div>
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
      ) : (
        <section className="pokemon-grid">
          {pokemon.slice(0, 3).map((item) => (
            <PokemonCard
              key={item.id}
              pokemon={item}
              onClick={() => console.log(`${item.name} selected`)}
            />
          ))}
        </section>
      )}
    </main>
  );
}

export default Game;
