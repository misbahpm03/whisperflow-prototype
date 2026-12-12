import type { Metadata } from "next";
import { OutboxScreen } from "@/components/outbox/outbox-screen";

export const metadata: Metadata = { title: "Outbox · WhisperFlow" };

export default function Page() {
  return <OutboxScreen />;
}
