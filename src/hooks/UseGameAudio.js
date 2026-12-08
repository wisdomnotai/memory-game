import { useCallback, useEffect, useRef, useState } from "react";
import backgroundMusicUrl from "../assets/audio/background.mp3";

const MUSIC_PREFERENCE_KEY = "pokemon-memory-music-enabled";

function getSavedMusicPreference() {
  try {
    const saved = localStorage.getItem(MUSIC_PREFERENCE_KEY);
    return saved === null ? true : saved === "true";
  } catch {
    return true;
  }
}

function useGameAudio() {
  const audioContext = useRef(null);
  const musicAudio = useRef(null);
  const [musicEnabled, setMusicEnabled] = useState(getSavedMusicPreference);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  const getAudioContext = useCallback(() => {
    if (!audioContext.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioContext.current = new AudioContextClass();
    }
    if (audioContext.current?.state === "suspended") audioContext.current.resume();
    return audioContext.current;
  }, []);

  const playTone = useCallback((frequency, duration = 0.12, type = "square", volume = 0.08) => {
    if (!sfxEnabled) return;
    const context = getAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }, [getAudioContext, sfxEnabled]);

  const startMusic = useCallback(() => {
    if (!musicEnabled) return;

    if (!musicAudio.current) {
      const audio = new Audio(backgroundMusicUrl);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0.45;
      musicAudio.current = audio;
    }

    if (musicAudio.current.paused) {
      const playPromise = musicAudio.current.play();
      if (playPromise !== undefined) playPromise.catch(() => {});
    }
  }, [musicEnabled]);

  const stopMusic = useCallback(() => {
    if (musicAudio.current && !musicAudio.current.paused) {
      musicAudio.current.pause();
      musicAudio.current.currentTime = 0;
    }
  }, []);

  const toggleMusic = useCallback(() => {
    setMusicEnabled((previous) => {
      const next = !previous;
      try {
        localStorage.setItem(MUSIC_PREFERENCE_KEY, String(next));
      } catch {
        // Storage may be unavailable in restricted browser contexts.
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!musicEnabled) {
      stopMusic();
      return;
    }

    startMusic();
    const handleFirstInteraction = () => startMusic();
    window.addEventListener("pointerdown", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, [musicEnabled, startMusic, stopMusic]);

  useEffect(() => () => {
    if (musicAudio.current) {
      musicAudio.current.pause();
      musicAudio.current.src = "";
      musicAudio.current.load();
      musicAudio.current = null;
    }
    if (audioContext.current) {
      audioContext.current.close();
      audioContext.current = null;
    }
  }, []);

  return {
    startMusic,
    stopMusic,
    playSelect: () => playTone(520, 0.08),
    playSuccess: () => playTone(784, 0.15),
    playGameOver: () => {
      playTone(300, 0.2);
      window.setTimeout(() => playTone(220, 0.3), 180);
    },
    playVictory: () => {
      playTone(523, 0.15);
      window.setTimeout(() => playTone(659, 0.15), 150);
      window.setTimeout(() => playTone(784, 0.3), 300);
    },
    musicEnabled,
    sfxEnabled,
    toggleMusic,
    toggleSfx: useCallback(() => setSfxEnabled((previous) => !previous), []),
  };
}

export default useGameAudio;
