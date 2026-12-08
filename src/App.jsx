
import { useState } from "react";
import Home from "./components/Home";
import Game from "./components/Game";
import "./styles/App.css";

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState("Easy");

  return (
    <>
      {gameStarted ? (
        <Game
          onBack={() => setGameStarted(false)}
          difficulty={selectedDifficulty}
        />
      ) : (
        <Home
          onPlay={() => setGameStarted(true)}
          selectedDifficulty={selectedDifficulty}
          onDifficultyChange={setSelectedDifficulty}
        />
      )}
    </>
  );
}

export default App;
