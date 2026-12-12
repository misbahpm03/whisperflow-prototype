"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { OverlayPill, type PillPhase } from "@/components/dictate/overlay-pill";
import { ResultCard, type Latest } from "@/components/dictate/result-card";
import { TargetPanel, targetLabel, TARGETS, type AppId } from "@/components/dictate/target-panel";
import { Card } from "@/components/ui/card";
import { countWords, processClip, type Level } from "@/lib/dictation";
import { matchesHotkey, releasesHotkey } from "@/lib/hotkeys";
import { CLIPS, FILE_CLIP, FILE_MAX_SECONDS, FILE_TYPES, findClip, type Clip } from "@/lib/mock/clips";
import { notify } from "@/lib/notify";
import { isOnlineNow } from "@/lib/online";
import { useAccount, useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// Dictate (build step 2): CAP-01 hold to record, CAP-03 overlay, CAP-04 cancel, CAP-09 silence filter,
// CAP-12 dictate in the page, CAP-14 transcribe a file, INS-01 insert once, INS-03 paste last,
// INS-04 keep it when there is nowhere to paste, OUT-01/OUT-04 clean-up levels, OUT-02 meaning guard,
// OUT-03 what AI changed.

const MIN_HOLD_MS = 300;
const PROCESS_MS = 800;
const LEVELS: { id: Level; label: string }[] = [
  { id: "off", label: "Off" },
  { id: "light", label: "Light" },
  { id: "standard", label: "Standard" },
];

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    notify.success("Copied");
  } catch {
    notify.error("Couldn't copy", "pasting-fails", { description: "Your browser blocked the clipboard. Select the text and copy it." });
  }
}

