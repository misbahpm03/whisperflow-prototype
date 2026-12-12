import type { Metadata } from "next";
import { PortalScreen } from "@/components/billing/portal-screen";

export const metadata: Metadata = { title: "Manage billing · WhisperFlow", description: "Test mode billing portal: card, invoices and billing details." };

export default function Page() {
  return <PortalScreen />;
}
