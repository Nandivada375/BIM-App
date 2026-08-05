import { useEffect, useState } from "react";

/**
 * Sampled frame rate for the status bar. Reported once a second so the number
 * is readable, and it never re-renders anything but the status bar.
 */
export function useFrameStats(enabled: boolean) {
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setFps(null);
      return;
    }
    let frames = 0;
    let last = performance.now();
    let handle = 0;

    const tick = () => {
      frames++;
      const now = performance.now();
      if (now - last >= 1000) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      handle = requestAnimationFrame(tick);
    };

    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }, [enabled]);

  return fps;
}
