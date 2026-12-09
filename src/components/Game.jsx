import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "../styles/Game.css";
import PokemonCard from "./PokemonCards";

const difficultyCounts = {
  Easy: 20,
  Medium: 50,
  Hard: 70,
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

function getRandomPokemon(pokemon, count = 3, caughtPokemonIds = []) {
  const caughtIds = new Set(caughtPokemonIds);
  const caughtPokemon = pokemon.filter((item) => caughtIds.has(item.id));
  const availablePokemon = pokemon.filter((item) => !caughtIds.has(item.id));

  const shuffle = (items) => {
    const shuffled = [...items];

    for (let i = shuffled.length - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));

      [shuffled[i], shuffled[randomIndex]] = [
        shuffled[randomIndex],
        shuffled[i],
      ];
    }

    return shuffled;
  };

  const uncaughtCount = 1;
  const caughtCount = Math.min(count - uncaughtCount, caughtPokemon.length);
  const selectedCaught = shuffle(caughtPokemon).slice(0, caughtCount);
  const selectedAvailable = shuffle(availablePokemon).slice(
    0,
    count - selectedCaught.length
  );

  return shuffle([...selectedCaught, ...selectedAvailable]);
}

function Game({ onBack, difficulty, gameAudio }) {
  const gameRef = useRef(null);
  const scoreboardRef = useRef(null);
  const [pokemon, setPokemon] = useState([]);
  const [displayedPokemon, setDisplayedPokemon] = useState([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(
    () => getSavedBestScores()[difficulty]
  );
  const [gameStatus, setGameStatus] = useState("playing");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [battleScore, setBattleScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [powerMeter, setPowerMeter] = useState(0);
  const [powerSurge, setPowerSurge] = useState(false);
  const [isCatching, setIsCatching] = useState(false);
  const [catchBurst, setCatchBurst] = useState(null);
  const catchLockRef = useRef(false);
  const caughtPokemonIdsRef = useRef(new Set());
  const gameStatusRef = useRef("playing");
  const catchBurstIdRef = useRef(0);
  const [shareStatus, setShareStatus] = useState("");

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
        catchLockRef.current = false;
        caughtPokemonIdsRef.current.clear();
        gameStatusRef.current = "playing";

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

  useEffect(() => {
    if (!gameRef.current) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const context = gsap.context(() => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".game-page", { opacity: 0, scale: 0.985, duration: 0.42 })
        .from(".game-header", { y: -18, opacity: 0, duration: 0.48 }, "-=0.18")
        .from(".scoreboard", { y: -10, scale: 0.94, opacity: 0, duration: 0.42 }, "-=0.28")
        .from(".game-instructions", { y: 12, opacity: 0, duration: 0.38 }, "-=0.18");
    }, gameRef);

    return () => context.revert();
  }, []);

  useEffect(() => {
    if (!gameRef.current || isLoading) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    if (gameStatus !== "playing") {
      gsap.fromTo(".game-result",
        { opacity: 0, scale: 0.82, y: 24, rotateX: -8 },
        { opacity: 1, scale: 1, y: 0, rotateX: 0, duration: 0.58, ease: "back.out(1.7)" }
      );
    }
  }, [gameStatus, isLoading]);

  // Handle Pokémon selection
  const handlePokemonClick = (selectedPokemon) => {
    if (gameStatusRef.current !== "playing" || catchLockRef.current) return;

    if (caughtPokemonIdsRef.current.has(selectedPokemon.id)) {
      catchLockRef.current = true;
      gameStatusRef.current = "gameOver";
      playGameOver();
      setGameStatus("gameOver");
      return;
    }

    catchLockRef.current = true;
    setIsCatching(true);
    playSelect();

    caughtPokemonIdsRef.current.add(selectedPokemon.id);

    const updatedCombo = combo + 1;
    const comboTier = Math.min(5, 1 + Math.floor(updatedCombo / 3));
    const surgeMultiplier = powerSurge ? 2 : 1;
    const earnedPoints = 100 * comboTier * surgeMultiplier;

    setCombo(updatedCombo);
    setBestCombo((current) => Math.max(current, updatedCombo));
    setBattleScore((current) => current + earnedPoints);
    setPowerMeter((current) => powerSurge ? 0 : Math.min(100, current + 20));
    setCatchBurst({ id: ++catchBurstIdRef.current, name: selectedPokemon.name, points: earnedPoints });

    if (powerSurge) {
      setPowerSurge(false);
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const selectedCard = document.querySelector(`[data-pokemon-id="${selectedPokemon.id}"]`);

      gsap.timeline({ defaults: { ease: "back.out(1.8)" } })
        .to(selectedCard, { scale: 1.12, y: -16, rotateZ: -3, duration: 0.22 })
        .to(selectedCard.querySelector("img"), { scale: 1.28, filter: "brightness(1.35) drop-shadow(0 0 18px #ffcb05)", duration: 0.24 }, "-=0.12")
        .to(selectedCard, { scale: 0.88, opacity: 0, y: 12, rotateZ: 3, duration: 0.18 }, "+=0.08")
        .to(".pokemon-card", { scale: 1, opacity: 1, y: 0, rotateZ: 0, duration: 0.35 }, "+=0.08");

      gsap.fromTo(scoreboardRef.current,
        { scale: 1 },
        { scale: 1.055, duration: 0.16, yoyo: true, repeat: 1, ease: "back.out(2)" }
      );
    }

    const updatedClickedPokemon = [...caughtPokemonIdsRef.current];
    const updatedScore = updatedClickedPokemon.length;

    setScore(updatedScore);

    if (updatedScore > bestScore) {
      setBestScore(updatedScore);

      const savedScores = getSavedBestScores();
      localStorage.setItem(
        BEST_SCORES_KEY,
        JSON.stringify({ ...savedScores, [difficulty]: updatedScore })
      );
    }

    window.setTimeout(() => {
      setCatchBurst(null);

      if (updatedScore === pokemonCount) {
        catchLockRef.current = true;
        setIsCatching(false);
        gameStatusRef.current = "won";
        playVictory();
        setGameStatus("won");
      } else {
        playSuccess();
        setDisplayedPokemon(getRandomPokemon(pokemon, 3, updatedClickedPokemon));
        catchLockRef.current = false;
        setIsCatching(false);
      }

    }, 540);
  };

  const activatePowerSurge = () => {
    if (powerMeter < 100 || isCatching || gameStatusRef.current !== "playing") return;

    setPowerSurge(true);
    setCatchBurst({ id: Date.now(), name: "POWER SURGE", points: 200 });

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.timeline()
        .to(".pokemon-grid", { scale: 1.035, duration: 0.18, ease: "power2.out" })
        .to(".pokemon-grid", { scale: 1, duration: 0.32, ease: "elastic.out(1, 0.45)" });
    }

    window.setTimeout(() => setCatchBurst(null), 700);
  };

  // Restart game through the same polished loading state
  const restartGame = () => {
    setIsLoading(true);

    window.setTimeout(() => {
      setScore(0);
      setBattleScore(0);
      setCombo(0);
      setBestCombo(0);
      setPowerMeter(0);
      setPowerSurge(false);
      setCatchBurst(null);
      setShareStatus("");
      catchLockRef.current = false;
      caughtPokemonIdsRef.current.clear();
      gameStatusRef.current = "playing";
      setDisplayedPokemon(getRandomPokemon(pokemon, 3, []));
      setIsLoading(false);
    }, 1250);
  };

  const returnToMenu = () => {
    setIsLoading(true);

    window.setTimeout(() => {
      onBack();
    }, 1250);
  };

  const getInviteUrl = () => {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("challenge", "memory-game");
    url.searchParams.set("score", String(score));
    return url.toString();
  };

  const drawScoreboardImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const context = canvas.getContext("2d");

    const gradient = context.createLinearGradient(0, 0, 1080, 1080);
    gradient.addColorStop(0, "#0b2d66");
    gradient.addColorStop(1, "#1d78b8");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1080, 1080);

    context.fillStyle = "rgba(255, 255, 255, 0.10)";
    context.beginPath();
    context.arc(900, 180, 260, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#ffcb05";
    context.beginPath();
    context.arc(540, 178, 92, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#173456";
    context.font = "900 110px Arial";
    context.textAlign = "center";
    context.fillText(gameStatus === "won" ? "★" : "!", 540, 215);

    context.fillStyle = "#ffffff";
    context.font = "900 72px Arial";
    context.fillText(gameStatus === "won" ? "YOU WIN!" : "GAME OVER!", 540, 350);

    context.fillStyle = "rgba(232, 244, 255, 0.96)";
    context.beginPath();
    context.roundRect(110, 420, 860, 430, 32);
    context.fill();

    context.fillStyle = "#173456";
    context.textAlign = "left";
    context.font = "900 38px Arial";

    const rows = [
      ["FINAL SCORE", `${score}/${pokemonCount}`],
      ["BEST SCORE", String(bestScore)],
      ["BATTLE SCORE", battleScore.toLocaleString()],
      ["BEST STREAK", `x${bestCombo}`],
      ["DIFFICULTY", difficulty.toUpperCase()],
    ];

    rows.forEach(([label, value], index) => {
      const y = 500 + index * 70;
      context.fillStyle = "#173456";
      context.font = "800 34px Arial";
      context.fillText(label, 180, y);
      context.textAlign = "right";
      context.fillStyle = "#0b66a8";
      context.font = "900 40px Arial";
      context.fillText(value, 900, y);
      context.textAlign = "left";
    });

    context.fillStyle = "#ffcb05";
    context.font = "900 30px Arial";
    context.textAlign = "center";
    context.fillText("POKÉMON MEMORY CHALLENGE", 540, 940);

    context.fillStyle = "#dff6ff";
    context.font = "700 25px Arial";
    context.fillText("Can you beat my score?", 540, 1000);

    return canvas;
  };

  const downloadScoreboard = () => {
    const canvas = drawScoreboardImage();
    const link = document.createElement("a");
    link.download = `pokemon-memory-${gameStatus}-${score}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const inviteFriend = async () => {
    const inviteUrl = getInviteUrl();
    const message = `I scored ${score}/${pokemonCount} on ${difficulty} in Pokémon Memory! Think you can beat me? Play here: ${inviteUrl}`;

    try {
      if (navigator.share) {
        await navigator.share({ title: "Pokémon Memory Challenge", text: message, url: inviteUrl });
      } else {
        await navigator.clipboard.writeText(message);
        setShareStatus("Challenge link copied!");
      }
    } catch (error) {
      if (error?.name !== "AbortError") {
        setShareStatus("Unable to share. Please copy the address bar link.");
      }
    }
  };

  return (
    <main className="game-page" ref={gameRef}>

      <header className="game-header">

        <button
          className="menu-button"
          type="button"
          onClick={returnToMenu}
          aria-label="Return to menu"
          title="Return to menu"
        >
          <span aria-hidden="true">←</span>
          <span>Menu</span>
        </button>

        <div className="scoreboard" aria-label="Game score" ref={scoreboardRef}>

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

        <div className="audio-controls" aria-label="Sound controls">
          <button type="button" onClick={gameAudio.toggleSfx} aria-label={gameAudio.sfxEnabled ? "Mute sound effects" : "Enable sound effects"} title={gameAudio.sfxEnabled ? "Mute sound effects" : "Enable sound effects"}>
            <span aria-hidden="true">{gameAudio.sfxEnabled ? "🔊" : "🔈"}</span>
          </button>
        </div>

      </header>

      {!isLoading && gameStatus === "playing" && (
        <section className="combat-hud" aria-label="Battle progression">
          <div className="battle-stat">
            <span>Battle Score</span>
            <strong>{battleScore.toLocaleString()}</strong>
          </div>

          <div className={`combo-stat ${combo >= 3 ? "combo-hot" : ""}`}>
            <span>Streak</span>
            <strong>x{combo}</strong>
          </div>

          <button
            className={`power-surge-button ${powerMeter >= 100 ? "is-ready" : ""} ${powerSurge ? "is-active" : ""}`}
            type="button"
            onClick={activatePowerSurge}
            disabled={powerMeter < 100 || isCatching}
            aria-label="Activate power surge"
          >
            <span>Power Surge</span>
            <span className="power-track" aria-hidden="true">
              <span style={{ width: `${powerMeter}%` }}></span>
            </span>
            <strong>{powerMeter >= 100 ? "READY" : `${powerMeter}%`}</strong>
          </button>
        </section>
      )}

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

          <button type="button" onClick={returnToMenu}>
            Return to Menu
          </button>
        </section>

      ) : gameStatus !== "playing" ? (

        <section
          className={`game-result ${gameStatus === "won" ? "win-result" : "game-over-result"}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="game-result-title"
        >

          {gameStatus === "won" && (
            <div className="victory-confetti" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span>
              <span></span><span></span><span></span>
            </div>
          )}

          <span className="result-icon" aria-hidden="true">
            {gameStatus === "won" ? "★" : "!"}
          </span>

          <h2 id="game-result-title">
            {gameStatus === "won" ? "You Win!" : "Game Over!"}
          </h2>

          <div className="result-summary">
            <p>
              {gameStatus === "won"
                ? "You caught every Pokémon!"
                : "You selected a Pokémon you had already caught!"}
            </p>

            <p>
              Final Score: {score}/{pokemonCount}
            </p>

            <p>Best Score: {bestScore}</p>

            <p>Battle Score: {battleScore.toLocaleString()}</p>

            <p>Best Streak: x{bestCombo}</p>
          </div>

          <div className="result-actions">
            <button type="button" onClick={downloadScoreboard}>
              Download Scoreboard
            </button>

            <button type="button" onClick={inviteFriend}>
              Invite a Friend
            </button>
          </div>

          {shareStatus && (
            <p className="share-status" role="status">{shareStatus}</p>
          )}

          <button type="button" onClick={restartGame}>
            Play Again
          </button>

          <button
            type="button"
            onClick={returnToMenu}
          >
            Return to Menu
          </button>

        </section>

      ) : (

        <section className="pokemon-grid">

          {catchBurst && (
            <div className={`catch-burst ${powerSurge ? "surge-burst" : ""}`} key={catchBurst.id} aria-live="polite">
              <span>{catchBurst.name}</span>
              {catchBurst.points > 0 && <strong>+{catchBurst.points}</strong>}
            </div>
          )}

          {displayedPokemon.map((item) => (
            <PokemonCard
              key={item.id}
              pokemon={item}
              isCatching={isCatching}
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
