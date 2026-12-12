import type { Metadata } from "next";
import { HistoryScreen } from "@/components/history/history-screen";

export const metadata: Metadata = { title: "History · WhisperFlow", description: "Every dictation, newest first. Search, copy, insert, re-run or delete." };

export default function Page() {
  return <HistoryScreen />;
}
