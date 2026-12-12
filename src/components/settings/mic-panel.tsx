"use client";

import { Panel, saved } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { MICS } from "@/lib/mock/settings";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";

// SET-02: pick a mic; unplugging the picked one falls back to the system default.
export function MicPanel() {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const { selected, disconnected } = account!.settings.mic;
  const fallback = MICS.find((m) => m.systemDefault)!;
  const current = MICS.find((m) => m.id === selected) ?? fallback;
  const available = MICS.filter((m) => !disconnected.includes(m.id));

  return (
    <Panel title="Microphone" intro="WhisperFlow uses the mic you pick. If it's unplugged, it switches to the system default and tells you.">
      <fieldset>
        <legend className="sr-only">Microphone</legend>
        <ul className="divide-y divide-line">
          {available.map((m) => (
            <li key={m.id}>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2 text-ink">
                <input
                  type="radio"
                  name="mic"
                  className="size-4 accent-[var(--wf-amber)]"
                  checked={selected === m.id}
                  onChange={() => {
                    updateSettings((s) => ({ mic: { ...s.mic, selected: m.id } }));
                    saved(`Using ${m.name}.`);
                  }}
                />
                <span className="font-medium">{m.name}</span>
                {m.systemDefault && <span className="text-sm text-muted-foreground">System default</span>}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          type="button"
          variant="quiet"
          className="h-11 px-5"
          disabled={current.systemDefault}
          onClick={() => {
            updateSettings((s) => ({ mic: { selected: fallback.id, disconnected: [...s.mic.disconnected, current.id] } }));
            notify.info(`${current.short} disconnected. Using ${fallback.name}.`);
          }}
        >
          Simulate disconnect
        </Button>
        {disconnected.length > 0 && (
          <Button
            type="button"
            variant="quiet"
            className="h-11 px-5"
            onClick={() => {
              updateSettings((s) => ({ mic: { ...s.mic, disconnected: [] } }));
              saved("All mics are plugged back in.");
            }}
          >
            Plug mics back in
          </Button>
        )}
      </div>
      {current.systemDefault && <p className="mt-2 text-sm text-muted-foreground">Pick another mic to try a disconnect.</p>}
    </Panel>
  );
}
