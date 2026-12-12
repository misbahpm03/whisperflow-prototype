"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/store/hydration";
import { cn } from "@/lib/utils";

// The shared waitlist form for the placeholder pages. Saved in this browser; nothing is sent anywhere.
export function WaitlistForm({ platform }: { platform: string }) {
  const hydrated = useHydrated();
  const session = useAppStore((s) => s.session);
  const joinWaitlist = useAppStore((s) => s.joinWaitlist);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const id = useId();

  // prefilled with the signed-in email, still editable
  useEffect(() => {
    if (hydrated && session) setEmail((e) => e || session);
  }, [hydrated, session]);

  return (
    <form
      noValidate
      className="rounded-2xl bg-surface p-5 ring-1 ring-line"
      onSubmit={(e) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setMsg({ ok: false, text: "Enter an email address, like you@example.com." });
        const added = joinWaitlist({ email, platform });
        setMsg(added ? { ok: true, text: `You're on the list for ${platform}.` } : { ok: true, text: "You're already on the list." });
      }}
    >
      <h2 className="font-serif text-xl text-ink">Tell me when it&apos;s ready</h2>
      <p className="mt-1 text-sm text-muted-foreground">We&apos;ll note your email for {platform}. In this prototype nothing is sent anywhere.</p>
      <input type="hidden" name="platform" value={platform} />
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div className="min-w-60 flex-1">
          <label htmlFor={id} className="text-sm font-medium text-ink">
            Email
          </label>
          <input
            id={id}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setMsg(null);
            }}
            aria-invalid={msg ? !msg.ok : undefined}
            aria-describedby={msg ? `${id}-m` : undefined}
            className="mt-1.5 h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 text-ink aria-invalid:border-[#8f1c15]"
          />
        </div>
        <Button type="submit" className="h-12 px-5">
          Join the waitlist
        </Button>
      </div>
      {msg && (
        <p id={`${id}-m`} role={msg.ok ? "status" : "alert"} className={cn("mt-2 text-sm font-medium", msg.ok ? "text-success" : "text-[#8f1c15]")}>
          {msg.text}
        </p>
      )}
    </form>
  );
}
