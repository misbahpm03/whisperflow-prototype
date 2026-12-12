import type { Metadata } from "next";
import { PortalScreen } from "@/components/billing/portal-screen";

export const metadata: Metadata = { title: "Manage billing · WhisperFlow" };

export default function Page() {
  return <PortalScreen />;
}
