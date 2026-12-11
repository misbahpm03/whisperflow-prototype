import type { Metadata } from "next";
import { LoginScreen } from "@/components/app/login-screen";

export const metadata: Metadata = { title: "Sign in · WhisperFlow" };

export default function LoginPage() {
  return <LoginScreen />;
}
