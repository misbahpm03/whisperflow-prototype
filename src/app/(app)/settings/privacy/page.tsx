import type { Metadata } from "next";
import { PrivacyCenter } from "@/components/settings/privacy-center";

export const metadata: Metadata = { title: "Privacy center · WhisperFlow" };

export default function Page() {
  return <PrivacyCenter />;
}
