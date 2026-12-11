import type { Metadata } from "next";
import { LaterStep } from "@/components/app/later-step";

export const metadata: Metadata = { title: "Plan and billing · WhisperFlow" };

export default function Page() {
  return (
    <LaterStep title="Plan and billing" step={5} flow="Billing with mock transactions" features="BIL-01 to BIL-06, BIL-08, BIL-10">
      Compare plans, start the 14-day trial, check out with a test card, and cancel or come back. No money moves.
    </LaterStep>
  );
}
