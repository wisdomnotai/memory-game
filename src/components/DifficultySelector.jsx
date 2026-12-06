import { useState } from "react";

const DifficultySelector = () => {
  const [selectedDifficulty, setSelectedDifficulty] = useState("Easy");

  const difficulties = ["Easy", "Medium", "Hard"];

  return (
    <div className="difficulty-selector" role="group" aria-label="Choose difficulty">
      {difficulties.map((difficulty) => (
        <button
          key={difficulty}
          type="button"
          className={`difficulty-button ${difficulty.toLowerCase()}${
            selectedDifficulty === difficulty ? " is-selected" : ""
          }`}
          aria-pressed={selectedDifficulty === difficulty}
          onClick={() => setSelectedDifficulty(difficulty)}
        >
          {difficulty}
        </button>
      ))}
    </div>
  );
};

export default DifficultySelector;