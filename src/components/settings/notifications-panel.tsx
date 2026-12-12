"use client";

import { Locked, Panel, saved, Switch } from "@/components/settings/parts";
import { useAccount, useAppStore, type ToastKind } from "@/lib/store";

// NOT-04: each email and toast type on or off. Billing emails and error toasts always stay on.

const EMAILS: { k: "welcome" | "trialEnding" | "summary"; label: string; note: string }[] = [
  { k: "welcome", label: "Welcome email", note: "When you first sign in." },
  { k: "trialEnding", label: "Trial ends in 3 days", note: "On day 11 of a Pro trial." },
  { k: "summary", label: "Trial and weekly summary", note: "Words dictated, minutes saved, prompts sent and meaning guard saves." },
];
const BILLING = ["Payment failed", "Receipts", "Plan changed"];
const TOASTS: { k: ToastKind; label: string; note: string }[] = [
  { k: "inserted", label: "Inserted", note: "After a dictation lands in an app." },
  { k: "saved", label: "Saved to History", note: "When there was nowhere to insert." },
  { k: "warnings", label: "Weekly limit warnings", note: "At 80% and 95% of the free words. When off, the warning shows on the page instead." },
  { k: "retry", label: "Offline and retry", note: "When a dictation is saved to send later, and when it arrives." },
  { k: "sent", label: "Sent", note: "When Shift sends a message after inserting it." },
];

export function NotificationsPanel() {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const n = account!.settings.notify;
  return (
    <div className="space-y-6">
      <Panel title="Emails" intro="In this prototype, emails go to the Outbox (demo) page instead of your inbox.">
        <div className="divide-y divide-line">
          {EMAILS.map((e) => (
            <Switch
              key={e.k}
              label={e.label}
              note={e.note}
              checked={n.emails[e.k]}
              onChange={(on) => {
                updateSettings((s) => ({ notify: { ...s.notify, emails: { ...s.notify.emails, [e.k]: on } } }));
                saved(`${e.label}: ${on ? "on" : "off"}.`);
              }}
            />
          ))}
          {BILLING.map((label) => (
            <div key={label}>
              <Locked label={label} value="On" team={null} />
              <p className="-mt-2 pb-3 text-sm text-muted-foreground">Billing emails always stay on.</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Notices on screen" intro="Short notices in the corner. Error notices always show, with a link to fix the problem.">
        <div className="divide-y divide-line">
          {TOASTS.map((t) => (
            <Switch
              key={t.k}
              label={t.label}
              note={t.note}
              checked={n.toasts[t.k]}
              onChange={(on) => {
                updateSettings((s) => ({ notify: { ...s.notify, toasts: { ...s.notify.toasts, [t.k]: on } } }));
                saved(`${t.label} notices: ${on ? "on" : "off"}.`);
              }}
            />
          ))}
        </div>
      </Panel>
    </div>
  );
}
