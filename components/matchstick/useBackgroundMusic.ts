import { useCallback, useEffect, useRef } from "react";
import { createBackgroundMusic } from "../../lib/backgroundMusic";

export function useBackgroundMusic(enabled: boolean) {
  const player = useRef<ReturnType<typeof createBackgroundMusic> | null>(null);

  useEffect(() => {
    const music = createBackgroundMusic(
      new Audio("./matchstick-beat.mp3"),
      () => document.hidden,
    );
    player.current = music;
    // Touch browsers grant activation on release rather than pointerdown.
    const events = ["click", "pointerup", "keydown", "visibilitychange"];
    events.forEach((event) => document.addEventListener(event, music.sync));
    return () => {
      events.forEach((event) =>
        document.removeEventListener(event, music.sync),
      );
      music.dispose();
      player.current = null;
    };
  }, []);

  useEffect(() => {
    player.current?.setEnabled(enabled);
  }, [enabled]);
  return useCallback(
    (suspended: boolean) => player.current?.setSuspended(suspended),
    [],
  );
}
