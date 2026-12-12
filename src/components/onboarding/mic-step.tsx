"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { MICS } from "@/lib/mock/settings";
import { useAccount, useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// ONB-04, the prototype's one real audio feature: getUserMedia and an AnalyserNode drive the level bar.
// If the browser blocks the mic (or has no getUserMedia), a sample level moves instead.

const QUIET = 4; // level out of 100 below which we count as silence
const QUIET_MS = 3000;

function useMicLevel() {
  const [level, setLevel] = useState(0);
  const [source, setSource] = useState<"asking" | "real" | "sample">("asking");
  const [quiet, setQuiet] = useState(false);

  useEffect(() => {
    let stopped = false;
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let raf = 0;
    let timer = 0;

    const sample = () => {
      setSource("sample");
      const t0 = performance.now();
      timer = window.setInterval(() => {
        const t = (performance.now() - t0) / 1000;
        setLevel(Math.round(34 + 18 * Math.sin(t * 2.3) + 10 * Math.sin(t * 5.1)));
      }, 120);
    };

    if (!navigator.mediaDevices?.getUserMedia) sample();
    else
      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((s) => {
          if (stopped) return s.getTracks().forEach((t) => t.stop());
          stream = s;
          ctx = new AudioContext();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 1024;
          ctx.createMediaStreamSource(s).connect(analyser);
          const buf = new Float32Array(analyser.fftSize);
          let loudAt = performance.now();
          setSource("real");
          const tick = () => {
            analyser.getFloatTimeDomainData(buf);
            const rms = Math.sqrt(buf.reduce((sum, v) => sum + v * v, 0) / buf.length);
            const l = Math.min(100, Math.round(rms * 400));
            const now = performance.now();
            if (l >= QUIET) loudAt = now;
            setLevel(l);
            setQuiet(now - loudAt > QUIET_MS);
            raf = requestAnimationFrame(tick);
          };
          tick();
        })
        .catch(() => !stopped && sample());

    // leaving the step: stop every track and close the audio context
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close();
    };
  }, []);

  return { level, source, quiet };
}

export function MicStep() {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const reduced = useReducedMotion();
  const { level, source, quiet } = useMicLevel();
  const { selected, disconnected } = account!.settings.mic;

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="font-medium text-ink">Microphone</legend>
        <div className="mt-2 grid gap-2">
          {MICS.filter((m) => !disconnected.includes(m.id)).map((m) => (
            <label key={m.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-surface px-4 ring-1 ring-line">
              <input
                type="radio"
                name="onb-mic"
                className="size-4 accent-[var(--wf-amber)]"
                checked={selected === m.id}
                onChange={() => updateSettings((s) => ({ mic: { ...s.mic, selected: m.id } }))}
              />
              <span className="font-medium text-ink">{m.name}</span>
              {m.systemDefault && <span className="text-sm text-muted-foreground">System default</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
        <p id="mic-level-label" className="font-medium text-ink">
          Say something. The bar follows your voice.
        </p>
        <div
          role="meter"
          aria-labelledby="mic-level-label"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={level}
          aria-valuetext={`Level ${level} of 100`}
          className="mt-4"
        >
          {reduced ? (
            <p className="font-mono text-3xl text-ink">
              {level}
              <span className="text-base text-muted-foreground"> / 100</span>
            </p>
          ) : (
            <div className="h-4 overflow-hidden rounded-full bg-[#dde8f3]">
              <div
                className={cn("h-full rounded-full", level < QUIET ? "bg-[#c9d6e6]" : level > 85 ? "bg-amber" : "bg-success")}
                style={{ width: `${Math.max(2, level)}%` }}
              />
            </div>
          )}
        </div>
        <div aria-live="polite" className="mt-3 text-sm">
          {source === "asking" && <p className="text-muted-foreground">Asking the browser for the mic.</p>}
          {source === "real" && !quiet && <p className="text-success">Live from your mic.</p>}
          {source === "real" && quiet && (
            <p className="font-medium text-ink">We can barely hear you. Move closer or check the mic is not muted.</p>
          )}
          {source === "sample" && <p className="font-medium text-ink">Mic blocked by the browser, showing a sample level.</p>}
        </div>
      </div>
    </div>
  );
}
