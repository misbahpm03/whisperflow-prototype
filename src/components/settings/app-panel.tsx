"use client";

import { useRouter } from "next/navigation";
import { Panel, saved, Switch } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { IdeExtension } from "@/components/onboarding/ide-extension";
import { useAccount, useAppStore, type Settings } from "@/lib/store";

// SET-03: app behaviour. Sounds and the overlay work on Dictate; the last two are saved for the desktop app.
export function AppPanel() {
  const account = useAccount();
  const router = useRouter();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const b = account!.settings.behaviour;
  const set =
    (k: keyof Settings["behaviour"], label: string) => (on: boolean) => {
      updateSettings((s) => ({ behaviour: { ...s.behaviour, [k]: on } }));
      saved(`${label}: ${on ? "on" : "off"}.`);
    };
  const later = "Desktop app setting, saved for later.";

  return (
    <div className="space-y-6">
      <Panel title="App behaviour">
        <div className="divide-y divide-line">
          <Switch
            label="Start and stop sounds"
            note="A short soft tone when recording starts and stops."
            checked={b.sounds}
            onChange={set("sounds", "Start and stop sounds")}
          />
          <Switch
            label="Show the overlay pill"
            note="When it's off, Dictate shows the status next to the record button."
            checked={b.overlay}
            onChange={set("overlay", "Overlay pill")}
          />
          <Switch
            label="Launch at login"
            note={later}
            checked={b.launchAtLogin}
            onChange={set("launchAtLogin", "Launch at login")}
          />
          <Switch
            label="Show in menu bar"
            note={later}
            checked={b.menuBar}
            onChange={set("menuBar", "Show in menu bar")}
          />
        </div>
      </Panel>
      {/* ONB-03: re-run as a health check */}
      <Panel
        title="Health check"
        intro="Run setup again to check permissions, your hotkey and your mic. Your answers are kept."
      >
        <Button
          type="button"
          variant="quiet"
          className="h-11 px-5"
          onClick={() => router.push("/welcome")}
        >
          Run setup again
        </Button>
      </Panel>
      {/* ONB-06: the same install control as in setup */}
      <Panel title="Editor extension" intro="The VS Code or Cursor extension lets Prompt Mode see your open file, only while you hold the Prompt hotkey.">
        <IdeExtension />
      </Panel>
    </div>
  );
}
