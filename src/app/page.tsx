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
      <header className="nav fixed inset-x-0 top-0 z-50 h-[var(--nav)] border-b border-line bg-sky">
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-sky focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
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
          <div className="wrap">
           <div className="hero-text">
            <div className="split gap-6 max-md:grid">
            <div>
              <HeroHeadline />
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:mt-8 sm:text-xl">
                Think out loud. Get clean text, or a prompt your agent can run.
              </p>
            </div>
            <HeroTranscript />
            </div>
          <div className="relative mt-6 flex flex-col items-center gap-4 text-center sm:gap-6 md:mt-14">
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
           </div>
          </div>
        </section>

        <HoldToTalk />
        <section id="in-your-apps" aria-labelledby="apps-title" className="screen g2m flex flex-col">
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

        {/* dealt moment: liquid-type on the privacy statement (server markup; the kit adds a filter while the pointer moves) */}
        <section id="privacy" aria-labelledby="privacy-title" className="screen bg-surface">
          <div className="wrap" data-moment="liquid-type" data-moment-opts='{"strength": 0.9}'>
            <p className="wf-eyebrow mb-6 text-muted-foreground">Privacy</p>
            <h2 id="privacy-title" className="mo-lt__type wf-statement font-serif text-ink">
              Nothing kept in the cloud.
            </h2>
            {/* the page's amber line, drawn once more under the promise */}
            <svg viewBox="0 0 1200 12" preserveAspectRatio="none" aria-hidden className="mt-10 block h-3 w-full overflow-visible">
              <path d="M2 7 C 300 2, 600 11, 900 6 S 1150 5, 1198 7" fill="none" stroke="var(--wf-amber)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="split mt-10 gap-6 font-serif text-[28px] leading-snug text-ink max-md:grid sm:text-4xl">
              <p>We never train on your words unless you opt in.</p>
              <p>Your history stays on your device.</p>
            </div>
          </div>
        </section>
        <Pricing />
      </main>

      <footer className="closing screen flex flex-col" aria-labelledby="cta-title">
        <div className="wrap flex flex-1 flex-col justify-between gap-12">
          <div className="split gap-10 max-md:grid">
            <div>
              <h2 id="cta-title" className="font-serif text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[0.98] tracking-[-0.03em] text-ink">
                Try it with a <span className="text-amber italic">demo account.</span>
              </h2>
              <Link href="/login" className={cn(buttonVariants({ size: "lg" }), "mt-10")}>
                Try this out
              </Link>
            </div>
            {/* the two demo accounts, from docs/prototype-scope.md section 2 */}
            <div data-ui className="rounded-2xl bg-surface p-6 shadow-[0_24px_48px_-28px_#14233b40] ring-1 ring-line sm:p-8">
              <p className="text-sm leading-relaxed text-muted-foreground">
                The next page has two demo accounts: a Free user, and a Pro user who owns a team.
              </p>
              <dl className="mt-6 space-y-5">
                {[
                  ["demo@whisperflow.app", "Free user", "The weekly word meter, the trial and upgrade, checkout and billing."],
                  ["pro@whisperflow.app", "Pro user who owns a team", "Team admin: invites, roles, the shared dictionary and usage totals."],
                ].map(([email, who, see]) => (
                  <div key={email}>
                    <dt className="font-mono text-[15px] text-ink">{email}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-ink">{who}.</span> {see}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="flex flex-col gap-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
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
                <Link href="/download" className="m-link hover:text-ink">
                  Apps
                </Link>
              </li>
              <li>
                <Link href="/changelog" className="m-link hover:text-ink">
                  Changelog
                </Link>
              </li>
              <li>
                <Link href="/status" className="m-link hover:text-ink">
                  Status
                </Link>
              </li>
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
