"use client";

import { Panel, saved, Switch } from "@/components/settings/parts";
import { useAccount, useAppStore, type Settings } from "@/lib/store";

// ACC-02 display options.
export function A11yPanel() {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const a = account!.settings.a11y;
  const set = (k: keyof Settings["a11y"], label: string) => (on: boolean) => {
    updateSettings((s) => ({ a11y: { ...s.a11y, [k]: on } }));
    saved(`${label}: ${on ? "on" : "off"}.`);
  };
  return (
    <Panel title="Accessibility" intro="Dictation states are always read out by screen readers. These options change how things look and move.">
      <div className="divide-y divide-line">
        <Switch
          label="Larger overlay"
          note="The dictation pill is about one and a half times bigger, with bigger text and a high-contrast outline. It stays where you dragged it."
          checked={a.largeOverlay}
          onChange={set("largeOverlay", "Larger overlay")}
        />
        <Switch
          label="Reduce motion"
          note="Turns off the pill animation, the moving level bars, typing effects and sliding panels across the app. When it's off, WhisperFlow follows your system setting."
          checked={a.reduceMotion}
          onChange={set("reduceMotion", "Reduce motion")}
        />
        <Switch
          label="Show text status next to the pill"
          note="The state in words, such as Recording or Processing, beside the pill, so it doesn't depend on colour or icons."
          checked={a.pillText}
          onChange={set("pillText", "Text status")}
        />
      </div>
    </Panel>
  );
}
