import type { Metadata } from "next";
import { PublicPage } from "@/components/public-page";
import { StatusBoard } from "@/components/status-board";

export const metadata: Metadata = { title: "Status · WhisperFlow", description: "How WhisperFlow is running now and over the last 30 days." };

export default function Page() {
  return (
    <PublicPage title="Status" intro="How WhisperFlow is running now, and over the last 30 days. Prototype data.">
      <StatusBoard />
    </PublicPage>
  );
}
