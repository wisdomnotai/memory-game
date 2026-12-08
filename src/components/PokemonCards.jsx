
function PokemonCard({ pokemon, onClick }) {
  return (
    <button
      className="pokemon-card"
      type="button"
      onClick={onClick}
      aria-label={`Select ${pokemon.name}`}
    >
      <img
        src={pokemon.image}
        alt={pokemon.name}
      />

      <h3>{pokemon.name}</h3>
    </button>
  );
}

export default PokemonCard;
