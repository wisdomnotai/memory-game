
import { useCallback, useEffect, useRef, useState } from "react";

function useGameAudio() {
  const audioContext = useRef(null);
  const musicTimer = useRef(null);
  const musicNote = useRef(0);

  const [musicEnabled, setMusicEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  const getAudioContext = useCallback(() => {
    if (!audioContext.current) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      audioContext.current = new AudioContextClass();
    }

    if (audioContext.current.state === "suspended") {
      audioContext.current.resume();
    }

    return audioContext.current;
  }, []);

  const playTone = useCallback(
    (frequency, duration = 0.12, type = "square", volume = 0.08) => {
      if (!sfxEnabled) return;

      const context = getAudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(
        frequency,
        context.currentTime
      );

      gain.gain.setValueAtTime(volume, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        context.currentTime + duration
      );

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    },
    [getAudioContext, sfxEnabled]
  );

  const startMusic = useCallback(() => {
    if (!musicEnabled || musicTimer.current) return;

    const context = getAudioContext();

    // Original retro-style melody
    const melody = [
      523, 659, 784, 659,
      587, 698, 880, 698,
      523, 659, 784, 988,
      880, 784, 659, 523,
    ];

    const playNextNote = () => {
      if (!musicEnabled) return;

      const frequency = melody[musicNote.current];

      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "square";
      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0.025, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        context.currentTime + 0.16
      );

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.start();
      oscillator.stop(context.currentTime + 0.16);

      musicNote.current =
        (musicNote.current + 1) % melody.length;
    };

    playNextNote();

    musicTimer.current = setInterval(playNextNote, 220);
  }, [getAudioContext, musicEnabled]);

  const stopMusic = useCallback(() => {
    if (musicTimer.current) {
      clearInterval(musicTimer.current);
      musicTimer.current = null;
    }
  }, []);

  const toggleMusic = () => {
    setMusicEnabled((previous) => !previous);
  };

  const toggleSfx = () => {
    setSfxEnabled((previous) => !previous);
  };

  useEffect(() => {
    if (!musicEnabled) {
      stopMusic();
    }

    return () => stopMusic();
  }, [musicEnabled, stopMusic]);

  useEffect(() => {
    return () => {
      stopMusic();
      audioContext.current?.close();
    };
  }, [stopMusic]);

  return {
    startMusic,
    stopMusic,
    playSelect: () => playTone(520, 0.08),
    playSuccess: () => playTone(784, 0.15),
    playGameOver: () => {
      playTone(300, 0.2);
      setTimeout(() => playTone(220, 0.3), 180);
    },
    playVictory: () => {
      playTone(523, 0.15);
      setTimeout(() => playTone(659, 0.15), 150);
      setTimeout(() => playTone(784, 0.3), 300);
    },
    musicEnabled,
    sfxEnabled,
    toggleMusic,
    toggleSfx,
  };
}

export default useGameAudio;
