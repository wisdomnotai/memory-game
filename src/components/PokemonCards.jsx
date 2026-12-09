function PokemonCard({ pokemon, onClick, isCatching }) {
  return (
    <button
      className="pokemon-card"
      type="button"
      data-pokemon-id={pokemon.id}
      onClick={onClick}
      disabled={isCatching}
      aria-label={`Catch ${pokemon.name}`}
    >
      <span className="card-rank" aria-hidden="true">✦</span>
      <img
        src={pokemon.image}
        alt={pokemon.name}
      />

      <h3>{pokemon.name}</h3>
    </button>
  );
}

export default PokemonCard;
