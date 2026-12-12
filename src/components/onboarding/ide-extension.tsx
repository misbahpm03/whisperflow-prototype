"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAccount, useAppStore } from "@/lib/store";

// ONB-06: the VS Code or Cursor extension gives Prompt Mode the open file. The install is simulated.

const EDITORS = ["VS Code", "Cursor"] as const;

export function IdeExtension({ onSkip, skipLabel = "Skip for now" }: { onSkip?: () => void; skipLabel?: string }) {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const [installing, setInstalling] = useState<(typeof EDITORS)[number] | null>(null);
  const [editor, setEditor] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const connected = account?.settings.ideExtension ?? false;

  const install = (e: (typeof EDITORS)[number]) => {
    setInstalling(e);
    timer.current = setTimeout(() => {
      updateSettings(() => ({ ideExtension: true }));
      setEditor(e);
      setInstalling(null);
    }, 1400);
  };

  return (
    <div className="space-y-4">
      <div aria-live="polite">
        {connected ? (
          <p className="flex items-center gap-2 font-medium text-success">
            <span aria-hidden className="grid size-6 place-items-center rounded-full bg-success text-xs text-[#fbfdff]">
              ✓
            </span>
            Connected{editor ? ` to ${editor}` : ""}. Prompt Mode can see your open file once you allow it.
          </p>
        ) : installing ? (
          <div role="status">
            <p className="text-sm text-muted-foreground">Installing for {installing}</p>
            <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#dde8f3]">
              <div className="h-full w-full origin-left animate-[wf-grant_1.4s_ease-out] rounded-full bg-amber" />
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Not installed. Prompt Mode works without it, but can&apos;t see your open file.</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {!connected &&
          EDITORS.map((e) => (
            <Button key={e} type="button" className="h-11 px-5" disabled={!!installing} onClick={() => install(e)}>
              Install for {e}
            </Button>
          ))}
        {connected && !onSkip && (
          <Button type="button" variant="quiet" className="h-11 px-5" onClick={() => updateSettings(() => ({ ideExtension: false }))}>
            Remove the extension
          </Button>
        )}
        {onSkip && (
          <button
            type="button"
            className="m-link min-h-11 text-sm text-ink"
            onClick={() => {
              clearTimeout(timer.current);
              setInstalling(null);
              if (!connected) updateSettings(() => ({ ideExtension: false }));
              onSkip();
            }}
          >
            {connected ? "Continue" : skipLabel}
          </button>
        )}
      </div>
    </div>
  );
}
