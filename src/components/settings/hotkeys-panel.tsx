"use client";

import { useEffect, useState } from "react";
import { Panel, saved } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { comboFromEvent, hotkeyProblem } from "@/lib/hotkeys";
import { DEFAULT_HOTKEYS, useAccount, useAppStore, type Hotkeys } from "@/lib/store";

// SET-01: change the dictation, Prompt Mode, paste-last and command hotkeys, with a clash warning.

const ROWS: { key: keyof Hotkeys; name: string; how: string }[] = [
  { key: "record", name: "dictation", how: "Hold to dictate" },
  { key: "prompt", name: "Prompt Mode", how: "Hold for Prompt Mode" },
  { key: "pasteLast", name: "paste-last", how: "Paste your last dictation" },
  { key: "command", name: "command", how: "Hold for a voice command (post to a channel, create a ticket)" },
];

export function HotkeysPanel({ onSay }: { onSay: (s: string) => void }) {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const [listening, setListening] = useState<keyof Hotkeys | null>(null);
  const [error, setError] = useState<{ key: keyof Hotkeys; text: string } | null>(null);
  const hotkeys = account!.settings.hotkeys;

  // while listening, the next combo is captured before anything else on the page sees it
  useEffect(() => {
    if (!listening) return;
    const row = ROWS.find((r) => r.key === listening)!;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") {
        setListening(null);
        onSay("Change canceled.");
        return;
      }
      const combo = comboFromEvent(e);
      if (!combo) return; // only modifiers so far
      const others = Object.fromEntries(ROWS.filter((r) => r.key !== listening).map((r) => [r.name, hotkeys[r.key]]));
      const problem = hotkeyProblem(combo, others);
      setListening(null);
      if (problem) {
        setError({ key: row.key, text: problem });
        onSay(`Not saved. ${problem}`);
        return;
      }
      setError(null);
      updateSettings((s) => ({ hotkeys: { ...s.hotkeys, [row.key]: combo } }));
      onSay(`Your ${row.name} hotkey is now ${combo}.`);
      saved(`${row.how}: ${combo}`);
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [listening, hotkeys, updateSettings, onSay]);

  return (
    <Panel title="Hotkeys" intro="WhisperFlow listens for these anywhere. A hotkey can't clash with another one here or with a common system or browser shortcut.">
      <ul className="divide-y divide-line">
        {ROWS.map((r) => (
          <li key={r.key} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="font-medium text-ink">{r.how}</p>
              {error?.key === r.key && (
                <p role="alert" className="mt-1 text-sm font-medium text-[#8f1c15]">
                  {error.text}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <kbd className="rounded-lg bg-sky px-3 py-1.5 font-mono text-sm text-ink ring-1 ring-line">
                {listening === r.key ? "Press the new keys" : hotkeys[r.key]}
              </kbd>
              <Button
                type="button"
                variant="quiet"
                className="h-11 px-4"
                aria-pressed={listening === r.key}
                aria-label={listening === r.key ? `Listening for the new ${r.name} hotkey. Press Esc to cancel.` : `Change the ${r.name} hotkey, now ${hotkeys[r.key]}`}
                onClick={() => {
                  setError(null);
                  setListening(r.key);
                  onSay("Press the new keys. Esc cancels.");
                }}
              >
                {listening === r.key ? "Listening" : "Change"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="quiet"
        className="mt-4 h-11 px-5"
        onClick={() => {
          updateSettings(() => ({ hotkeys: { ...DEFAULT_HOTKEYS } }));
          setError(null);
          onSay("Hotkeys are back to the defaults.");
          saved("Hotkeys are back to the defaults.");
        }}
      >
        Restore defaults
      </Button>
    </Panel>
  );
}
