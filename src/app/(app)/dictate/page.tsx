import type { Metadata } from "next";
import { LaterStep } from "@/components/app/later-step";

export const metadata: Metadata = { title: "Dictate · WhisperFlow" };

export default function Page() {
  return (
    <LaterStep title="Dictate" step={2} flow="Dictation, Faithful diff and edit" features="CAP-01, CAP-03, OUT-01 to OUT-04, INS-01">
      Pick a target app, hold the hotkey or press Record, and watch the text land. Then open What AI changed to see raw next to clean.
    </LaterStep>
  );
}
