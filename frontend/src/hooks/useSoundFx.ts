"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Optional Web Audio API synthesizer for playful UI pops & transitions.
 * Sound is strictly OFF by default per GitWrapped accessibility guidelines.
 */
export function useSoundFx() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback(
    (freq: number, duration = 0.08, type: OscillatorType = "triangle") => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        if (!ctxRef.current) {
          const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume();
        }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch {
        // Ignore audio errors when blocked by browser autoplay policy
      }
    },
    [soundEnabled]
  );

  const playSlide = useCallback(() => playTone(520, 0.07, "triangle"), [playTone]);
  const playPop = useCallback(() => playTone(740, 0.06, "sine"), [playTone]);
  const playWin = useCallback(() => {
    playTone(523.25, 0.08, "triangle");
    setTimeout(() => playTone(659.25, 0.08, "triangle"), 70);
    setTimeout(() => playTone(783.99, 0.14, "triangle"), 140);
  }, [playTone]);

  return {
    soundEnabled,
    setSoundEnabled,
    toggleSound: () => setSoundEnabled((prev) => !prev),
    playSlide,
    playPop,
    playWin,
  };
}
