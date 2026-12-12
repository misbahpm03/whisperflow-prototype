"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { planName } from "@/lib/billing";
import { now } from "@/lib/clock";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";

import { APP_VERSION } from "@/lib/diagnostics";
import { bundleFor } from "@/components/app/diagnostics";

function browserName(ua: string) {
  if (/Edg\//.test(ua)) return "Edge";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Chrome\//.test(ua)) return "Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "Unknown browser";
}

/** SUP-01 contact form: the message plus plan and diagnostics, never dictated text. Saved in this browser. */
export function ContactForm() {
  const account = useAccount();
  const addContactMessage = useAppStore((s) => s.addContactMessage);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [browser, setBrowser] = useState("this browser");
  const [withDiag, setWithDiag] = useState(false);
  const ids = { msg: useId(), err: useId(), att: useId() };

  useEffect(() => setBrowser(browserName(navigator.userAgent)), []);

  if (!account) return null;
  const sent = account.contactMessages.length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return setError("Write a message first.");
    addContactMessage({
      message: message.trim(),
      plan: planName(account.billing, now()) === "Free" ? "free" : "pro",
      browser,
      appVersion: APP_VERSION,
      // SUP-02: the same bundle as Send diagnostics, never with content
      diagnostics: withDiag ? bundleFor(account, false) : undefined,
    });
    setWithDiag(false);
    setMessage("");
    setError("");
    notify.success("Message sent", { description: "In this prototype it is saved in your browser. Nothing leaves your device." });
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor={ids.msg} className="mb-1.5 block text-sm font-medium text-ink">
          Your message
        </label>
        <textarea
          id={ids.msg}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${ids.att}${error ? ` ${ids.err}` : ""}`}
          className="w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-4 py-3 text-base text-ink aria-invalid:border-[#8f1c15]"
        />
        <p id={ids.err} role="alert" className={error ? "mt-1.5 text-sm font-medium text-[#8f1c15]" : "sr-only"}>
          {error}
        </p>
      </div>

      <div id={ids.att} className="rounded-xl bg-sky px-4 py-3 text-sm text-ink">
        <p className="wf-eyebrow text-[11px] text-muted-foreground">Sent with your message</p>
        <ul className="mt-2 space-y-1">
          <li>Plan: {planName(account.billing, now())}</li>
          <li>Browser: {browser}</li>
          <li>App version: {APP_VERSION}</li>
          <li className="font-medium">No dictated text and no audio.</li>
        </ul>
        <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" checked={withDiag} onChange={(e) => setWithDiag(e.target.checked)} className="size-4 accent-[var(--wf-amber)]" />
          Include diagnostics (settings and the last 20 events, no text)
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg">
          Send
        </Button>
        {sent > 0 && (
          <p className="text-sm text-muted-foreground">
            {sent} {sent === 1 ? "message" : "messages"} sent from this account.
          </p>
        )}
      </div>
      {/* SUP-03: your "meaning changed" reports */}
      <p className="text-sm text-muted-foreground">
        {account.reports.length === 0
          ? "You haven't reported a result yet. Use Report on a result or a History entry when clean-up gets it wrong."
          : `You've reported ${account.reports.length} ${account.reports.length === 1 ? "result" : "results"}. Thank you.`}
      </p>
    </form>
  );
}
