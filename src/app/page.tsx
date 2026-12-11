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

// apps named in docs/customer-profiles.md and docs/feature-list.md (INS-02, PLT-08) as places people dictate into
const APP_NAMES = ["Slack", "Cursor", "Claude Code", "Codex", "VS Code", "Terminal", "Linear", "Mail", "Claude", "Gmail"];

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#in-your-apps", label: "In your apps" },
  { href: "#pricing", label: "Pricing" },
];

/*
  design-taste plan · kind: software · page type software · site-kind software
  deal: the client's own palette (sky, navy, oak-amber, light amber: the brief fixes it), Fraunces / Plus Jakarta Sans / JetBrains Mono
  hero: split, typed h1 + live transcript (the one timed loop, with its pause disc)
  moments (moments.mjs pick, seed 1a8ac1e1): marquee-row in #in-your-apps (the apps it types into), liquid-type in #privacy (the promise)
  sections: hero 1 · how-it-works 1 · in-your-apps 1 · prompt-mode 1 · faithful-mode 1 · privacy 1 · pricing 1 · closing 1
*/
export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-sky focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <header className="fixed inset-x-0 top-0 z-50 h-[var(--nav)] border-b border-line bg-sky">
        <div className="wrap flex h-full items-center justify-between">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-8 text-[15px] text-muted-foreground md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="decoration-1 underline-offset-[10px] transition-colors hover:text-ink hover:underline">
                {n.label}
              </a>
            ))}
          </nav>
          <Link href="/login" className={cn(buttonVariants({ variant: "quiet" }), "h-11 border-[color:var(--line-strong)] px-5")}>
            Try this out
          </Link>
        </div>
      </header>

      <main id="main">
        <section
          aria-labelledby="hero-title"
          data-enter
          className="hero screen relative flex flex-col"
          style={{ paddingTop: "calc(var(--nav) + 48px)", paddingBottom: "var(--hpadb)" }}
        >
          <div className="wrap grid content-start gap-6 md:grid-cols-[1.1fr_1fr] md:gap-12">
            <div>
              <HeroHeadline />
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:mt-8 sm:text-xl">
                Think out loud. Get clean text, or a prompt your agent can run.
              </p>
            </div>
            <HeroTranscript className="md:mt-6" />
          </div>
          <div className="wrap mt-6 flex flex-col items-center gap-4 text-center sm:gap-6 md:mt-16">
            <WaveLine animated={false} className="pointer-events-none absolute inset-x-0 -top-8 h-16 opacity-60" />
            <p className="relative font-serif text-[1.75rem] tracking-tight text-ink italic sm:text-4xl">
              Your voice. <span className="text-amber">Our writing.</span>
            </p>
            <div className="relative flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
              <Link href="/login" className={buttonVariants({ size: "lg" })}>
                Try this out
              </Link>
              <a href="#in-your-apps" className={cn(buttonVariants({ variant: "link", size: "lg" }), "h-auto px-0")}>
                See it inside Slack &amp; Cursor
              </a>
            </div>
          </div>
        </section>

        <HoldToTalk />
        <section id="in-your-apps" aria-labelledby="apps-title" className="screen flex flex-col">
          <div className="wrap flex flex-1 flex-col justify-between gap-6">
            <LandsInApp />
            {/* dealt moment: marquee-row. Rendered on the server so React never re-renders what the kit rewrites */}
            <div>
              <p className="wf-eyebrow mb-1 text-muted-foreground">The same voice in</p>
              <div data-moment="marquee-row" data-moment-opts='{"speed": 32, "gap": 56}'>
                <ul className="mo-mq__track">
                  {APP_NAMES.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
        <PromptMode />
        <WhatChanged />
        <Pricing />
      </main>

      <footer className="closing screen flex flex-col" aria-labelledby="cta-title">
        <div className="wrap flex flex-1 flex-col justify-between gap-16">
          <div>
            <h2 id="cta-title" className="max-w-3xl font-serif text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.98] tracking-[-0.03em] text-ink">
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
          <div className="flex flex-col gap-6 border-t border-line pt-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <Logo />
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {NAV.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className="m-link hover:text-ink">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/login" className="m-link hover:text-ink">
                  Sign in
                </Link>
              </li>
            </ul>
            <p className="font-mono text-xs">Prototype by Md Misbahul Islam, December 2026. Frontend only.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
