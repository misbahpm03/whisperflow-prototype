import type { Metadata } from "next";
import { LaterStep } from "@/components/app/later-step";

export const metadata: Metadata = { title: "Settings · WhisperFlow" };

export default function Page() {
  return (
    <LaterStep title="Settings" step={6} flow="Settings" features="SET-01 to SET-04, DIC-01, DIC-03, PRV-01, PRV-03, PRV-04">
      Hotkeys, microphone, app behaviour, per-app rules, your dictionary, snippets and the privacy switches.
    </LaterStep>
  );
}
