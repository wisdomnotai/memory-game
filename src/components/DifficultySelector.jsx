
function DifficultySelector({ selectedDifficulty, onDifficultyChange }) {
  const difficulties = ["Easy", "Medium", "Hard"];

  return (
    <div
      className="difficulty-selector"
      role="group"
      aria-label="Choose difficulty"
    >
      {difficulties.map((difficulty) => (
        <button
          key={difficulty}
          type="button"
          className={`difficulty-button ${difficulty.toLowerCase()}${
            selectedDifficulty === difficulty ? " is-selected" : ""
          }`}
          aria-pressed={selectedDifficulty === difficulty}
          onClick={() => onDifficultyChange(difficulty)}
        >
          {difficulty}
        </button>
      ))}
    </div>
  );
}

export default DifficultySelector;
