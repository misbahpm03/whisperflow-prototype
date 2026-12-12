import type { Metadata } from "next";
import { DictateScreen } from "@/components/dictate/dictate-screen";

export const metadata: Metadata = { title: "Dictate · WhisperFlow" };

export default function Page() {
  return <DictateScreen />;
}
