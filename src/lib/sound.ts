"use client";

// SET-03 start and stop sounds: a short, soft tone made with the Web Audio API (no sound files).
let ctx: AudioContext | null = null;

export function playTone(kind: "start" | "stop") {
  try {
    ctx ??= new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = kind === "start" ? 660 : 440;
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.08, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  } catch {
    /* no audio output: the sound is a nicety, never required */
  }
}
