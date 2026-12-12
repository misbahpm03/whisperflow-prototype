import type { Metadata } from "next";
import { BillingScreen } from "@/components/billing/billing-screen";

export const metadata: Metadata = { title: "Plan and billing · WhisperFlow" };

export default function Page() {
  return <BillingScreen />;
}
