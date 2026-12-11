export function createBackgroundMusic(
  audio: HTMLAudioElement,
  hidden: () => boolean,
) {
  let enabled = false;
  let suspended = false;
  let disposed = false;
  audio.loop = true;
  audio.volume = 0.25;
  audio.preload = "none";
  const sync = () => {
    if (disposed || !enabled || suspended || hidden()) audio.pause();
    else if (audio.paused) void audio.play().catch(() => {});
  };
  return {
    sync,
    setEnabled(value: boolean) {
      enabled = value;
      sync();
    },
    setSuspended(value: boolean) {
      suspended = value;
      sync();
    },
    dispose() {
      disposed = true;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    },
  };
}
