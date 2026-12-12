"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { WaveLine } from "@/components/wave-line";
import { ACCOUNTS, DEMO_PASSWORD, findAccount } from "@/lib/mock/accounts";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { notify } from "@/lib/notify";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

// ONB-01 in the prototype: fixed demo credentials, plus the magic-link option that shows "Check your inbox".
type Mode = "password" | "link" | "inbox";

const field =
  "h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-4 text-base text-ink placeholder:text-muted-foreground aria-invalid:border-[#8f1c15]";

// step 7: a first sign-in goes to onboarding
const landing = (email: string) => (useAppStore.getState().accounts[email]?.onboardingDone ? "/dictate" : "/welcome");

export function LoginScreen() {
  const router = useRouter();
  const hydrated = useHydrated();
  const session = useAppStore((s) => s.session);
  const signIn = useAppStore((s) => s.signIn);

  const [mode, setMode] = useState<Mode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<{ field: "email" | "password"; text: string } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstMode = useRef(true);
  const ids = { email: useId(), password: useId(), error: useId() };

  // a message handed over on sign-out or account deletion (PRV-05, PRV-07)
  const flash = useAppStore((s) => s.flash);
  useEffect(() => {
    if (!hydrated || !flash) return;
    notify.success(flash);
    useAppStore.getState().setFlash(null);
  }, [hydrated, flash]);

  // already signed in: straight into the app
  useEffect(() => {
    if (hydrated && session) router.replace(landing(session));
  }, [hydrated, session, router]);

  // each state change moves focus to its heading, so a keyboard or screen reader user knows where they are
  useEffect(() => {
    if (firstMode.current) return void (firstMode.current = false);
    headingRef.current?.focus();
  }, [mode]);

  const go = (to: Mode) => {
    setError(null);
    setMode(to);
  };

  const submitPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return setError({ field: "email", text: "Enter your email." });
    const account = findAccount(email);
    if (!account) return setError({ field: "email", text: "We don't know this email. Use one of the demo accounts on this page." });
    if (password !== DEMO_PASSWORD) return setError({ field: "password", text: "That password is wrong. Both demo accounts use the password on this page." });
    signIn(account.email);
    router.push(landing(account.email));
  };

  const submitLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return setError({ field: "email", text: "Enter your email." });
    if (!findAccount(email)) return setError({ field: "email", text: "We don't know this email. Use one of the demo accounts on this page." });
    go("inbox");
  };

  const openDemoLink = () => {
    const account = findAccount(email);
    if (account && signIn(account.email)) router.push(landing(account.email));
  };

  const fill = (address: string) => {
    setEmail(address);
    if (mode === "password") setPassword(DEMO_PASSWORD);
    setError(null);
  };

  const errorFor = (f: "email" | "password") => (error?.field === f ? { "aria-invalid": true, "aria-describedby": ids.error } : {});

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      <WaveLine animated={false} className="pointer-events-none absolute top-1/2 left-0 h-48 -translate-y-1/2 opacity-60" />
      <header className="wrap relative flex h-[72px] items-center">
        <Logo />
      </header>

      <main id="main" className="wrap relative flex flex-1 items-start justify-center pt-6 pb-16 md:pt-12">
        <div className="grid w-full max-w-4xl gap-6 md:grid-cols-[1.1fr_1fr]">
          <Card className="gap-0 px-6 py-8 sm:px-8">
            {mode === "inbox" ? (
              <div>
                <h1 ref={headingRef} tabIndex={-1} className="font-serif text-3xl text-ink outline-none">
                  Check your inbox
                </h1>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  We sent a sign-in link to <span className="font-medium text-ink">{findAccount(email)?.email}</span>. In
                  this prototype no email is sent, so open the demo link here.
                </p>
                <Button size="lg" className="mt-6 w-full" onClick={openDemoLink}>
                  Open demo link
                </Button>
                <button type="button" onClick={() => go("link")} className="m-link mt-5 min-h-11 text-sm text-ink">
                  Use a different email
                </button>
              </div>
            ) : (
              <div>
                <h1 ref={headingRef} tabIndex={-1} className="font-serif text-3xl text-ink outline-none">
                  {mode === "password" ? "Sign in" : "Get a sign-in link"}
                </h1>
                <p className="mt-2 text-muted-foreground">
                  {mode === "password" ? "Use one of the two demo accounts." : "We email you a link. No password needed."}
                </p>

                <form noValidate onSubmit={mode === "password" ? submitPassword : submitLink} className="mt-6 space-y-4">
                  <div>
                    <label htmlFor={ids.email} className="mb-1.5 block text-sm font-medium text-ink">
                      Email
                    </label>
                    <input
                      id={ids.email}
                      type="email"
                      autoComplete="username"
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={field}
                      {...errorFor("email")}
                    />
                  </div>
                  {mode === "password" && (
                    <div>
                      <label htmlFor={ids.password} className="mb-1.5 block text-sm font-medium text-ink">
                        Password
                      </label>
                      <input
                        id={ids.password}
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className={field}
                        {...errorFor("password")}
                      />
                    </div>
                  )}
                  <p id={ids.error} role="alert" className={cn("text-sm font-medium text-[#8f1c15]", !error && "sr-only")}>
                    {error?.text}
                  </p>
                  <Button type="submit" size="lg" className="w-full">
                    {mode === "password" ? "Sign in" : "Email me the link"}
                  </Button>
                </form>

                <button
                  type="button"
                  onClick={() => go(mode === "password" ? "link" : "password")}
                  className="m-link mt-5 min-h-11 text-sm text-ink"
                >
                  {mode === "password" ? "Email me a sign-in link" : "Sign in with a password"}
                </button>
              </div>
            )}
            <p className="mt-5 border-t border-line pt-4 text-sm text-ink">
              New here?{" "}
              <Link href="/guide" className="m-link font-medium">
                See where to click
              </Link>
            </p>
          </Card>

          {/* the two demo accounts, from docs/prototype-scope.md section 2 */}
          <section aria-labelledby="demo-accounts" className="rounded-2xl bg-surface/70 p-6 ring-1 ring-line sm:p-8">
            <h2 id="demo-accounts" className="wf-eyebrow text-muted-foreground">
              Demo accounts
            </h2>
            <p className="mt-3 text-sm text-ink">
              Both use the password <code className="rounded-md bg-[#e3ecf6] px-1.5 py-0.5 font-mono text-[13px]">{DEMO_PASSWORD}</code>
            </p>
            <ul className="mt-5 space-y-5">
              {ACCOUNTS.map((a) => (
                <li key={a.email}>
                  <p className="font-mono text-[15px] text-ink">{a.email}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    <span className="font-semibold text-ink">{a.label}.</span> {a.shows}
                  </p>
                  {mode !== "inbox" && (
                    <button type="button" onClick={() => fill(a.email)} className="m-link mt-1 min-h-11 text-sm text-ink">
                      Fill in {a.label.toLowerCase().startsWith("free") ? "the Free user" : "the Pro user"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <Toaster />
    </div>
  );
}
