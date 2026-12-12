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
import { COMMAND_CLIPS, CLIPS, FILE_CLIP, FILE_MAX_SECONDS, FILE_TYPES, findClip, findPromptClip, PROMPT_CLIPS, type Clip, type PromptClip } from "@/lib/mock/clips";
import { PROMPT_TARGETS } from "@/lib/mock/targets";
import { KNOWN_IDENTIFIERS, OPEN_FILE, SELECTION, WORKSPACE_FILES } from "@/lib/mock/workspace";
import { notify, toastOn } from "@/lib/notify";
import { isOnlineNow, speechOutageNow } from "@/lib/online";
import { buildPrompt } from "@/lib/prompt";
import { isSilent } from "@/lib/silence";
import { LISTEN_APPS, MICS } from "@/lib/mock/settings";
import { playTone } from "@/lib/sound";
import { SoftLanding, useWeekly } from "@/components/usage/usage";
import { useAccount, useAppStore } from "@/lib/store";
import { effectiveRule, ruleLine } from "@/lib/rules";
import { activeTeamExtras } from "@/lib/team";
import { effectiveSettings } from "@/lib/policy";
import { now } from "@/lib/clock";
import { Switch } from "@/components/settings/parts";
import Link from "next/link";
import { prepare, SendFlow, type Pending } from "@/components/integrations/send-flow";
import { SendToMenu } from "@/components/integrations/send-to-menu";
import { parseCommand, type Command } from "@/lib/integrations";
import { detectLanguage } from "@/lib/language";
import { announce } from "@/lib/announce";
import { voiceStop } from "@/lib/voice-commands";
import { appReducesMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

// Dictate (build step 2): CAP-01 hold to record, CAP-03 overlay, CAP-04 cancel, CAP-09 silence filter,
// CAP-12 dictate in the page, CAP-14 transcribe a file, INS-01 insert once, INS-03 paste last,
// INS-04 keep it when there is nowhere to paste, OUT-01/OUT-04 clean-up levels, OUT-02 meaning guard,
// OUT-03 what AI changed. Step 4 adds Prompt Mode: CMD-01, CMD-02, CMD-03, OUT-07, PRV-06.

type Mode = "dictation" | "prompt";
const EDITOR_CONTEXT = { file: SELECTION.file, startLine: SELECTION.startLine, endLine: SELECTION.endLine, nearby: SELECTION.nearby };

const MIN_HOLD_MS = 300;
// CAP-02: two taps of the hotkey within this many ms start hands-free; it stops after this much silence
const DOUBLE_TAP_MS = 400;
const SILENCE_STOP_MS = 30_000;
const DEMO_SILENCE_MS = 5_000;
// CAP-08: the MVP caps a dictation at 5 minutes and warns at 4:30; the demo switch runs time 20 times faster
const WARN_MS = 270_000;
const LIMIT_MS = 300_000;
const SPEED_UP = 20;
// INS-06: Shift on release sends in apps with a send action
const SEND_APPS: AppId[] = ["chat", "ai", "terminal"];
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

// ACC-02: every state goes through the shared announcer (polite; errors assertive), once per change
const setAnnounce = (said: string, assertive = false) => announce(said, assertive);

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
  // ADM-03: team policies (blocked apps) apply on top of personal settings
  const settings = effectiveSettings(account!).settings;
  const dictionary = account!.dictionary;
  const micName = MICS.find((m) => m.id === settings.mic.selected)?.name ?? "Built-in microphone";
  const defaultLevel = account?.settings.cleanupLevel ?? "standard";
  const snippets = account!.snippets;
  // TEM-04: the team's shared terms and snippets, after the person's own
  const teamShared = activeTeamExtras(account!.team, { terms: account!.dictionary, snippets: account!.snippets }, now());
  const hotkeys = account!.settings.hotkeys;

  const [clipId, setClipId] = useState(CLIPS[0].id);
  // ONB-02: the role answer picks the starting target
  const [app, setApp] = useState<AppId>(settings.defaultApp);
  // SET-04: the app's rule wins; the onboarding defaults stay the fallback
  const rule = effectiveRule(settings.rules, app, defaultLevel);
  const level = rule.level;
  const ruleText = ruleLine(settings.rules, app, targetLabel(app), defaultLevel);
  // the fields and cursor live in the store, so History can insert into the field that last had the cursor
  const { fields, cursor } = account!.dictate;
  const setFields = (fn: (f: Record<AppId, string>) => Record<AppId, string>) => setDictate((d) => ({ fields: fn(d.fields) }));
  const setCursor = (id: AppId, on: boolean) => {
    // the body field and the password field can't both have the cursor
    if (id === "email") setPasswordActive(false);
    setDictate((d) => ({ cursor: { ...d.cursor, [id]: on }, lastCursor: on ? id : d.lastCursor === id ? null : d.lastCursor }));
  };
  const [phase, setPhase] = useState<PillPhase>("idle");
  const [doneText, setDoneText] = useState("Done");
  const [elapsed, setElapsed] = useState(0);
  // ACC-03: this dictation came from hands-free, so a closing "stop" ends it
  const hfDictation = useRef(false);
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
  const neverListen = settings.neverListen.includes(app);
  const blocked = neverListen || rule.off;
  const blockMsg = neverListen
    ? `WhisperFlow doesn't listen in ${LISTEN_APPS.find((a) => a.id === app)?.label ?? targetLabel(app)}.`
    : `Dictation is off in ${targetLabel(app)}.`;
  // LIM-04: at the Free limit the next dictation doesn't record; the one that crossed it already finished
  const { atLimit } = useWeekly();
  const [landing, setLanding] = useState(false);
  // CAP-02 hands-free
  const [handsFreeOn, setHandsFreeOn] = useState(false);
  const [demoStop, setDemoStop] = useState(false);
  // step 12: typing fallback, password field, auto-send, long dictations
  const [blocksPaste, setBlocksPaste] = useState(false);
  const [passwordActive, setPasswordActive] = useState(false);
  const [sent, setSent] = useState<Partial<Record<AppId, string[]>>>({});
  const [speedUp, setSpeedUp] = useState(false);
  const [pillWarn, setPillWarn] = useState(false);
  // step 14: voice commands for the integrations (INT-02, INT-03)
  const [cmdClipId, setCmdClipId] = useState(COMMAND_CLIPS[0].id);
  const [cmdPhase, setCmdPhase] = useState<"idle" | "recording" | "processing">("idle");
  const [pending, setPending] = useState<Pending | null>(null);
  // CAP-10: the last clip was in another language and translation is off
  const [langBlock, setLangBlock] = useState<string | null>(null);
  const cmd = useRef<{ holding: boolean; at: number; selection: string }>({ holding: false, at: 0, selection: "" });
  const typedRef = useRef(false);
  const sendRef = useRef(false);
  const limitRef = useRef(false);
  const warnedRef = useRef(false);
  const handsFree = useRef(false);
  const lastTap = useRef(0);
  const ignoreUp = useRef(false);
  const shortTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const live = useRef({ phase, clipId, promptClipId, app, fields, cursor, level, latest, lastInsert, consent, dictionary, settings, blocked, atLimit, snippets, rule, blockMsg, demoStop, teamShared, blocksPaste, passwordActive, speedUp, cmdClipId });
  live.current = { phase, clipId, promptClipId, app, fields, cursor, level, latest, lastInsert, consent, dictionary, settings, blocked, atLimit, snippets, rule, blockMsg, demoStop, teamShared, blocksPaste, passwordActive, speedUp, cmdClipId };
  const timers = useRef<{
    tick?: ReturnType<typeof setInterval>;
    process?: ReturnType<typeof setTimeout>;
    rest?: ReturnType<typeof setTimeout>;
    type?: ReturnType<typeof setInterval>;
  }>({});
  const pressedAt = useRef(0);
  const holding = useRef(false);
  const ids = { clip: useId(), level: useId(), file: useId(), promptClip: useId() };

  const show = useCallback((p: PillPhase, said: string, restAfter?: number, assertive = false) => {
    setPhase(p);
    announce(said, assertive);
    clearTimeout(timers.current.rest);
    if (restAfter) timers.current.rest = setTimeout(() => setPhase("idle"), restAfter);
  }, []);

  const stopTimers = () => {
    clearInterval(timers.current.tick);
    clearTimeout(timers.current.process);
  };

  /** INS-02: type text in quickly, as keystrokes, as one message (no Enter between lines). */
  const typeInto = useCallback(
    (target: AppId, text: string, done?: () => void) => {
      const base = useAppStore.getState().accounts[useAppStore.getState().session ?? ""]?.dictate.fields[target] ?? "";
      const full = base ? `${base}${target === "email" || target === "page" ? "\n\n" : " "}${text}` : text;
      const put = (v: string) => setDictate((d) => ({ fields: { ...d.fields, [target]: v } }));
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || appReducesMotion()) {
        put(full);
        return done?.();
      }
      const step = Math.max(3, Math.ceil(text.length / 40));
      let n = base.length;
      clearInterval(timers.current.type);
      timers.current.type = setInterval(() => {
        n = Math.min(full.length, n + step);
        put(full.slice(0, n));
        if (n >= full.length) {
          clearInterval(timers.current.type);
          done?.();
        }
      }, 16);
    },
    [setDictate]
  );

  /** INS-06: press Enter after the insert. Chat and AI chat get a sent message; Terminal runs it. */
  const sendField = useCallback(
    (target: AppId) => {
      const text = useAppStore.getState().accounts[useAppStore.getState().session ?? ""]?.dictate.fields[target] ?? "";
      if (!text.trim()) return;
      setSent((s) => ({ ...s, [target]: [...(s[target] ?? []), text] }));
      setDictate((d) => ({ fields: { ...d.fields, [target]: "" } }));
    },
    [setDictate]
  );

  /** Put text at the simulated cursor of the active app (INS-01: once, final text only). */
  const insertAtCursor = useCallback(
    (text: string, then?: () => void): AppId | null => {
      const { app, cursor, blocked, passwordActive } = live.current;
      if (blocked || !cursor[app]) return null;
      // INS-05: never into a password field
      if (app === "email" && passwordActive) return null;
      // INS-02: a terminal, or an app that blocks paste, gets keystrokes
      if (app === "terminal" || (app === "chat" && live.current.blocksPaste)) {
        typedRef.current = true;
        typeInto(app, text, then);
        return app;
      }
      typedRef.current = false;
      insertText(app, text);
      then?.();
      return app;
    },
    [insertText, typeInto]
  );

  /** Finish a dictation: clean-up, guard, silence filter, insert or keep, history. */
  const finish = useCallback(
    (clip: Clip, mode: "dictation" | "file") => {
      const { level, app, dictionary, snippets, teamShared, rule, settings: st } = live.current;
      // CAP-10: speech in another language isn't inserted unless translation is on; nothing is saved
      const lang = detectLanguage(clip.raw);
      if (lang.other && !st.translate) {
        setLangBlock(lang.label);
        setDoneText("Not inserted");
        show("done", `Failed: this sounded like ${lang.label}. WhisperFlow writes English for now. Turn on translation in Settings.`, 2600, true);
        return;
      }
      setLangBlock(null);
      const fromHandsFree = hfDictation.current;
      hfDictation.current = false;
      const r = processClip(clip, level, dictionary, snippets, teamShared, rule.tone, { translate: st.translate, uk: st.spelling === "uk", handsFree: fromHandsFree });
      // INS-06: Shift was held on release; CAP-08: the 5 minute limit stopped it
      const wantSend = sendRef.current && mode === "dictation" && SEND_APPS.includes(app);
      sendRef.current = false;
      const atLimit = limitRef.current;
      limitRef.current = false;
      if (r.silent) {
        show("silent", "Didn't hear anything. Nothing was inserted.", 2600);
        return;
      }
      // PLT-04: offline, the dictation is kept and retried later; it never lands in the app
      const offline = mode === "dictation" && !isOnlineNow();
      // SUP-04: online but the speech provider is down: keep it on this device and retry later
      const outage = mode === "dictation" && !offline && speechOutageNow();
      const passwordBlock = mode === "dictation" && !offline && !outage && app === "email" && live.current.passwordActive;
      const target = mode === "dictation" && !offline && !outage ? insertAtCursor(r.final, wantSend ? () => sendField(app) : undefined) : null;
      const typed = !!target && typedRef.current;
      const status = offline ? "offline" : outage ? "will retry" : target ? "inserted" : "not inserted";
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
        snippets: r.snippets,
        corrections: r.corrections,
        translatedFrom: r.translated ? lang.label : undefined,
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
        snippets: r.snippets,
        corrections: r.corrections,
        tone: r.tone,
        typed,
        sent: !!target && wantSend,
        translatedFrom: r.translated ? lang.label : null,
        crossMissing: r.crossMissing,
        uk: r.uk,
        at: now().toISOString(),
        scratched: r.scratched,
        status,
      });
      const limitNote = atLimit ? "Stopped at the 5 minute limit. Nothing was cut. " : "";
      if (passwordBlock) {
        setDoneText("Not inserted");
        show("done", "Failed: WhisperFlow never types into password fields. Saved to History.", 2600, true);
        notify.error("WhisperFlow never types into password fields", "password-fields", { description: "Your text is saved in History, not inserted." });
      } else if (outage) {
        setDoneText("Will retry");
        show("done", "Our speech provider is down. Saved on this device, will retry.", 2600);
        if (toastOn("retry")) notify.info("Saved, will retry", { description: "Our speech provider is down. Your dictation goes to History when it's back." });
      } else if (offline) {
        setDoneText("Saved offline");
        show("done", "Offline, will retry. Your dictation is saved.", 2600);
        if (toastOn("retry")) notify.info("Offline, will retry", { description: "Your dictation is saved. It goes to History once you're back online." });
      } else if (target) {
        setLastInsert({ app: target, text: r.final, entryId });
        const how = typed ? "Typed as keystrokes" : "Inserted";
        setDoneText(r.voiceStopped ? "Stopped by voice" : wantSend ? "Sent" : how);
        show(
          "done",
          `${r.voiceStopped ? "Stopped by voice. " : ""}${limitNote}${how} into ${appLabel}.${wantSend ? (target === "terminal" ? " Sent: the agent is running it." : " Sent.") : ""}`,
          2600
        );
        // NOT-04: the inserted and sent toasts can be turned off; the 5 minute notice always shows
        if (atLimit || toastOn(wantSend ? "sent" : "inserted"))
          notify.success(atLimit ? "Stopped at the 5 minute limit. Nothing was cut." : wantSend ? `${how} and sent` : how, {
            description: `Into the ${TARGETS.find((t) => t.id === target)?.field} in ${appLabel}.${typed ? " This app takes keystrokes, so the text was typed as one message." : ""}`,
          });
      } else {
        setDoneText(r.voiceStopped ? "Stopped by voice" : "Saved to History");
        show("done", `${r.voiceStopped ? "Stopped by voice. " : ""}No text field in focus. Saved to History.`, 2600);
        if (toastOn("saved"))
          notify.info("Saved to History", {
            description: mode === "file" ? "Your transcript is ready to copy." : "No text field had the cursor, so nothing was inserted.",
            action: { label: "Copy", onClick: () => void copyText(r.final) },
          });
      }
    },
    [addHistory, show, insertAtCursor, sendField]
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
      setAnnounce(live.current.blockMsg);
      return;
    }
    if (live.current.atLimit) {
      setLanding(true);
      return;
    }
    // SET-04: a Prompt rule makes the main record button and hotkey record a prompt
    if (m === "dictation" && live.current.rule.prompt) m = "prompt";
    if (m === "prompt") {
      if (!PROMPT_TARGETS.includes(live.current.app)) {
        setPromptHint(true);
        setAnnounce("Prompt Mode works in Code editor, AI chat and Terminal. Switch the target to use it.");
        return;
      }
      // PRV-06: ask once before Prompt Mode first reads the editor
      if (live.current.consent === "unset") {
        setConsentOpen(true);
        return;
      }
      // ONB-06: the open file is only read with the IDE extension and consent
      promptMeta.current = { withContext: live.current.consent === "allowed" && live.current.settings.ideExtension, choices: {} };
    }
    setPromptHint(false);
    mode.current = m;
    holding.current = true;
    pressedAt.current = performance.now();
    setElapsed(0);
    if (live.current.settings.behaviour.sounds) playTone("start");
    show("recording", m === "prompt" ? "Recording a prompt" : "Recording");
    warnedRef.current = false;
    setPillWarn(false);
    timers.current.tick = setInterval(() => {
      const t = (performance.now() - pressedAt.current) * (live.current.speedUp ? SPEED_UP : 1);
      setElapsed(t);
      limitTick(t, () => stopRecordingRef.current(false, true));
    }, 100);
  }, [show]);

  /** CAP-08: warn at 4:30, stop at 5:00 and keep everything. */
  function limitTick(t: number, stop: () => void) {
    if (t >= WARN_MS && !warnedRef.current) {
      warnedRef.current = true;
      setPillWarn(true);
      setAnnounce("30 seconds left. Recording stops at 5 minutes and keeps everything.");
      notify.info("30 seconds left", { description: "Recording stops at 5 minutes. Everything you said is kept." });
    }
    if (t >= LIMIT_MS) stop();
  }

  const stopRecording = useCallback((send = false, atLimit = false) => {
    if (!holding.current) return;
    holding.current = false;
    clearInterval(timers.current.tick);
    setPillWarn(false);
    if (live.current.phase !== "recording") return;
    sendRef.current = send;
    limitRef.current = atLimit;
    if (!atLimit && performance.now() - pressedAt.current < MIN_HOLD_MS) {
      // a tap: wait a moment in case a second tap follows (CAP-02 double tap), then say hold longer
      lastTap.current = performance.now();
      setPhase("idle");
      clearTimeout(shortTimer.current);
      shortTimer.current = setTimeout(() => show("short", "Hold a little longer.", 1800), DOUBLE_TAP_MS);
      return;
    }
    if (live.current.settings.behaviour.sounds) playTone("stop");
    show("processing", atLimit ? "Stopped at the 5 minute limit. Processing everything recorded." : "Processing");
    if (mode.current === "prompt") {
      sendRef.current = false;
      limitRef.current = false;
      const pclip = findPromptClip(live.current.promptClipId) ?? PROMPT_CLIPS[0];
      timers.current.process = setTimeout(() => finishPrompt(pclip), PROCESS_MS);
      return;
    }
    const clip = findClip(live.current.clipId) ?? CLIPS[0];
    timers.current.process = setTimeout(() => finish(clip, "dictation"), PROCESS_MS);
  }, [finish, finishPrompt, show]);
  const stopRecordingRef = useRef(stopRecording);
  stopRecordingRef.current = stopRecording;

  const cancel = useCallback(() => {
    const p = live.current.phase;
    if (p !== "recording" && p !== "processing") return false;
    holding.current = false;
    setPillWarn(false);
    clearInterval(timers.current.type);
    if (handsFree.current) {
      handsFree.current = false;
      setHandsFreeOn(false);
    }
    stopTimers();
    setBusyFile(false);
    show("cancelled", "Cancelled. Nothing was inserted.", 2000);
    return true;
  }, [show]);

  /** CAP-02: start hands-free. The clip plays, then silence is counted until the auto-stop. */
  const startHandsFree = useCallback(() => {
    if (handsFree.current || holding.current || live.current.phase === "processing") return;
    if (live.current.blocked) return setAnnounce(live.current.blockMsg);
    if (live.current.atLimit) return setLanding(true);
    clearTimeout(shortTimer.current);
    handsFree.current = true;
    setHandsFreeOn(true);
    mode.current = "dictation";
    pressedAt.current = performance.now();
    setElapsed(0);
    if (live.current.settings.behaviour.sounds) playTone("start");
    show("recording", `Hands-free on. Tap ${live.current.settings.hotkeys.record} or the Hands-free button to stop.`);
    const hfClip = findClip(live.current.clipId) ?? CLIPS[0];
    const clipMs = hfClip.durationMs;
    // ACC-03: a clip that ends with a spoken "stop" ends hands-free right there
    const saysStop = voiceStop(hfClip.raw).stopped;
    warnedRef.current = false;
    setPillWarn(false);
    timers.current.tick = setInterval(() => {
      const t = (performance.now() - pressedAt.current) * (live.current.speedUp ? SPEED_UP : 1);
      setElapsed(t);
      if (saysStop && t >= clipMs) return stopHandsFreeRef.current(false, false, true);
      if (t - clipMs >= (live.current.demoStop ? DEMO_SILENCE_MS : SILENCE_STOP_MS)) return stopHandsFreeRef.current(true);
      limitTick(t, () => stopHandsFreeRef.current(false, true));
    }, 100);
  }, [show]);

  const stopHandsFree = useCallback(
    (auto = false, atLimit = false, byVoice = false) => {
      if (!handsFree.current) return;
      handsFree.current = false;
      hfDictation.current = true;
      setHandsFreeOn(false);
      setPillWarn(false);
      clearInterval(timers.current.tick);
      limitRef.current = atLimit;
      if (live.current.settings.behaviour.sounds) playTone("stop");
      const secs = live.current.demoStop ? 5 : 30;
      show(
        "processing",
        byVoice
          ? "Stopped by voice. Processing."
          : atLimit
            ? "Stopped at the 5 minute limit. Processing everything recorded."
            : auto
              ? `No speech for ${secs} seconds, so hands-free stopped. Processing.`
              : "Hands-free off. Processing."
      );
      const clip = findClip(live.current.clipId) ?? CLIPS[0];
      timers.current.process = setTimeout(() => finish(clip, "dictation"), PROCESS_MS);
    },
    [finish, show]
  );
  const stopHandsFreeRef = useRef(stopHandsFree);
  stopHandsFreeRef.current = stopHandsFree;

  const pasteLast = useCallback(() => {
    if (live.current.blocked) return notify.info(live.current.blockMsg, { description: "Nothing was pasted." });
    const last = account?.history.find((h) => h.mode === "dictation" || h.mode === "file");
    if (!last) return notify.info("Nothing to paste yet", { description: "Dictate something first." });
    if (live.current.app === "email" && live.current.passwordActive) {
      return notify.error("WhisperFlow never types into password fields", "password-fields", { description: "Nothing was pasted." });
    }
    const target = insertAtCursor(last.final);
    if (!target) return notify.error("Click a text field first", "pasting-fails", { description: "Paste last needs a field with the cursor." });
    notify.success("Pasted your last dictation", { description: `Into ${targetLabel(target)}.` });
  }, [account?.history, insertAtCursor]);

  /** Run a command on the selected text, or on the latest dictation. */
  const runCommand = useCallback(
    (command: Command, selection: string) => {
      const acc = useAppStore.getState().accounts[useAppStore.getState().session ?? ""];
      if (!acc) return;
      const last = live.current.latest;
      const fromHistory = acc.history.find((h) => h.mode === "dictation" || h.mode === "file");
      const text = selection || last?.final || fromHistory?.final || "";
      const entryId = selection
        ? (acc.history.find((h) => h.final.includes(selection))?.id ?? null)
        : (last?.entryId ?? fromHistory?.id ?? null);
      const next = prepare(command, text, entryId, acc);
      setPending(next);
      setAnnounce(next.kind === "error" ? `${next.title}. ${next.message}` : "Check the confirm card, then confirm or cancel.");
    },
    []
  );

  const startCommand = useCallback(() => {
    if (cmd.current.holding || live.current.phase === "recording" || live.current.phase === "processing") return;
    if (live.current.blocked) return setAnnounce(live.current.blockMsg);
    const sel = window.getSelection();
    const panel = document.getElementById("target-panel");
    cmd.current = {
      holding: true,
      at: performance.now(),
      selection: sel && !sel.isCollapsed && panel?.contains(sel.anchorNode) ? sel.toString().trim() : "",
    };
    setCmdPhase("recording");
    setAnnounce("Recording a command");
  }, []);

  const stopCommand = useCallback(() => {
    if (!cmd.current.holding) return;
    cmd.current.holding = false;
    if (performance.now() - cmd.current.at < MIN_HOLD_MS) {
      setCmdPhase("idle");
      return setAnnounce("Hold a little longer.");
    }
    setCmdPhase("processing");
    const said = (COMMAND_CLIPS.find((c) => c.id === live.current.cmdClipId) ?? COMMAND_CLIPS[0]).raw;
    setTimeout(() => {
      setCmdPhase("idle");
      runCommand(parseCommand(said), cmd.current.selection);
    }, 600);
  }, [runCommand]);

  // page hotkeys: hold the record hotkey, the paste-last hotkey, Esc to cancel
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "Escape" && cancel()) return e.preventDefault();
      if (matchesHotkey(e, hotkeys.pasteLast)) {
        e.preventDefault();
        if (!e.repeat) pasteLast();
        return;
      }
      // step 14: hold the command hotkey for a voice command
      if (matchesHotkey(e, hotkeys.command)) {
        e.preventDefault();
        if (!e.repeat) startCommand();
        return;
      }
      if (matchesHotkey(e, hotkeys.prompt)) {
        e.preventDefault();
        if (!e.repeat) startRecording("prompt");
        return;
      }
      if (matchesHotkey(e, hotkeys.record)) {
        e.preventDefault();
        if (e.repeat) return;
        // CAP-02: a tap while hands-free stops it; a second tap soon after a first one starts it
        if (handsFree.current) {
          ignoreUp.current = true;
          stopHandsFree();
          return;
        }
        if (performance.now() - lastTap.current < DOUBLE_TAP_MS) {
          lastTap.current = 0;
          ignoreUp.current = true;
          startHandsFree();
          return;
        }
        startRecording();
      }
    };
    const up = (e: KeyboardEvent) => {
      if (cmd.current.holding && releasesHotkey(e, hotkeys.command)) return stopCommand();
      if (ignoreUp.current && releasesHotkey(e, hotkeys.record)) {
        ignoreUp.current = false;
        return;
      }
      if (holding.current && releasesHotkey(e, mode.current === "prompt" ? hotkeys.prompt : hotkeys.record)) stopRecording(e.shiftKey);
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
  }, [hotkeys, cancel, pasteLast, startRecording, stopRecording, startHandsFree, stopHandsFree, startCommand, stopCommand]);

  useEffect(
    () => () => {
      stopTimers();
      clearTimeout(shortTimer.current);
    },
    []
  );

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
    if (blocked) return notify.info(blockMsg, { description: "Nothing was inserted." });
    if (!PROMPT_TARGETS.includes(app)) {
      return notify.error("Switch to Code editor, AI chat or Terminal", "pasting-fails", { description: "A prompt goes into an AI tool's text field." });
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
    // INS-06: Shift held on release sends after inserting
    onPointerUp: (e: React.PointerEvent) => stopRecording(e.shiftKey),
    onPointerCancel: () => stopRecording(),
    onKeyDown: (e: React.KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !e.altKey) {
        e.preventDefault();
        if (!e.repeat) startRecording(m);
      }
    },
    onKeyUp: (e: React.KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") stopRecording(e.shiftKey);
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
  const silenceMs = Math.max(0, elapsed - clip.durationMs);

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
          blocksPaste={blocksPaste}
          onBlocksPaste={(on) => {
            setBlocksPaste(on);
            setAnnounce(on ? "Chat blocks paste now. WhisperFlow types the text instead." : "Chat accepts paste again.");
          }}
          passwordActive={passwordActive}
          onPassword={(on) => {
            setPasswordActive(on);
            if (on) setDictate((d) => ({ cursor: { ...d.cursor, email: false } }));
          }}
          sent={sent}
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
            {/* CAP-08: see the 4:30 warning and the 5:00 stop without waiting */}
            <Switch label="Demo: speed up time" note="The recording timer runs 20 times faster." checked={speedUp} onChange={setSpeedUp} />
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
                  aria-disabled={rule.levelFromRule}
                  onClick={() => !rule.levelFromRule && setCleanupLevel(l.id)}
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
            {ruleText && (
              <p role="status" className="mt-2 text-sm text-ink">
                {ruleText}.{" "}
                <Link href="/settings#rules" className="m-link font-medium">
                  Change rules
                </Link>
              </p>
            )}
          </fieldset>

          {landing && atLimit && <SoftLanding />}
          {langBlock && (
            <div role="alert" className="rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm text-ink ring-1 ring-amber/40">
              This sounded like {langBlock}. WhisperFlow writes English for now. Turn on translation in{" "}
              <Link href="/settings#app" className="m-link font-medium">
                Settings
              </Link>
              . Nothing was inserted or saved.
            </div>
          )}
          {blocked && (
            <p role="status" className="rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm font-medium text-ink ring-1 ring-amber/40">
              {neverListen
                ? `${blockMsg} Nothing is recorded, read or inserted here. Change it in Settings, Privacy.`
                : `${blockMsg} Nothing is recorded or inserted here. Change it in Settings, Rules.`}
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
              {handsFreeOn ? "Hands-free" : recording ? "Recording" : rule.prompt ? "Hold to record a prompt" : "Hold to record"}
            </button>
            <p id={`${ids.clip}-hint`} className="text-center text-sm leading-relaxed text-muted-foreground">
              Hold the button, or hold <kbd className="font-mono text-ink">{hotkeys.record}</kbd> anywhere on this page.
              Press <kbd className="font-mono text-ink">Esc</kbd> to cancel.
              <br />
              <kbd className="font-mono text-ink">{hotkeys.pasteLast}</kbd> pastes your last dictation.
            </p>
            <p className="text-xs text-muted-foreground">Mic: {micName}</p>
            {/* CAP-02 hands-free: double-tap the hotkey or use this toggle */}
            <div className="w-full border-t border-line pt-3">
              <button
                type="button"
                aria-pressed={handsFreeOn}
                disabled={blocked}
                onClick={() => (handsFreeOn ? stopHandsFree() : startHandsFree())}
                className={cn(
                  "flex min-h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold",
                  handsFreeOn ? "bg-ink text-sky" : "border border-[var(--line-strong)] text-ink",
                  blocked && "cursor-not-allowed opacity-50"
                )}
              >
                {handsFreeOn ? `Hands-free on, ${Math.floor(elapsed / 1000)} s. Stop` : "Hands-free"}
              </button>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Or double-tap <kbd className="font-mono text-ink">{hotkeys.record}</kbd>. Stops after {demoStop ? 5 : 30} s of silence.
                {handsFreeOn && silenceMs > 0 && ` Silence: ${Math.floor(silenceMs / 1000)} s.`}
              </p>
              <Switch label="Demo: auto-stop after 5 s" checked={demoStop} onChange={setDemoStop} />
            </div>
            {/* SET-03: with the overlay off, the status shows here */}
            {!settings.behaviour.overlay && (
              <p role="status" className="rounded-full bg-sky px-3 py-1 text-sm font-medium text-ink">
                {handsFreeOn ? "Hands-free" : STATUS[phase]}
                {pillWarn && " · 30 seconds left"}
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
              In Code editor, AI chat or Terminal, hold <kbd className="font-mono text-ink">{hotkeys.prompt}</kbd> and ramble. You get a clear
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
                Prompt Mode works in Code editor, AI chat and Terminal.{" "}
                <button type="button" onClick={() => setApp("code")} className="m-link min-h-11 font-medium text-ink">
                  Switch to Code editor
                </button>
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Editor context:{" "}
              {!settings.ideExtension ? (
                <>
                  needs the IDE extension.{" "}
                  <Link href="/settings#app" className="m-link">
                    Add the IDE extension for file context
                  </Link>
                </>
              ) : consent === "allowed" ? (
                "allowed, read only while you hold the hotkey"
              ) : consent === "denied" ? (
                "not shared"
              ) : (
                "asks the first time"
              )}
            </p>
          </section>

          {/* step 14: voice commands for the integrations */}
          <section aria-labelledby="commands-title" className="space-y-3 rounded-2xl bg-surface px-5 py-5 ring-1 ring-line">
            <h3 id="commands-title" className="text-sm font-semibold text-ink">
              Voice commands
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Hold <kbd className="font-mono text-ink">{hotkeys.command}</kbd> and say a command. It acts on the text you selected in a field, or on your
              latest dictation. You confirm before anything is sent.
            </p>
            <div>
              <label htmlFor="command-clip" className="mb-1.5 block text-sm font-medium text-ink">
                Command clip
              </label>
              <select
                id="command-clip"
                value={cmdClipId}
                onChange={(e) => setCmdClipId(e.target.value)}
                className="h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 text-ink"
              >
                {COMMAND_CLIPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    &ldquo;{c.raw}&rdquo;
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              aria-pressed={cmdPhase === "recording"}
              disabled={blocked}
              // keep a text selection in the mock field when the button is pressed
              onMouseDown={(e) => e.preventDefault()}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                startCommand();
              }}
              onPointerUp={stopCommand}
              onPointerCancel={stopCommand}
              onKeyDown={(e) => {
                if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                  e.preventDefault();
                  startCommand();
                }
              }}
              onKeyUp={(e) => (e.key === " " || e.key === "Enter") && stopCommand()}
              className={cn(
                "flex min-h-12 w-full touch-none items-center justify-center rounded-full text-sm font-semibold select-none",
                cmdPhase === "recording" ? "bg-ink text-sky" : "border border-[var(--line-strong)] text-ink"
              )}
            >
              {cmdPhase === "recording" ? "Recording a command" : cmdPhase === "processing" ? "Working on it" : "Hold for a command"}
            </button>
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

      <div className="mt-8 max-w-4xl space-y-6">
        {pending && <SendFlow key={JSON.stringify(pending)} pending={pending} onDone={() => setPending(null)} onSay={setAnnounce} />}
        {promptResult ? (
          <PromptCard key={promptResult.entryId} result={promptResult} onInsert={insertPrompt} onChoose={chooseFile} onCopy={(t) => void copyText(t)} />
        ) : latest ? (
          <ResultCard
            key={latest.entryId}
            latest={{ ...latest, reported: account?.history.find((h) => h.id === latest.entryId)?.reported }}
            onCopy={(t) => void copyText(t)}
            onReinsert={reinsert}
            extra={<SendToMenu onPick={(c) => runCommand(c, "")} />}
          />
        ) : (
          <p className="text-sm text-muted-foreground">Your result shows here after your first dictation.</p>
        )}
      </div>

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
        handsFree={handsFreeOn}
        warn={pillWarn}
        large={settings.a11y.largeOverlay}
        textStatus={settings.a11y.pillText}
        pos={account?.overlay ?? null}
        onMove={(p) => setOverlay(p)}
      />
      )}
    </div>
  );
}
