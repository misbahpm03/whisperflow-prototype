import type { Metadata } from "next";
import { PrivacyCenter } from "@/components/settings/privacy-center";

export const metadata: Metadata = { title: "Privacy center · WhisperFlow", description: "Every privacy setting and fact in one place." };

export default function Page() {
  return <PrivacyCenter />;
}
