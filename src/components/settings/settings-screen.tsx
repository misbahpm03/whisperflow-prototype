"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AppPanel } from "@/components/settings/app-panel";
import { DictionaryPanel } from "@/components/settings/dictionary-panel";
import { HotkeysPanel } from "@/components/settings/hotkeys-panel";
import { MicPanel } from "@/components/settings/mic-panel";
import { PrivacyPanel } from "@/components/settings/privacy-panel";
import { RulesPanel } from "@/components/settings/rules-panel";
import { A11yPanel } from "@/components/settings/a11y-panel";
import { NotificationsPanel } from "@/components/settings/notifications-panel";
import { SnippetsPanel } from "@/components/settings/snippets-panel";
import { useAccount } from "@/lib/store";
import { cn } from "@/lib/utils";

// Settings (build step 6). WAI-ARIA tabs with arrow keys; the tab lives in the URL hash so a refresh keeps it.
const TABS = [
  { id: "hotkeys", label: "Hotkeys" },
  { id: "mic", label: "Mic" },
  { id: "app", label: "App" },
  { id: "rules", label: "Rules" },
  { id: "dictionary", label: "Dictionary" },
  { id: "privacy", label: "Privacy" },
  { id: "notifications", label: "Notifications" },
  { id: "a11y", label: "Accessibility" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const fromHash = (): TabId => {
  const h = typeof location === "undefined" ? "" : location.hash.slice(1);
  return TABS.find((t) => t.id === h)?.id ?? "hotkeys";
};

export function SettingsScreen() {
  const account = useAccount();
  const [tab, setTab] = useState<TabId>("hotkeys");
  const [say, setSay] = useState("");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    setTab(fromHash());
    const onHash = () => setTab(fromHash());
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);

  const select = (id: TabId, focus = false) => {
    setTab(id);
    history.replaceState(null, "", `#${id}`);
    if (focus) refs.current[id]?.focus();
  };
  const onSay = useCallback((s: string) => setSay(s), []);

  if (!account) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(TABS[(next + TABS.length) % TABS.length].id, true);
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-4xl text-ink">Settings</h1>
      <div role="tablist" aria-label="Settings" onKeyDown={onKeyDown} className="mt-6 flex gap-1 overflow-x-auto rounded-full bg-[#dde8f3] p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[t.id] = el;
            }}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => select(t.id)}
            className={cn(
              "min-h-11 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-150 sm:px-5",
              tab === t.id ? "bg-ink text-sky" : "text-muted-foreground hover:text-ink"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="mt-6 rounded-2xl">
        {tab === "hotkeys" && <HotkeysPanel onSay={onSay} />}
        {tab === "mic" && <MicPanel />}
        {tab === "app" && <AppPanel />}
        {tab === "rules" && <RulesPanel />}
        {tab === "a11y" && <A11yPanel />}
        {tab === "notifications" && <NotificationsPanel />}
        {tab === "dictionary" && (
          <div className="space-y-6">
            <DictionaryPanel />
            <SnippetsPanel />
          </div>
        )}
        {tab === "privacy" && (
          <div className="space-y-4">
            {/* PRV-08: everything privacy in one place */}
            <Link href="/settings/privacy" className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-surface px-5 ring-1 ring-line">
              <span className="font-medium text-ink">Open the Privacy center</span>
              <span className="text-sm text-muted-foreground">Storage, audio, export, devices</span>
            </Link>
            <PrivacyPanel />
          </div>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {say}
      </p>
    </div>
  );
}
