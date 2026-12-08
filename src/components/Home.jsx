import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import DifficultySelector from "./DifficultySelector";
import BestScores from "./BestScores";

function Home({ onPlay, selectedDifficulty, onDifficultyChange, gameAudio }) {
  const homeRef = useRef(null);
  const [playSelected, setPlaySelected] = useState(false);

  useEffect(() => {
    const home = homeRef.current;

    if (!home) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) return;

    const context = gsap.context(() => {
      const title = home.querySelector(".game-title");
      const playButton = home.querySelector(".play-button");
      const difficultyButtons = home.querySelectorAll(".difficulty-button");
      const bestScores = home.querySelector(".best-scores");
      const scoreItems = home.querySelectorAll(".score-item");

      gsap.set(
        [title, playButton, ...difficultyButtons, bestScores, ...scoreItems],
        { clearProps: "opacity,transform,visibility" }
      );

      const intro = gsap.timeline({
        defaults: {
          ease: "back.out(1.7)",
        },
      });

      intro
        .from(title, {
          opacity: 0,
          scale: 0.85,
          y: -20,
          duration: 0.7,
        })
        .from(
          playButton,
          {
            opacity: 0,
            scale: 0.85,
            y: 10,
            duration: 0.4,
          },
          "-=0.2"
        )
        .from(
          difficultyButtons,
          {
            opacity: 0,
            y: 12,
            stagger: 0.08,
            duration: 0.35,
          },
          "-=0.15"
        )
        .from(
          bestScores,
          {
            opacity: 0,
            y: 15,
            duration: 0.4,
          },
          "-=0.1"
        );

      gsap.to(title, {
        y: -5,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.from(scoreItems, {
        opacity: 0,
        scale: 0.9,
        y: 8,
        stagger: 0.08,
        delay: 0.8,
        duration: 0.35,
        ease: "back.out(1.5)",
      });
    }, home);

    return () => context.revert();
  }, []);

  const animatePlay = () => {
    setPlaySelected(true);

    const button = homeRef.current?.querySelector(".play-button");

    if (!button) return;

    gsap.killTweensOf(button);

    gsap.timeline({
      onComplete: onPlay,
    })
      .to(button, {
        scale: 0.92,
        duration: 0.09,
        ease: "power2.in",
      })
      .to(button, {
        scale: 1.05,
        duration: 0.16,
        ease: "back.out(3)",
      })
      .to(button, {
        scale: 1,
        duration: 0.16,
      });
  };

  return (
    <main className="home" ref={homeRef}>
      <button
        className="music-toggle"
        type="button"
        onClick={gameAudio.toggleMusic}
        aria-label={gameAudio.musicEnabled ? "Mute background music" : "Enable background music"}
        title={gameAudio.musicEnabled ? "Mute music" : "Enable music"}
      >
        <span aria-hidden="true">{gameAudio.musicEnabled ? "🎵" : "🔇"}</span>
      </button>

      <div className="game-screen" aria-label="Pokemon Memory game menu">
        <section className="menu">
          <h1 className="game-title">
            Pokemon
            <span>Memory</span>
            Game
          </h1>

          <button
            className={`play-button ${playSelected ? "is-selected" : ""}`}
            type="button"
            aria-label="Play Pokemon Memory Game"
            onClick={animatePlay}
          >
            <span aria-hidden="true">▶</span>
            <span>Play</span>
          </button>

          <DifficultySelector
            selectedDifficulty={selectedDifficulty}
            onDifficultyChange={onDifficultyChange}
          />

          <BestScores />
        </section>
      </div>
    </main>
  );
}

export default Home;
