import type { Metadata } from "next";
import { WelcomeScreen } from "@/components/onboarding/welcome-screen";

export const metadata: Metadata = { title: "Set up · WhisperFlow", description: "Set up WhisperFlow: what you write, permissions, your mic and a first dictation." };

export default function Page() {
  return <WelcomeScreen />;
}
