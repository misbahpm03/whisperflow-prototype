"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangesPanel } from "@/components/dictate/changes-panel";
import { MicStep } from "@/components/onboarding/mic-step";
import { IdeExtension } from "@/components/onboarding/ide-extension";
import { MotionPrefs } from "@/components/app/motion-prefs";
import { PasteList } from "@/components/settings/paste-list";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { countWords, processClip, type Level } from "@/lib/dictation";
import { matchesHotkey, releasesHotkey } from "@/lib/hotkeys";
import { CLIPS } from "@/lib/mock/clips";
import { findGuarded, splitSentences } from "@/lib/guard";
import { playTone } from "@/lib/sound";
import { useAccount, useAppStore, type Writes } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { cn } from "@/lib/utils";

// Onboarding (build step 7): role picker (ONB-02), permissions and hotkey check (ONB-03), mic level test (ONB-04),
// guided first dictation (ONB-05). A focused page outside the app shell.

const ALL_STEPS = [
  { id: "role", title: "What do you mostly write?" },
  { id: "permissions", title: "Let WhisperFlow hear you and type for you" },
  { id: "mic", title: "Check your microphone" },
  // ONB-06: only for people who write code prompts
  { id: "ide", title: "Add the editor extension" },
  // ONB-07: optional
  { id: "terms", title: "Teach WhisperFlow your words" },
  { id: "practice", title: "Try your first dictation" },
] as const;

const ROLES: { id: Writes; label: string; note: string; defaults: { defaultApp: "code" | "chat"; cleanupLevel: Level; promptTip: boolean } }[] = [
  { id: "code", label: "Code prompts", note: "Starts in Code editor with Light clean-up, and points you to Prompt Mode.", defaults: { defaultApp: "code", cleanupLevel: "light", promptTip: true } },
  { id: "messages", label: "Messages and email", note: "Starts in Chat with Standard clean-up.", defaults: { defaultApp: "chat", cleanupLevel: "standard", promptTip: false } },
  { id: "both", label: "Both", note: "Starts in Chat with Standard clean-up, and points you to Prompt Mode.", defaults: { defaultApp: "chat", cleanupLevel: "standard", promptTip: true } },
];

const PRACTICE = CLIPS.find((c) => c.id === "guard")!;

export function WelcomeScreen() {
  const hydrated = useHydrated();
  const account = useAccount();
  const router = useRouter();
  const setOnboardingDone = useAppStore((s) => s.setOnboardingDone);
  const setFlash = useAppStore((s) => s.setFlash);
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (hydrated && !account) router.replace("/login");
  }, [hydrated, account, router]);

  // each step's h1 takes focus, so the change is announced
  useEffect(() => {
    if (first.current) return void (first.current = false);
    heading.current?.focus();
  }, [step]);

  if (!hydrated || !account) {
    return (
      <div className="min-h-dvh bg-sky" aria-busy="true">
        <p className="sr-only">Loading</p>
      </div>
    );
  }

  const leave = (finished: boolean) => {
    setOnboardingDone(true);
    if (finished) setFlash("You're set up");
    router.push("/dictate");
  };
  const writes = account.settings.writes;
  const STEPS = ALL_STEPS.filter((s) => s.id !== "ide" || writes === "code" || writes === "both");
  const last = step === STEPS.length - 1;

  return (
    <div className="min-h-dvh bg-sky">
      <header className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <Logo href="/dictate" />
        <p className="text-sm font-medium text-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </p>
      </header>
      <div className="mx-auto max-w-2xl px-4 pb-16 sm:px-8">
        <ol aria-hidden className="mt-2 grid gap-2" style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }}>
          {STEPS.map((s, i) => (
            <li key={s.id} className={cn("h-1.5 rounded-full", i <= step ? "bg-amber" : "bg-[#c9d6e6]")} />
          ))}
        </ol>
        <main id="main" className="mt-8">
          <section aria-labelledby="step-title" className="space-y-6">
            <div>
              <p className="wf-eyebrow text-[11px] text-muted-foreground">
                Step {step + 1} of {STEPS.length}
              </p>
              <h1 id="step-title" ref={heading} tabIndex={-1} className="mt-2 font-serif text-4xl text-ink">
                {STEPS[step].title}
              </h1>
            </div>
            {STEPS[step].id === "role" && <RoleStep />}
            {STEPS[step].id === "permissions" && <PermissionsStep />}
            {STEPS[step].id === "mic" && <MicStep />}
            {STEPS[step].id === "ide" && (
              <div className="space-y-4">
                <p className="text-muted-foreground">Add the VS Code or Cursor extension so Prompt Mode can see your open file.</p>
                <IdeExtension onSkip={() => setStep(step + 1)} />
              </div>
            )}
            {STEPS[step].id === "terms" && (
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Optional. Paste names, product words or repo terms so they&apos;re spelled your way from the first dictation. You can skip this.
                </p>
                <PasteList compact />
              </div>
            )}
            {STEPS[step].id === "practice" && <PracticeStep />}
          </section>

          <nav aria-label="Setup" className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6">
            {step > 0 && (
              <Button type="button" variant="quiet" size="lg" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            <Button type="button" size="lg" onClick={() => (last ? leave(true) : setStep(step + 1))}>
              {last ? "Finish" : "Next"}
            </Button>
            <button type="button" onClick={() => leave(false)} className="m-link ml-auto min-h-11 text-sm text-ink">
              Skip setup
            </button>
          </nav>
        </main>
      </div>
      <p aria-live="polite" className="sr-only">
        {`Step ${step + 1} of ${STEPS.length}: ${STEPS[step].title}`}
      </p>
      <MotionPrefs />
    </div>
  );
}

