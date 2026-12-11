import type { Metadata } from "next";
import { TeamGate } from "@/components/app/team-gate";

export const metadata: Metadata = { title: "Team · WhisperFlow" };

export default function Page() {
  return <TeamGate />;
}
