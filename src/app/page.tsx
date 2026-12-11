import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { HeroHeadline } from "@/components/hero-headline";
import { HeroTranscript } from "@/components/hero-transcript";
import { HoldToTalk } from "@/components/landing/hold-to-talk";
import { LandsInApp } from "@/components/landing/lands-in-app";
import { Pricing } from "@/components/landing/pricing";
import { PromptMode } from "@/components/landing/prompt-mode";
import { WhatChanged } from "@/components/landing/what-changed";
import { Logo } from "@/components/logo";
import { WaveLine } from "@/components/wave-line";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#in-your-apps", label: "In your apps" },
  { href: "#pricing", label: "Pricing" },
];

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-sky focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-sky/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="rounded-sm transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber">
                {n.label}
              </a>
            ))}
          </nav>
          <Link href="/login" className={cn(buttonVariants(), "h-10 px-5")}>
            Try this out
          </Link>
        </div>
      </header>

      <main id="main" className="flex-1">
        <section aria-labelledby="hero-title" className="relative">
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pt-10 pb-12 sm:px-8 md:grid-cols-[1.15fr_1fr] md:gap-10 md:pt-20">
            <HeroHeadline />
            <HeroTranscript className="md:translate-y-6" />
          </div>
          <WaveLine className="-mt-4 h-24 sm:-mt-10 sm:h-32" />
          <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 pt-2 pb-28 text-center sm:px-8">
            <p className="font-serif text-3xl tracking-tight text-ink italic sm:text-4xl">
              Your voice. <span className="text-amber">Our writing.</span>
            </p>
            <div className="mt-8 flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
              <Link href="/login" className={buttonVariants({ size: "lg" })}>
                Try this out
              </Link>
              <a href="#in-your-apps" className={buttonVariants({ variant: "link", size: "lg" })}>
                See it inside Slack &amp; Cursor
              </a>
            </div>
          </div>
        </section>

        <HoldToTalk />
        <LandsInApp />
        <PromptMode />
        <WhatChanged />
        <Pricing />

        <section aria-labelledby="cta-title" className="relative overflow-hidden pt-32 pb-40">
          <WaveLine className="absolute bottom-0 left-0 h-28 opacity-70" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-8">
            <h2 id="cta-title" className="max-w-3xl font-serif text-[clamp(2.5rem,6vw,4.75rem)] leading-[1] tracking-[-0.025em] text-ink">
              Try it with a <span className="text-amber italic">demo account.</span>
            </h2>
            <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center">
              <Link href="/login" className={cn(buttonVariants({ size: "lg" }), "self-start")}>
                Try this out
              </Link>
              <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                The next page has two demo accounts: a Free user, and a Pro user who owns a team.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Logo />
          <span>WhisperFlow prototype by Md Misbahul Islam, December 2026</span>
          <span className="font-mono">Frontend only. Audio comes from sample clips.</span>
        </div>
      </footer>
    </div>
  );
}
