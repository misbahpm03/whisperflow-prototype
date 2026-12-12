import type { Metadata } from "next";
import { SettingsScreen } from "@/components/settings/settings-screen";

export const metadata: Metadata = { title: "Settings · WhisperFlow", description: "Hotkeys, mic, app behaviour, per-app rules, dictionary, privacy, notifications and accessibility." };

export default function Page() {
  return <SettingsScreen />;
}
