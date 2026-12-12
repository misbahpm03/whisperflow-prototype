"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AccountMenu } from "@/components/app/account-menu";
import { JudgeTools } from "@/components/app/judge-tools";
import { BillingWatch, FairUseNotice, PastDueBanner, PlanBadge } from "@/components/billing/billing-chrome";
import { CheckoutDialog } from "@/components/billing/checkout-dialog";
import { RetryQueue } from "@/components/app/retry-queue";
import { Logo } from "@/components/logo";
import { Toaster } from "@/components/ui/sonner";
import { Announcer } from "@/components/app/announcer";
import { MotionPrefs } from "@/components/app/motion-prefs";
import { useOnline, useSpeechOutage } from "@/lib/online";
import { notify } from "@/lib/notify";
import { hasPro } from "@/lib/billing";
import { useNow } from "@/lib/clock";
import { LimitNotice, UsageMeter, UsageWatch } from "@/components/usage/usage";
import { EmailWatch } from "@/components/outbox/email-watch";
import { useAccount, useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { cn } from "@/lib/utils";

// PLT-01 app shell: top bar, left nav, guard, focus on route change (ACC-01), toasts (NOT-01), Judge tools.

const NAV = [
  { href: "/dictate", label: "Dictate" },
  { href: "/history", label: "History" },
  { href: "/settings", label: "Settings" },
  { href: "/billing", label: "Plan and billing" },
  { href: "/team", label: "Team", teamOnly: true },
  { href: "/help", label: "Help" },
  { href: "/outbox", label: "Outbox (demo)" },
  { href: "/download", label: "Get the apps" },
  { href: "/integrations", label: "Integrations" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const account = useAccount();
  const router = useRouter();
  const pathname = usePathname();
  const firstPath = useRef(true);
  const online = useOnline();
  const outage = useSpeechOutage();
  const clock = useNow();

  // signed out: back to sign in
  useEffect(() => {
    if (hydrated && !account) router.replace("/login");
  }, [hydrated, account, router]);

  // a toast handed over from a page outside the shell (onboarding)
  const flash = useAppStore((s) => s.flash);
  const setFlash = useAppStore((s) => s.setFlash);
  useEffect(() => {
    if (!hydrated || !account || !flash) return;
    notify.success(flash);
    setFlash(null);
  }, [hydrated, account, flash, setFlash]);

  // after a route change, focus moves to the new page's h1 (the first load keeps the skip link first).
  // Only a route change: an account update (a click in a mock field) must not pull focus away.
  const signedIn = !!account;
  useEffect(() => {
    if (!hydrated || !signedIn) return;
    if (firstPath.current) return void (firstPath.current = false);
    const h1 = document.querySelector<HTMLElement>("main h1");
    if (!h1) return;
    h1.tabIndex = -1;
    h1.focus({ preventScroll: false });
  }, [pathname, hydrated, signedIn]);

  // until the store has read localStorage the server and the first client render show the same empty frame
  if (!hydrated || !account) {
    return (
      <div className="min-h-dvh bg-sky" aria-busy="true">
        <p className="sr-only">Loading</p>
      </div>
    );
  }

  // Team shows for Pro and trial users, and for anyone already on a team
  const teamOn = !!account.team || hasPro(account.billing, clock);
  const items = NAV.filter((n) => !n.teamOnly || teamOn);
  const current = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-dvh bg-sky">
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-sky focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-30 h-16 border-b border-line bg-sky">
        <div className="flex h-full items-center justify-between gap-4 px-4 sm:px-6">
          <Logo href="/dictate" />
          <div className="flex items-center gap-3">
            {/* LIM-02 the weekly word meter */}
            <UsageMeter />
            <PlanBadge />
            <AccountMenu />
          </div>
        </div>
      </header>

      <nav
        aria-label="App"
        className="fixed inset-x-0 top-16 z-20 flex gap-1 overflow-x-auto border-b border-line bg-sky px-3 py-2 md:inset-x-auto md:bottom-0 md:left-0 md:w-56 md:flex-col md:overflow-visible md:border-r md:border-b-0 md:px-3 md:py-6"
      >
        {items.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={current(n.href) ? "page" : undefined}
            className={cn(
              "flex min-h-11 shrink-0 items-center rounded-xl px-3 text-sm whitespace-nowrap transition-colors duration-150",
              current(n.href) ? "bg-ink font-medium text-sky" : "text-muted-foreground hover:bg-surface hover:text-ink"
            )}
          >
            {n.label}
          </Link>
        ))}
      </nav>

      <main id="main" className={cn("px-4 pb-28 sm:px-8 md:ml-56", online && !outage ? "pt-36 md:pt-28" : "pt-48 md:pt-40")}>
        {/* PLT-04: a slim notice while offline */}
        {!online && (
          <p
            role="status"
            className="fixed inset-x-0 top-[7.5rem] z-20 flex min-h-11 items-center justify-center bg-[#f6e3c6] px-4 text-center text-sm font-medium text-ink md:top-16 md:left-56"
          >
            Offline. Recording still works, and we&apos;ll retry when you&apos;re back.
          </p>
        )}
        {/* SUP-04: offline wins, so there is never a second banner */}
        {online && outage && (
          <p
            role="status"
            className="fixed inset-x-0 top-[7.5rem] z-20 flex min-h-11 items-center justify-center bg-[#f6e3c6] px-4 text-center text-sm font-medium text-ink md:top-16 md:left-56"
          >
            Our speech provider is down. Your audio is kept on this device and will be sent when it&apos;s back.
          </p>
        )}
        <PastDueBanner />
        <FairUseNotice />
        <LimitNotice />
        {children}
      </main>
      <RetryQueue />
      <BillingWatch />
      <UsageWatch />
      <CheckoutDialog />

      <JudgeTools />
      <Toaster />
      <Announcer />
      <EmailWatch />
      <MotionPrefs />
    </div>
  );
}
