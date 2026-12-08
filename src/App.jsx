
import { useState } from "react";
import Home from "./components/Home";
import "./styles/App.css";

function App() {
  const [gameStarted, setGameStarted] = useState(false);

  return (
    <>
      {gameStarted ? (
        <h1>Game Screen Coming Soon!</h1>
      ) : (
        <Home onPlay={() => setGameStarted(true)} />
      )}
    </>
  );
}

export default App;
