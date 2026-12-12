import type { Metadata } from "next";
import { IntegrationsScreen } from "@/components/integrations/integrations-screen";

export const metadata: Metadata = { title: "Integrations · WhisperFlow", description: "Post dictations to Team chat and turn them into Issue tracker tickets, after a confirm card." };

export default function Page() {
  return <IntegrationsScreen />;
}
