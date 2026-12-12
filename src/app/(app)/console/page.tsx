import type { Metadata } from "next";
import { ConsoleScreen } from "@/components/console/console-screen";

export const metadata: Metadata = { title: "Support console · WhisperFlow", description: "Internal support console. No access to anyone's dictated text." };

export default function Page() {
  return <ConsoleScreen />;
}
