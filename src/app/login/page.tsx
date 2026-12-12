import type { Metadata } from "next";
import { LoginScreen } from "@/components/app/login-screen";

export const metadata: Metadata = { title: "Sign in · WhisperFlow", description: "Sign in to the WhisperFlow prototype with a demo account." };

export default function LoginPage() {
  return <LoginScreen />;
}
