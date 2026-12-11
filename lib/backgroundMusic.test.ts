import assert from "node:assert/strict";
import { it } from "node:test";
import { createBackgroundMusic } from "./backgroundMusic";

function setup() {
  let hidden = false;
  let plays = 0;
  let blocked = false;
  const audio = {
    paused: true,
    loop: false,
    volume: 1,
    preload: "",
    currentTime: 12,
    play() {
      plays++;
      if (blocked) return Promise.reject(new Error("NotAllowedError"));
      this.paused = false;
      return Promise.resolve();
    },
    pause() {
      this.paused = true;
    },
    removeAttribute() {},
    load() {},
  };
  const player = createBackgroundMusic(
    audio as unknown as HTMLAudioElement,
    () => hidden,
  );
  return {
    audio,
    player,
    plays: () => plays,
    hide: (value: boolean) => {
      hidden = value;
    },
    block: (value: boolean) => {
      blocked = value;
    },
  };
}

it("loops music and preserves position while toggling or backgrounding", () => {
  const s = setup();
  s.player.sync();
  assert.equal(s.plays(), 0);
  s.player.setEnabled(true);
  assert.equal(s.audio.loop, true);
  assert.equal(s.audio.volume, 0.25);
  s.hide(true);
  s.player.sync();
  assert.equal(s.audio.paused, true);
  s.hide(false);
  s.player.sync();
  assert.equal(s.audio.paused, false);
  s.player.setEnabled(false);
  s.player.sync();
  assert.equal(s.audio.paused, true);
  assert.equal(s.audio.currentTime, 12);
});

it("keeps music paused until microphone ownership is released", () => {
  const s = setup();
  s.player.setEnabled(true);
  s.player.setSuspended(true);
  s.player.sync();
  s.player.setEnabled(true);
  assert.equal(s.audio.paused, true);
  s.player.setSuspended(false);
  assert.equal(s.audio.paused, false);
  s.player.setSuspended(true);
  s.player.setEnabled(false);
  s.player.setSuspended(false);
  assert.equal(s.audio.paused, true);
});

it("retries blocked playback on a later gesture and stays stopped after disposal", async () => {
  const s = setup();
  s.block(true);
  s.player.setEnabled(true);
  await Promise.resolve();
  assert.equal(s.audio.paused, true);
  s.block(false);
  s.player.sync();
  assert.equal(s.audio.paused, false);
  s.player.dispose();
  s.player.sync();
  assert.equal(s.audio.paused, true);
  assert.equal(s.plays(), 2);
});
