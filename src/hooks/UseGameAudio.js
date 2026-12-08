import { useCallback, useEffect, useRef, useState } from "react";

function useGameAudio() {
  const audioContext = useRef(null);
  const [sfxEnabled, setSfxEnabled] = useState(true);

  const getAudioContext = useCallback(() => {
    if (!audioContext.current) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioContext.current = new AudioContextClass();
    }

    if (audioContext.current?.state === "suspended") {
      audioContext.current.resume();
    }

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

  const toggleSfx = useCallback(() => {
    setSfxEnabled((previous) => !previous);
  }, []);

  useEffect(() => () => {
    if (audioContext.current) {
      audioContext.current.close();
      audioContext.current = null;
    }
  }, []);

  return {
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
    sfxEnabled,
    toggleSfx,
  };
}

export default useGameAudio;
