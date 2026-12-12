import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Page not found · WhisperFlow", description: "This page doesn't exist." };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-sky">
      <header className="px-4 py-4 sm:px-8">
        <Logo />
      </header>
      <main id="main" className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 pb-24 sm:px-8">
        <p className="font-mono text-sm text-muted-foreground">404</p>
        <h1 className="mt-2 font-serif text-4xl text-ink">This page doesn&apos;t exist</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">The link may be old, or the address has a typo.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex min-h-12 items-center rounded-full bg-amber px-6 font-semibold text-[#fff8ef]">
            Go to the home page
          </Link>
          <Link href="/login" className="inline-flex min-h-12 items-center rounded-full border border-[var(--line-strong)] px-6 font-medium text-ink">
            Sign in
          </Link>
        </div>
      </main>
    </div>
  );
}
