import type { Metadata } from "next";
import { BillingScreen } from "@/components/billing/billing-screen";

export const metadata: Metadata = { title: "Plan and billing · WhisperFlow", description: "Your plan, the trial, checkout in test mode, and payments." };

export default function Page() {
  return <BillingScreen />;
}
