import * as React from "react";

interface ClickWave {
  id: number;
  x: number;
  y: number;
  size: number;
}

const WAVE_DURATION_MS = 560;

/**
 * Provides expanding radial click-wave overlays for tactile button feedback.
 * Wave keyframes run only when prefers-reduced-motion is not set (enforced in CSS and JS).
 */
export function useClickWaves(disabled = false) {
  const [waves, setWaves] = React.useState<ClickWave[]>([]);
  const nextId = React.useRef(0);
  const timersRef = React.useRef<number[]>([]);

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
      timers.length = 0;
    };
  }, []);

  const triggerWave = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (disabled) return;
      if (
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const isKeyboard = event.detail === 0;
      const x = isKeyboard ? rect.width / 2 : event.clientX - rect.left;
      const y = isKeyboard ? rect.height / 2 : event.clientY - rect.top;
      const size = Math.max(rect.width, rect.height) * 2.1;
      const id = ++nextId.current;

      setWaves((prev) => [...prev.slice(-3), { id, x, y, size }]);
      const timer = window.setTimeout(() => {
        setWaves((prev) => prev.filter((wave) => wave.id !== id));
        timersRef.current = timersRef.current.filter((t) => t !== timer);
      }, WAVE_DURATION_MS);
      timersRef.current.push(timer);
    },
    [disabled],
  );

  const waveElements = React.useMemo(
    () =>
      waves.map((wave) => (
        <span
          key={wave.id}
          aria-hidden="true"
          className="bc-click-wave"
          style={{
            left: wave.x,
            top: wave.y,
            width: wave.size,
            height: wave.size,
          }}
        />
      )),
    [waves],
  );

  return { triggerWave, waveElements };
}
