import type { Metadata } from "next";
import { HistoryScreen } from "@/components/history/history-screen";

export const metadata: Metadata = { title: "History · WhisperFlow" };

export default function Page() {
  return <HistoryScreen />;
}