/** ONB-02: the answer sets the starting target, the clean-up level and the Prompt Mode tip on Dictate. */
function RoleStep() {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const writes = account!.settings.writes;
  return (
    <fieldset>
      <legend className="text-muted-foreground">This sets your starting defaults. You can skip it and change them later.</legend>
      <div className="mt-4 grid gap-3">
        {ROLES.map((r) => (
          <label
            key={r.id}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-2xl bg-surface p-4 ring-1 ring-line has-[:checked]:ring-2 has-[:checked]:ring-amber",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber"
            )}
          >
            <input
              type="radio"
              name="writes"
              className="mt-1 size-4 accent-[var(--wf-amber)]"
              checked={writes === r.id}
              onChange={() => updateSettings(() => ({ writes: r.id, ...r.defaults }))}
            />
            <span>
              <span className="block font-medium text-ink">{r.label}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{r.note}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type Perm = "idle" | "granting" | "granted" | "denied";

function PermissionRow({ name, why, state, onChange }: { name: string; why: string; state: Perm; onChange: (p: Perm) => void }) {
  const [mockNote, setMockNote] = useState(false);
  const grant = () => {
    onChange("granting");
    setTimeout(() => onChange("granted"), 1200);
  };
  return (
    <li className={cn("rounded-2xl p-4 ring-1", state === "denied" ? "bg-[#f6e3c6] ring-amber/40" : "bg-surface ring-line")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-medium text-ink">{name}</p>
          <p className="text-sm text-muted-foreground">{why}</p>
        </div>
        <div aria-live="polite" className="flex items-center gap-3">
          {state === "granted" && (
            <p className="flex items-center gap-1.5 font-medium text-success">
              <span aria-hidden className="grid size-6 place-items-center rounded-full bg-success text-xs text-[#fbfdff]">
                ✓
              </span>
              Allowed
            </p>
          )}
          {state === "granting" && (
            <p className="text-sm text-muted-foreground" role="status">
              Waiting for macOS
            </p>
          )}
          {(state === "idle" || state === "denied") && (
            <>
              <Button type="button" className="h-11 px-5" onClick={grant} aria-label={`Grant ${name}`}>
                Grant
              </Button>
              {state === "idle" && (
                <button type="button" className="m-link min-h-11 text-sm text-ink" onClick={() => onChange("denied")} aria-label={`Deny ${name}`}>
                  Deny
                </button>
              )}
            </>
          )}
        </div>
      </div>
      {state === "granting" && (
        <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#dde8f3]">
          <div className="h-full w-full origin-left animate-[wf-grant_1.2s_ease-out] rounded-full bg-amber" />
        </div>
      )}
      {state === "denied" && (
        <p role="status" className="mt-3 text-sm text-ink">
          {name} is off, so WhisperFlow can&apos;t {name === "Microphone" ? "hear you" : "type into your apps"}. You can still continue and turn it on later.{" "}
          <Link href="/help/permissions" target="_blank" className="m-link font-medium">
            How to turn it on<span className="sr-only"> (opens in a new tab)</span>
          </Link>
        </p>
      )}
      <p className="mt-2 text-sm">
        <button type="button" className="m-link min-h-11 text-muted-foreground" aria-expanded={mockNote} onClick={() => setMockNote((v) => !v)}>
          Open System Settings (mock)
        </button>
        {mockNote && (
          <span className="ml-2 text-muted-foreground">
            In the desktop app this opens System Settings, Privacy and Security, {name}. Nothing opens in this prototype.
          </span>
        )}
      </p>
    </li>
  );
}

/** ONB-03: two simulated macOS permissions, then a real test of the dictation hotkey. */
function PermissionsStep() {
  const account = useAccount();
  const record = account!.settings.hotkeys.record;
  const [mic, setMic] = useState<Perm>("idle");
  const [acc, setAcc] = useState<Perm>("idle");
  const [pressed, setPressed] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!matchesHotkey(e, record)) return;
      e.preventDefault();
      setBlocked(false);
      setPressed(true);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [record]);

  return (
    <div className="space-y-6">
      <ul className="grid gap-3">
        <PermissionRow name="Microphone" why="So WhisperFlow can hear you while you hold the hotkey." state={mic} onChange={setMic} />
        <PermissionRow name="Accessibility" why="So the desktop app can type your words into other apps." state={acc} onChange={setAcc} />
      </ul>

      <div className="rounded-2xl bg-surface p-4 ring-1 ring-line">
        <p className="font-medium text-ink">
          Press your dictation hotkey to test it: <kbd className="rounded-md bg-sky px-2 py-0.5 font-mono text-sm ring-1 ring-line">{record}</kbd>
        </p>
        <div aria-live="polite" className="mt-2 text-sm">
          {pressed ? (
            <p className="flex items-center gap-1.5 font-medium text-success">
              <span aria-hidden className="grid size-6 place-items-center rounded-full bg-success text-xs text-[#fbfdff]">
                ✓
              </span>
              Your hotkey works.
            </p>
          ) : blocked ? (
            <p className="rounded-xl bg-[#f6e3c6] px-3 py-2 text-ink">
              {record} didn&apos;t reach WhisperFlow. Another app may use it, or macOS Secure Input is on (often a password manager).{" "}
              <Link href="/help/hotkey-blocked" target="_blank" className="m-link font-medium">
                Fix a blocked hotkey<span className="sr-only"> (opens in a new tab)</span>
              </Link>
            </p>
          ) : (
            <p className="text-muted-foreground">Waiting for the keys.</p>
          )}
        </div>
        {!pressed && !blocked && (
          <button type="button" className="m-link mt-1 min-h-11 text-sm text-muted-foreground" onClick={() => setBlocked(true)}>
            Simulate a blocked hotkey
          </button>
        )}
      </div>
    </div>
  );
}

type Result = { raw: string; final: string; guarded: ReturnType<typeof findGuarded>; dict: { from: string; to: string }[] };

/** ONB-05: the guard clip through the real pipeline, saved to History, with the diff open. */
function PracticeStep() {
  const account = useAccount();
  const addHistory = useAppStore((s) => s.addHistory);
  const { hotkeys, cleanupLevel, behaviour } = account!.settings;
  const dictionary = account!.dictionary;
  const [phase, setPhase] = useState<"idle" | "recording" | "processing" | "short">("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [box, setBox] = useState("");
  const started = useRef(0);
  const live = useRef({ phase, cleanupLevel, dictionary, sounds: behaviour.sounds });
  live.current = { phase, cleanupLevel, dictionary, sounds: behaviour.sounds };

  const start = () => {
    if (live.current.phase === "recording" || live.current.phase === "processing") return;
    started.current = Date.now();
    if (live.current.sounds) playTone("start");
    setPhase("recording");
  };
  const stop = () => {
    if (live.current.phase !== "recording") return;
    if (Date.now() - started.current < 300) return setPhase("short");
    if (live.current.sounds) playTone("stop");
    setPhase("processing");
    setTimeout(() => {
      const { cleanupLevel: level, dictionary: terms } = live.current;
      const r = processClip(PRACTICE, level, terms);
      if (r.silent) return setPhase("idle");
      addHistory({
        app: "page",
        mode: "dictation",
        level,
        clipId: PRACTICE.id,
        raw: r.raw,
        cleaned: r.cleaned,
        final: r.final,
        words: countWords(r.final),
        status: "inserted",
        guardKept: r.guard.kept.length > 0,
        dict: r.dict,
      });
      setBox(r.final);
      setResult({ raw: r.raw, final: r.final, guarded: splitSentences(r.raw).flatMap(findGuarded), dict: r.dict });
      setPhase("idle");
    }, 700);
  };
  const ctl = useRef({ start, stop });
  ctl.current = { start, stop };

  // the dictation hotkey works here too
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (!matchesHotkey(e, hotkeys.record)) return;
      e.preventDefault();
      if (!e.repeat) ctl.current.start();
    };
    const up = (e: KeyboardEvent) => releasesHotkey(e, hotkeys.record) && ctl.current.stop();
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
    };
  }, [hotkeys.record]);

  const status = { idle: "", recording: "Recording", processing: "Processing", short: "Hold a little longer" }[phase];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
        <p className="text-sm text-muted-foreground">Say this sentence. It has a &ldquo;not&rdquo; and a number, which clean-up must never change.</p>
        <p className="mt-2 font-mono text-[15px] leading-relaxed text-ink">&ldquo;{PRACTICE.raw}&rdquo;</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            aria-pressed={phase === "recording"}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              start();
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onKeyDown={(e) => {
              if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                e.preventDefault();
                start();
              }
            }}
            onKeyUp={(e) => (e.key === " " || e.key === "Enter") && stop()}
            className={cn(
              "min-h-12 touch-none rounded-full px-6 font-semibold select-none transition-[transform,background-color] duration-150",
              phase === "recording" ? "scale-95 bg-ink text-sky" : "bg-amber text-[#fff8ef]"
            )}
          >
            {phase === "recording" ? "Recording, let go to finish" : "Hold to record"}
          </button>
          <p className="text-sm text-muted-foreground">
            Or hold <kbd className="font-mono text-ink">{hotkeys.record}</kbd>
          </p>
        </div>
        <p role="status" className="mt-2 min-h-5 text-sm font-medium text-ink">
          {status}
        </p>
        <label htmlFor="practice-box" className="mt-2 block text-sm font-medium text-ink">
          Practice box, in this page
        </label>
        <textarea
          id="practice-box"
          rows={3}
          value={box}
          onChange={(e) => setBox(e.target.value)}
          placeholder="Your words land here"
          className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-4 py-3 text-ink"
        />
      </div>

      {result && (
        <div className="overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
          <p role="status" className="px-6 pt-5 text-ink">
            Clean-up removed the filler words, and kept <strong>can&apos;t</strong> and <strong>$400</strong> exactly as you said them. Saved to
            History.
          </p>
          <ChangesPanel raw={result.raw} final={result.final} guarded={result.guarded} dict={result.dict} reinsertLabel="Put in the box" onReinsert={setBox} />
        </div>
      )}
    </div>
  );
}
