"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ConsentDialog } from "@/components/dictate/consent-dialog";
import { OverlayPill, type PillPhase } from "@/components/dictate/overlay-pill";
import { PromptCard, type PromptResult } from "@/components/dictate/prompt-card";
import { ResultCard, type Latest } from "@/components/dictate/result-card";
import { TargetPanel, targetLabel, TARGETS, type AppId } from "@/components/dictate/target-panel";
import { Card } from "@/components/ui/card";
import { countWords, processClip, type Level } from "@/lib/dictation";
import { matchesHotkey, releasesHotkey } from "@/lib/hotkeys";
import { CLIPS, FILE_CLIP, FILE_MAX_SECONDS, FILE_TYPES, findClip, findPromptClip, PROMPT_CLIPS, type Clip, type PromptClip } from "@/lib/mock/clips";
import { PROMPT_TARGETS } from "@/lib/mock/targets";
import { KNOWN_IDENTIFIERS, OPEN_FILE, SELECTION, WORKSPACE_FILES } from "@/lib/mock/workspace";
import { notify } from "@/lib/notify";
import { isOnlineNow } from "@/lib/online";
import { buildPrompt } from "@/lib/prompt";
import { isSilent } from "@/lib/silence";
import { LISTEN_APPS, MICS } from "@/lib/mock/settings";
import { playTone } from "@/lib/sound";
import { SoftLanding, useWeekly } from "@/components/usage/usage";
import { useAccount, useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// Dictate (build step 2): CAP-01 hold to record, CAP-03 overlay, CAP-04 cancel, CAP-09 silence filter,
// CAP-12 dictate in the page, CAP-14 transcribe a file, INS-01 insert once, INS-03 paste last,
// INS-04 keep it when there is nowhere to paste, OUT-01/OUT-04 clean-up levels, OUT-02 meaning guard,
// OUT-03 what AI changed. Step 4 adds Prompt Mode: CMD-01, CMD-02, CMD-03, OUT-07, PRV-06.

type Mode = "dictation" | "prompt";
const EDITOR_CONTEXT = { file: SELECTION.file, startLine: SELECTION.startLine, endLine: SELECTION.endLine, nearby: SELECTION.nearby };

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
  const setPromptConsent = useAppStore((s) => s.setPromptConsent);
  const consent = account?.settings.promptConsent ?? "unset";
  const settings = account!.settings;
  const dictionary = account!.dictionary;
  const micName = MICS.find((m) => m.id === settings.mic.selected)?.name ?? "Built-in microphone";
  const level = account?.settings.cleanupLevel ?? "standard";
  const hotkeys = account!.settings.hotkeys;

  const [clipId, setClipId] = useState(CLIPS[0].id);
  // ONB-02: the role answer picks the starting target
  const [app, setApp] = useState<AppId>(settings.defaultApp);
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
  const [promptClipId, setPromptClipId] = useState(PROMPT_CLIPS[0].id);
  const [promptResult, setPromptResult] = useState<PromptResult | null>(null);
  const [consentOpen, setConsentOpen] = useState(false);
  const [promptHint, setPromptHint] = useState(false);
  const mode = useRef<Mode>("dictation");
  // the context is read while the Prompt hotkey is held (CMD-02): captured at the press, with the file choices
  const promptMeta = useRef<{ withContext: boolean; choices: Record<string, string> }>({ withContext: false, choices: {} });

  // refs so the key handlers and timers always see the current values
  // PRV-04: in an app on the never-listen list nothing is recorded, read or inserted
  const blocked = settings.neverListen.includes(app);
  // LIM-04: at the Free limit the next dictation doesn't record; the one that crossed it already finished
  const { atLimit } = useWeekly();
  const [landing, setLanding] = useState(false);
  const live = useRef({ phase, clipId, promptClipId, app, fields, cursor, level, latest, lastInsert, consent, dictionary, settings, blocked, atLimit });
  live.current = { phase, clipId, promptClipId, app, fields, cursor, level, latest, lastInsert, consent, dictionary, settings, blocked, atLimit };
  const timers = useRef<{ tick?: ReturnType<typeof setInterval>; process?: ReturnType<typeof setTimeout>; rest?: ReturnType<typeof setTimeout> }>({});
  const pressedAt = useRef(0);
  const holding = useRef(false);
  const ids = { clip: useId(), level: useId(), file: useId(), promptClip: useId() };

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
      const { app, cursor, blocked } = live.current;
      if (blocked || !cursor[app]) return null;
      insertText(app, text);
      return app;
    },
    [insertText]
  );

  /** Finish a dictation: clean-up, guard, silence filter, insert or keep, history. */
  const finish = useCallback(
    (clip: Clip, mode: "dictation" | "file") => {
      const { level, app, dictionary } = live.current;
      const r = processClip(clip, level, dictionary);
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
        dict: r.dict,
      });
      const appLabel = mode === "file" ? "File upload" : targetLabel(app);
      setPromptResult(null);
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
        dict: r.dict,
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

  /** CMD-01: a ramble becomes a structured prompt, tagged and code-aware, kept for preview before insert. */
  const finishPrompt = useCallback(
    (clip: PromptClip) => {
      const { level, app } = live.current;
      const { withContext, choices } = promptMeta.current;
      const built = buildPrompt(clip, {
        files: WORKSPACE_FILES,
        openFile: OPEN_FILE,
        known: KNOWN_IDENTIFIERS,
        context: withContext ? EDITOR_CONTEXT : null,
        choices,
      });
      if (isSilent(clip.raw, built.text)) {
        show("silent", "Didn't hear anything. Nothing was inserted.", 2600);
        return;
      }
      const offline = !isOnlineNow();
      const status = offline ? "offline" : "not inserted";
      const entryId = addHistory({
        app,
        mode: "prompt",
        level,
        clipId: clip.id,
        raw: clip.raw,
        cleaned: built.canned,
        final: built.text,
        words: countWords(built.text),
        status,
        guardKept: false,
      });
      setLatest(null);
      setPromptResult({ entryId, clip, built, status, appLabel: targetLabel(app), edited: null });
      setDoneText(offline ? "Saved offline" : "Prompt ready");
      show("done", offline ? "Offline. Your prompt is saved and retries when you're back." : "Your prompt is ready. Review it, then insert.", 2600);
    },
    [addHistory, show]
  );

  const startRecording = useCallback((m: Mode = "dictation") => {
    if (holding.current || live.current.phase === "recording" || live.current.phase === "processing") return;
    if (live.current.blocked) {
      setAnnounce(`WhisperFlow doesn't listen in ${targetLabel(live.current.app)}.`);
      return;
    }
    if (live.current.atLimit) {
      setLanding(true);
      return;
    }
    if (m === "prompt") {
      if (!PROMPT_TARGETS.includes(live.current.app)) {
        setPromptHint(true);
        setAnnounce("Prompt Mode works in Code editor and AI chat. Switch the target to use it.");
        return;
      }
      // PRV-06: ask once before Prompt Mode first reads the editor
      if (live.current.consent === "unset") {
        setConsentOpen(true);
        return;
      }
      promptMeta.current = { withContext: live.current.consent === "allowed", choices: {} };
    }
    setPromptHint(false);
    mode.current = m;
    holding.current = true;
    pressedAt.current = performance.now();
    setElapsed(0);
    if (live.current.settings.behaviour.sounds) playTone("start");
    show("recording", m === "prompt" ? "Recording a prompt" : "Recording");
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
    if (live.current.settings.behaviour.sounds) playTone("stop");
    show("processing", "Processing");
    if (mode.current === "prompt") {
      const pclip = findPromptClip(live.current.promptClipId) ?? PROMPT_CLIPS[0];
      timers.current.process = setTimeout(() => finishPrompt(pclip), PROCESS_MS);
      return;
    }
    const clip = findClip(live.current.clipId) ?? CLIPS[0];
    timers.current.process = setTimeout(() => finish(clip, "dictation"), PROCESS_MS);
  }, [finish, finishPrompt, show]);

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
    if (live.current.blocked) return notify.info(`WhisperFlow doesn't listen in ${targetLabel(live.current.app)}`, { description: "Nothing was pasted. Change it in Settings, Privacy." });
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
      if (matchesHotkey(e, hotkeys.prompt)) {
        e.preventDefault();
        if (!e.repeat) startRecording("prompt");
        return;
      }
      if (matchesHotkey(e, hotkeys.record)) {
        e.preventDefault();
        if (!e.repeat) startRecording();
      }
    };
    const up = (e: KeyboardEvent) => {
      if (holding.current && releasesHotkey(e, mode.current === "prompt" ? hotkeys.prompt : hotkeys.record)) stopRecording();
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
    if (live.current.atLimit) return setLanding(true);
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

  /** CMD-01 Insert: the whole prompt, once, at the cursor of the editor's agent chat or the AI chat. */
  const insertPrompt = (text: string) => {
    if (!promptResult) return;
    if (blocked) return notify.info(`WhisperFlow doesn't listen in ${targetLabel(app)}`, { description: "Nothing was inserted." });
    if (!PROMPT_TARGETS.includes(app)) {
      return notify.error("Switch to Code editor or AI chat", "pasting-fails", { description: "A prompt goes into an AI tool's text field." });
    }
    const target = insertAtCursor(text);
    if (!target) return notify.error("Click a text field first", "pasting-fails", { description: `Click the ${TARGETS.find((t) => t.id === app)?.field}, then insert.` });
    updateHistory(promptResult.entryId, { status: "inserted", final: text, words: countWords(text), app: target });
    setPromptResult({ ...promptResult, status: "inserted", appLabel: targetLabel(target), edited: text === promptResult.built.text ? null : text });
    setLastInsert({ app: target, text, entryId: promptResult.entryId });
    setAnnounce(`Prompt inserted in ${targetLabel(target)}.`);
    notify.success("Prompt inserted", { description: `Into the ${TARGETS.find((t) => t.id === target)?.field} in ${targetLabel(target)}.` });
  };

  /** CMD-03: use the other file for a phrase that matched two. */
  const chooseFile = (phrase: string, file: string) => {
    if (!promptResult) return;
    promptMeta.current.choices = { ...promptMeta.current.choices, [phrase.toLowerCase()]: file };
    const built = buildPrompt(promptResult.clip, {
      files: WORKSPACE_FILES,
      openFile: OPEN_FILE,
      known: KNOWN_IDENTIFIERS,
      context: promptResult.built.context,
      choices: promptMeta.current.choices,
    });
    updateHistory(promptResult.entryId, { final: built.text, words: countWords(built.text) });
    setPromptResult({ ...promptResult, built, edited: null });
    setAnnounce(`Now using ${file}.`);
  };

  /** Press and hold handlers for a record button (mouse, touch, Space or Enter). */
  const holdProps = (m: Mode) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      startRecording(m);
    },
    onPointerUp: stopRecording,
    onPointerCancel: stopRecording,
    onKeyDown: (e: React.KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !e.altKey) {
        e.preventDefault();
        if (!e.repeat) startRecording(m);
      }
    },
    onKeyUp: (e: React.KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") stopRecording();
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const clip = findClip(clipId) ?? CLIPS[0];
  const promptClip = findPromptClip(promptClipId) ?? PROMPT_CLIPS[0];
  const recording = phase === "recording" && mode.current === "dictation";
  const recordingPrompt = phase === "recording" && mode.current === "prompt";
  const promptHere = PROMPT_TARGETS.includes(app);
  const STATUS: Record<PillPhase, string> = {
    idle: "Ready",
    recording: mode.current === "prompt" ? "Recording a prompt" : "Recording",
    processing: "Processing",
    done: doneText,
    cancelled: "Cancelled",
    silent: "Didn't hear anything",
    short: "Hold a little longer",
  };
  const blockedLabel = LISTEN_APPS.find((a) => a.id === app)?.label ?? targetLabel(app);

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

          {landing && atLimit && <SoftLanding />}
          {blocked && (
            <p role="status" className="rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm font-medium text-ink ring-1 ring-amber/40">
              WhisperFlow doesn&apos;t listen in {blockedLabel}. Nothing is recorded, read or inserted here. Change it in Settings, Privacy.
            </p>
          )}
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-surface px-4 py-6 ring-1 ring-line">
            <button
              type="button"
              aria-pressed={recording}
              aria-describedby={`${ids.clip}-hint`}
              disabled={blocked}
              {...holdProps("dictation")}
              className={cn(
                "grid size-32 touch-none place-items-center rounded-full text-base font-semibold select-none",
                "transition-[transform,background-color] duration-150 ease-[cubic-bezier(.22,1,.36,1)]",
                recording ? "scale-95 bg-ink text-sky" : "bg-amber text-[#fff8ef] shadow-[0_16px_32px_-12px_#a3581b99]",
                blocked && "cursor-not-allowed opacity-50 shadow-none"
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
            <p className="text-xs text-muted-foreground">Mic: {micName}</p>
            {/* SET-03: with the overlay off, the status shows here */}
            {!settings.behaviour.overlay && (
              <p role="status" className="rounded-full bg-sky px-3 py-1 text-sm font-medium text-ink">
                {STATUS[phase]}
                {phase === "recording" && ` · ${Math.floor(elapsed / 1000)} s`}
              </p>
            )}
          </div>

          {/* CMD-01 Prompt Mode */}
          <section aria-labelledby="prompt-mode-title" className="space-y-3 rounded-2xl bg-surface px-5 py-5 ring-1 ring-line">
            <h3 id="prompt-mode-title" className="text-sm font-semibold text-ink">
              Prompt Mode
            </h3>
            {settings.promptTip && (
              <p className="rounded-xl bg-[#f6e3c6] px-3 py-2 text-sm text-ink">
                You write code prompts, so start here: hold <kbd className="font-mono">{hotkeys.prompt}</kbd> in Code editor and say what you
                want built.
              </p>
            )}
            <p className="text-sm leading-relaxed text-muted-foreground">
              In Code editor or AI chat, hold <kbd className="font-mono text-ink">{hotkeys.prompt}</kbd> and ramble. You get a clear
              prompt with goal, context, constraints and steps.
            </p>
            <div>
              <label htmlFor={ids.promptClip} className="mb-1.5 block text-sm font-medium text-ink">
                Prompt clip
              </label>
              <select
                id={ids.promptClip}
                value={promptClipId}
                onChange={(e) => setPromptClipId(e.target.value)}
                className="h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 text-ink"
              >
                {PROMPT_CLIPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label} ({Math.round(c.durationMs / 1000)} s)
                  </option>
                ))}
              </select>
              <p className="mt-2 font-mono text-[13px] leading-relaxed text-muted-foreground">&ldquo;{promptClip.raw}&rdquo;</p>
            </div>
            <button
              type="button"
              aria-pressed={recordingPrompt}
              disabled={blocked}
              {...holdProps("prompt")}
              className={cn(
                "flex min-h-12 w-full touch-none items-center justify-center rounded-full text-sm font-semibold select-none",
                "transition-[transform,background-color] duration-150 ease-[cubic-bezier(.22,1,.36,1)]",
                recordingPrompt ? "scale-[.97] bg-ink text-sky" : promptHere ? "bg-ink text-sky" : "border border-[var(--line-strong)] text-ink"
              )}
            >
              {recordingPrompt ? "Recording a prompt" : "Hold for Prompt Mode"}
            </button>
            {promptHint && !promptHere && (
              <p role="status" className="rounded-xl bg-[#f6e3c6] px-3 py-2 text-sm text-ink">
                Prompt Mode works in Code editor and AI chat.{" "}
                <button type="button" onClick={() => setApp("code")} className="m-link min-h-11 font-medium text-ink">
                  Switch to Code editor
                </button>
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Editor context:{" "}
              {consent === "allowed" ? "allowed, read only while you hold the hotkey" : consent === "denied" ? "not shared" : "asks the first time"}
            </p>
          </section>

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
        {promptResult ? (
          <PromptCard key={promptResult.entryId} result={promptResult} onInsert={insertPrompt} onChoose={chooseFile} onCopy={(t) => void copyText(t)} />
        ) : latest ? (
          <ResultCard key={latest.entryId} latest={latest} onCopy={(t) => void copyText(t)} onReinsert={reinsert} />
        ) : (
          <p className="text-sm text-muted-foreground">Your result shows here after your first dictation.</p>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
      <ConsentDialog
        open={consentOpen}
        onChoice={(allow) => {
          setConsentOpen(false);
          setPromptConsent(allow ? "allowed" : "denied");
          setAnnounce(`Saved. Hold ${hotkeys.prompt} or the Prompt Mode button again to record.`);
          notify.info(allow ? "Editor context allowed" : "No editor context", {
            description: `Hold ${hotkeys.prompt} or the Prompt Mode button again to record.`,
          });
        }}
      />
      {settings.behaviour.overlay && (
      <OverlayPill
        mic={micName}
        phase={phase}
        elapsedMs={elapsed}
        doneText={doneText}
        hotkey={hotkeys.record}
        prompt={mode.current === "prompt"}
        pos={account?.overlay ?? null}
        onMove={(p) => setOverlay(p)}
      />
      )}
    </div>
  );
}
