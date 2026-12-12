"use client";

import { useEffect, useRef, useState } from "react";

// HIS-05: there are no real recordings in the prototype, so the browser reads the raw text aloud.
export function PlayButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "playing" | "paused">("idle");
  const [progress, setProgress] = useState(0);
  const [unsupported, setUnsupported] = useState(false);
  const mine = useRef(false);

  // leaving the page or the row stops our playback
  useEffect(
    () => () => {
      if (mine.current && typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    },
    []
  );

  const play = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return setUnsupported(true);
    if (state === "paused") {
      speechSynthesis.resume();
      return setState("playing");
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 1.05;
    u.onboundary = (e) => setProgress(Math.min(1, (e.charIndex + (e.charLength || 0)) / text.length));
    u.onend = () => {
      mine.current = false;
      setState("idle");
      setProgress(1);
    };
    u.onerror = () => {
      mine.current = false;
      setState("idle");
    };
    mine.current = true;
    setProgress(0);
    setState("playing");
    speechSynthesis.speak(u);
  };
  const pause = () => {
    speechSynthesis.pause();
    setState("paused");
  };
  const stop = () => {
    speechSynthesis.cancel();
    mine.current = false;
    setState("idle");
    setProgress(0);
  };

  if (unsupported) {
    return (
      <p role="status" className="text-sm text-ink">
        This browser can&apos;t read text aloud, so sample playback isn&apos;t available here.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Playback for ${label}`}>
      {state === "playing" ? (
        <button type="button" onClick={pause} aria-label={`Pause ${label}`} className="m-link min-h-11 text-sm text-ink">
          Pause
        </button>
      ) : (
        <button type="button" onClick={play} aria-label={`${state === "paused" ? "Resume" : "Play"} ${label}`} className="m-link min-h-11 text-sm text-ink">
          {state === "paused" ? "Resume" : "Play"}
        </button>
      )}
      {state !== "idle" && (
        <button type="button" onClick={stop} aria-label={`Stop ${label}`} className="m-link min-h-11 text-sm text-ink">
          Stop
        </button>
      )}
      {state !== "idle" && (
        <>
          <span aria-hidden className="h-1 w-24 overflow-hidden rounded-full bg-[#dde8f3]">
            <span className="block h-full rounded-full bg-amber" style={{ width: `${Math.round(progress * 100)}%` }} />
          </span>
          <span role="status" className="text-xs text-muted-foreground">
            {state === "paused" ? "Paused. " : ""}Sample playback, read by your browser
          </span>
        </>
      )}
    </div>
  );
}
