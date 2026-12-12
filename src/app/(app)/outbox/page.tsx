import type { Metadata } from "next";
import { OutboxScreen } from "@/components/outbox/outbox-screen";

export const metadata: Metadata = { title: "Outbox · WhisperFlow", description: "The emails WhisperFlow would send. Nothing is really sent." };

export default function Page() {
  return <OutboxScreen />;
}
