import type { Metadata } from "next";
import { DictateScreen } from "@/components/dictate/dictate-screen";

export const metadata: Metadata = { title: "Dictate · WhisperFlow", description: "Hold to talk, let go to write. Dictate into a mock app and see what AI changed." };

export default function Page() {
  return <DictateScreen />;
}