export function DictateScreen() {
  const account = useAccount();
  const setCleanupLevel = useAppStore((s) => s.setCleanupLevel);
  const setOverlay = useAppStore((s) => s.setOverlay);
  const addHistory = useAppStore((s) => s.addHistory);
  const updateHistory = useAppStore((s) => s.updateHistory);
  const setDictate = useAppStore((s) => s.setDictate);
  const insertText = useAppStore((s) => s.insertText);
  const level = account?.settings.cleanupLevel ?? "standard";
  const hotkeys = account!.settings.hotkeys;

  const [clipId, setClipId] = useState(CLIPS[0].id);
  const [app, setApp] = useState<AppId>("chat");
  // the fields and cursor live in the store, so History can insert into the field that last had the cursor
  const { fields, cursor } = account!.dictate;
  const setFields = (fn: (f: Record<AppId, string>) => Record<AppId, string>) => setDictate((d) => ({ fields: fn(d.fields) }));
  const setCursor = (id: AppId, on: boolean) =>
    setDictate((d) => ({ cursor: { ...d.cursor, [id]: on }, lastCursor: on ? id : d.lastCursor === id ? null : d.lastCursor }));
  const [phase, setPhase] = useState<PillPhase>("idle");
  const [doneText, setDoneText] = useState("Done");
  const [elapsed, setElapsed] = useState(0);
  const [announce, setAnnounce] = useState("");
  const [latest, setLatest] = useState<Latest | null>(null);
  const [lastInsert, setLastInsert] = useState<{ app: AppId; text: string; entryId: string } | null>(null);
  const [busyFile, setBusyFile] = useState(false);

  // refs so the key handlers and timers always see the current values
  const live = useRef({ phase, clipId, app, fields, cursor, level, latest, lastInsert });
  live.current = { phase, clipId, app, fields, cursor, level, latest, lastInsert };
  const timers = useRef<{ tick?: ReturnType<typeof setInterval>; process?: ReturnType<typeof setTimeout>; rest?: ReturnType<typeof setTimeout> }>({});
  const pressedAt = useRef(0);
  const holding = useRef(false);
  const ids = { clip: useId(), level: useId(), file: useId() };

  const show = useCallback((p: PillPhase, said: string, restAfter?: number) => {
    setPhase(p);
    setAnnounce(said);
    clearTimeout(timers.current.rest);
    if (restAfter) timers.current.rest = setTimeout(() => setPhase("idle"), restAfter);
  }, []);

  const stopTimers = () => {
    clearInterval(timers.current.tick);
    clearTimeout(timers.current.process);
  };

  /** Put text at the simulated cursor of the active app (INS-01: once, final text only). */
  const insertAtCursor = useCallback(
    (text: string): AppId | null => {
      const { app, cursor } = live.current;
      if (!cursor[app]) return null;
      insertText(app, text);
      return app;
    },
    [insertText]
  );

  /** Finish a dictation: clean-up, guard, silence filter, insert or keep, history. */
  const finish = useCallback(
    (clip: Clip, mode: "dictation" | "file") => {
      const { level, app } = live.current;
      const r = processClip(clip, level);
      if (r.silent) {
        show("silent", "Didn't hear anything. Nothing was inserted.", 2600);
        return;
      }
      // PLT-04: offline, the dictation is kept and retried later; it never lands in the app
      const offline = mode === "dictation" && !isOnlineNow();
      const target = mode === "dictation" && !offline ? insertAtCursor(r.final) : null;
      const status = offline ? "offline" : target ? "inserted" : "not inserted";
      const entryId = addHistory({
        app: mode === "file" ? "file" : app,
        mode,
        level,
        clipId: clip.id,
        raw: r.raw,
        cleaned: r.cleaned,
        final: r.final,
        words: countWords(r.final),
        status,
        guardKept: r.guard.kept.length > 0,
      });
      const appLabel = mode === "file" ? "File upload" : targetLabel(app);
      setLatest({
        entryId,
        source: mode === "file" ? "Transcribed file" : clip.label,
        app: mode === "file" ? "file" : app,
        appLabel,
        level,
        raw: r.raw,
        cleaned: r.cleaned,
        final: r.final,
        guarded: r.guard.guarded,
        kept: r.guard.kept,
        status,
      });
      if (offline) {
        setDoneText("Saved offline");
        show("done", "Offline. Saved, and it retries when you're back.", 2600);
        notify.info("Offline, will retry", { description: "Your dictation is saved. It goes to History once you're back online." });
      } else if (target) {
        setLastInsert({ app: target, text: r.final, entryId });
        setDoneText("Inserted");
        show("done", `Inserted in ${appLabel}.`, 2600);
        notify.success("Inserted", { description: `Into the ${TARGETS.find((t) => t.id === target)?.field} in ${appLabel}.` });
      } else {
        setDoneText("Saved to History");
        show("done", "No text field in focus. Saved to History.", 2600);
        notify.info("Saved to History", {
          description: mode === "file" ? "Your transcript is ready to copy." : "No text field had the cursor, so nothing was inserted.",
          action: { label: "Copy", onClick: () => void copyText(r.final) },
        });
      }
    },
    [addHistory, show, insertAtCursor]
  );

  const startRecording = useCallback(() => {
    if (holding.current || live.current.phase === "recording" || live.current.phase === "processing") return;
    holding.current = true;
    pressedAt.current = performance.now();
    setElapsed(0);
    show("recording", "Recording");
    timers.current.tick = setInterval(() => setElapsed(performance.now() - pressedAt.current), 100);
  }, [show]);

  const stopRecording = useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    clearInterval(timers.current.tick);
    if (live.current.phase !== "recording") return;
    if (performance.now() - pressedAt.current < MIN_HOLD_MS) {
      show("short", "Hold a little longer.", 1800);
      return;
    }
    show("processing", "Processing");
    const clip = findClip(live.current.clipId) ?? CLIPS[0];
    timers.current.process = setTimeout(() => finish(clip, "dictation"), PROCESS_MS);
  }, [finish, show]);

  const cancel = useCallback(() => {
    const p = live.current.phase;
    if (p !== "recording" && p !== "processing") return false;
    holding.current = false;
    stopTimers();
    setBusyFile(false);
    show("cancelled", "Cancelled. Nothing was inserted.", 2000);
    return true;
  }, [show]);

  const pasteLast = useCallback(() => {
    const last = account?.history.find((h) => h.mode === "dictation" || h.mode === "file");
    if (!last) return notify.info("Nothing to paste yet", { description: "Dictate something first." });
    const target = insertAtCursor(last.final);
    if (!target) return notify.error("Click a text field first", "pasting-fails", { description: "Paste last needs a field with the cursor." });
    notify.success("Pasted your last dictation", { description: `Into ${targetLabel(target)}.` });
  }, [account?.history, insertAtCursor]);

  // page hotkeys: hold the record hotkey, the paste-last hotkey, Esc to cancel
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "Escape" && cancel()) return e.preventDefault();
      if (matchesHotkey(e, hotkeys.pasteLast)) {
        e.preventDefault();
        if (!e.repeat) pasteLast();
        return;
      }
      if (matchesHotkey(e, hotkeys.record)) {
        e.preventDefault();
        if (!e.repeat) startRecording();
      }
    };
    const up = (e: KeyboardEvent) => {
      if (holding.current && releasesHotkey(e, hotkeys.record)) stopRecording();
    };
    // a hold that loses the window (switching apps) ends like a release
    const blur = () => holding.current && stopRecording();
    addEventListener("keydown", down);
    addEventListener("keyup", up);
    addEventListener("blur", blur);
    return () => {
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      removeEventListener("blur", blur);
    };
  }, [hotkeys, cancel, pasteLast, startRecording, stopRecording]);

  useEffect(() => () => stopTimers(), []);

  /** Re-insert: replace the last insertion in its field, or insert at the cursor (OUT-03). */
  const reinsert = (text: string) => {
    if (!latest) return;
    const prev = lastInsert && lastInsert.entryId === latest.entryId ? lastInsert : null;
    let target: AppId | null = null;
    if (prev && fields[prev.app].includes(prev.text)) {
      const i = fields[prev.app].lastIndexOf(prev.text);
      const f = fields[prev.app];
      setFields((all) => ({ ...all, [prev.app]: f.slice(0, i) + text + f.slice(i + prev.text.length) }));
      target = prev.app;
    } else {
      target = insertAtCursor(text);
    }
    if (!target) return notify.error("Click a text field first", "pasting-fails", { description: "Re-insert needs a field with the cursor." });
    setLastInsert({ app: target, text, entryId: latest.entryId });
    updateHistory(latest.entryId, { final: text, words: countWords(text), status: "inserted" });
    setLatest({ ...latest, final: text, status: "inserted", app: target, appLabel: targetLabel(target) });
    notify.success("Re-inserted", { description: `Into ${targetLabel(target)}.` });
  };

  /** CAP-14: an accepted audio file maps to one canned transcript. */
  const onFile = async (file: File) => {
    const ext = file.name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? "";
    if (!FILE_TYPES.includes(ext)) {
      return notify.error("This file type isn't supported", "audio-files", { description: `${file.name} is not an MP3, M4A or WAV file.` });
    }
    setBusyFile(true);
    const seconds = await new Promise<number>((resolve) => {
      const url = URL.createObjectURL(file);
      const audio = new Audio();
      audio.preload = "metadata";
      audio.onloadedmetadata = () => resolve(audio.duration);
      audio.onerror = () => resolve(NaN); // unreadable header: let it through, the canned transcript is used anyway
      audio.src = url;
    });
    if (Number.isFinite(seconds) && seconds > FILE_MAX_SECONDS) {
      setBusyFile(false);
      return notify.error("This file is too long", "audio-files", {
        description: `It runs ${Math.round(seconds / 60)} minutes. The limit is 30 minutes.`,
      });
    }
    show("processing", "Transcribing the file");
    timers.current.process = setTimeout(() => {
      setBusyFile(false);
      finish({ ...FILE_CLIP, label: file.name }, "file");
    }, PROCESS_MS);
  };

  const clip = findClip(clipId) ?? CLIPS[0];
  const recording = phase === "recording";

  return (
    <div className="max-w-6xl">
      <h1 className="font-serif text-4xl text-ink">Dictate</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
        Pick a clip, click where the text should go, then hold to record. In this prototype a sample clip plays
        instead of your microphone, so you see the same result every time.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <TargetPanel
          app={app}
          onApp={setApp}
          fields={fields}
          cursor={cursor}
          onCursor={setCursor}
          onCopyPage={() => void copyText(fields.page)}
          onClearPage={() => setFields((f) => ({ ...f, page: "" }))}
        />

        <section aria-labelledby="record-title" className="space-y-5">
          <h2 id="record-title" className="wf-eyebrow text-muted-foreground">
            Record
          </h2>
          <div>
            <label htmlFor={ids.clip} className="mb-1.5 block text-sm font-medium text-ink">
              Sample clip
            </label>
            <select
              id={ids.clip}
              value={clipId}
              onChange={(e) => setClipId(e.target.value)}
              className="h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 text-ink"
            >
              {CLIPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} ({Math.round(c.durationMs / 1000)} s)
                </option>
              ))}
            </select>
            <p className="mt-2 font-mono text-[13px] leading-relaxed text-muted-foreground">
              {clip.raw ? `"${clip.raw}"` : "No speech in this clip."}
            </p>
          </div>

          <fieldset>
            <legend id={ids.level} className="mb-1.5 text-sm font-medium text-ink">
              Clean-up
            </legend>
            <div role="radiogroup" aria-labelledby={ids.level} className="inline-flex rounded-full bg-[#dde8f3] p-1">
              {LEVELS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={level === l.id}
                  onClick={() => setCleanupLevel(l.id)}
                  className={cn(
                    "min-h-11 rounded-full px-4 text-sm font-medium transition-colors duration-150",
                    level === l.id ? "bg-ink text-sky" : "text-muted-foreground hover:text-ink"
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {level === "off" ? "Your words exactly as heard." : level === "light" ? "Removes ums and fixes punctuation." : "Also tidies sentences, keeping your words."}
            </p>
          </fieldset>

          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface px-4 py-6 ring-1 ring-line">
            <button
              type="button"
              aria-pressed={recording}
              aria-describedby={`${ids.clip}-hint`}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                startRecording();
              }}
              onPointerUp={stopRecording}
              onPointerCancel={stopRecording}
              onKeyDown={(e) => {
                if ((e.key === " " || e.key === "Enter") && !e.altKey) {
                  e.preventDefault();
                  if (!e.repeat) startRecording();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === " " || e.key === "Enter") stopRecording();
              }}
              onContextMenu={(e) => e.preventDefault()}
              className={cn(
                "grid size-32 touch-none place-items-center rounded-full text-base font-semibold select-none",
                "transition-[transform,background-color] duration-150 ease-[cubic-bezier(.22,1,.36,1)]",
                recording ? "scale-95 bg-ink text-sky" : "bg-amber text-[#fff8ef] shadow-[0_16px_32px_-12px_#a3581b99]"
              )}
            >
              {recording ? "Recording" : "Hold to record"}
            </button>
            <p id={`${ids.clip}-hint`} className="text-center text-sm leading-relaxed text-muted-foreground">
              Hold the button, or hold <kbd className="font-mono text-ink">{hotkeys.record}</kbd> anywhere on this page.
              Press <kbd className="font-mono text-ink">Esc</kbd> to cancel.
              <br />
              <kbd className="font-mono text-ink">{hotkeys.pasteLast}</kbd> pastes your last dictation.
            </p>
          </div>

          <Card className="gap-2 px-5 py-5">
            <h3 className="text-sm font-semibold text-ink">Transcribe a file</h3>
            <p className="text-sm text-muted-foreground">MP3, M4A or WAV, up to 30 minutes.</p>
            <label
              htmlFor={ids.file}
              className={cn(
                "mt-1 inline-flex min-h-11 w-fit cursor-pointer items-center rounded-full border border-[var(--line-strong)] px-5 text-sm font-medium text-ink hover:bg-sky",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber",
                busyFile && "pointer-events-none opacity-60"
              )}
            >
              {busyFile ? "Transcribing" : "Choose a file"}
              <input
                id={ids.file}
                type="file"
                accept=".mp3,.m4a,.wav,audio/mpeg,audio/mp4,audio/wav"
                className="sr-only"
                disabled={busyFile}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void onFile(f);
                }}
              />
            </label>
          </Card>
        </section>
      </div>

      <div className="mt-8 max-w-4xl">
        {latest ? (
          <ResultCard key={latest.entryId} latest={latest} onCopy={(t) => void copyText(t)} onReinsert={reinsert} />
        ) : (
          <p className="text-sm text-muted-foreground">Your result shows here after your first dictation.</p>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      <OverlayPill
        phase={phase}
        elapsedMs={elapsed}
        doneText={doneText}
        hotkey={hotkeys.record}
        pos={account?.overlay ?? null}
        onMove={(p) => setOverlay(p)}
      />
    </div>
  );
}
