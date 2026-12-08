
import { useState } from "react";
import Home from "./components/Home";
import Game from "./components/Game";
import "./styles/App.css";

function App() {
  const [gameStarted, setGameStarted] = useState(false);

  return (
    <>
      {gameStarted ? (
        <Game onBack={() => setGameStarted(false)} />
      ) : (
        <Home onPlay={() => setGameStarted(true)} />
      )}
    </>
  );
}

export default App;
