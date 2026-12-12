import type { Metadata } from "next";
import { TeamScreen } from "@/components/team/team-screen";

export const metadata: Metadata = { title: "Team · WhisperFlow", description: "Your team: members and seats, invites, roles, shared terms, policies and totals-only usage." };

export default function Page() {
  return <TeamScreen />;
}
