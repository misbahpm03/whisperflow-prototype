import type { Metadata } from "next";
import { LaterStep } from "@/components/app/later-step";

export const metadata: Metadata = { title: "History · WhisperFlow" };

export default function Page() {
  return (
    <LaterStep title="History" step={3} flow="History and recovery" features="HIS-01 to HIS-06, CAP-07, PLT-04">
      Every dictation, newest first, with search, copy, retry and delete. Go offline and watch an entry retry into History.
    </LaterStep>
  );
}
