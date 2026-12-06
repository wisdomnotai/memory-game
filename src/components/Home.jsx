import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import DifficultySelector from "./DifficultySelector";
import BestScores from "./BestScores";

function Home() {
  const homeRef = useRef(null);
  const [playSelected, setPlaySelected] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const context = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: "back.out(1.7)" } });

      intro
        .from(".game-title", {
          opacity: 0,
          scale: 0.72,
          y: -24,
          rotation: -2,
          duration: 0.85,
        })
        .from(".play-button", {
          opacity: 0,
          scale: 0,
          rotation: -8,
          duration: 0.5,
        }, "-=0.35")
        .from(".difficulty-button", {
          opacity: 0,
          x: (index) => (index === 0 ? -40 : index === 2 ? 40 : 0),
          y: 18,
          scale: 0.85,
          stagger: 0.09,
          duration: 0.45,
        }, "-=0.2")
        .from(".best-scores", {
          opacity: 0,
          y: 30,
          scale: 0.94,
          duration: 0.55,
        }, "-=0.15");

      gsap.to(".game-title", {
        y: -5,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".home::before", {
        opacity: 0.72,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.from(".score-item", {
        opacity: 0,
        scale: 0.8,
        y: 12,
        stagger: 0.08,
        delay: 1,
        duration: 0.4,
        ease: "back.out(1.5)",
      });
    }, homeRef);

    return () => context.revert();
  }, []);

  const animatePlay = () => {
    setPlaySelected(true);

    gsap.timeline()
      .to(".play-button", { scale: 0.86, duration: 0.09, ease: "power2.in" })
      .to(".play-button", { scale: 1.08, duration: 0.16, ease: "back.out(3)" })
      .to(".play-button", { scale: 1, duration: 0.16 });
  };

  return (
    <main className="home" ref={homeRef}>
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
            onClick={animatePlay}
          >
            ▶ Play
          </button>

          <DifficultySelector />

          <BestScores />
        </section>
      </div>
    </main>
  );
}

export default Home;
