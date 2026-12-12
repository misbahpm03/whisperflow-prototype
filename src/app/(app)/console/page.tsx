import type { Metadata } from "next";
import { ConsoleScreen } from "@/components/console/console-screen";

export const metadata: Metadata = { title: "Support console · WhisperFlow" };

export default function Page() {
  return <ConsoleScreen />;
}
