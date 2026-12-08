import { useState } from "react";
import Home from "./components/Home";
import Game from "./components/Game";
import useGameAudio from "./hooks/UseGameAudio";
import "./styles/App.css";

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState("Easy");
  const gameAudio = useGameAudio();

  return gameStarted ? (
    <Game
      onBack={() => setGameStarted(false)}
      difficulty={selectedDifficulty}
      gameAudio={gameAudio}
    />
  ) : (
    <Home
      onPlay={() => setGameStarted(true)}
      selectedDifficulty={selectedDifficulty}
      onDifficultyChange={setSelectedDifficulty}
      gameAudio={gameAudio}
    />
  );
}

export default App;
