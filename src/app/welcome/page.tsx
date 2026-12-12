import type { Metadata } from "next";
import { WelcomeScreen } from "@/components/onboarding/welcome-screen";

export const metadata: Metadata = { title: "Set up · WhisperFlow" };

export default function Page() {
  return <WelcomeScreen />;
}
