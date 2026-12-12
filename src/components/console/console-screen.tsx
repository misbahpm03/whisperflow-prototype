"use client";

import { useId, useMemo, useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { field } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { daysLeft, extendTrial, money, planName, refund } from "@/lib/billing";
import { now, useNow } from "@/lib/clock";
import { ACCOUNTS } from "@/lib/mock/accounts";
import { seedConsoleUsers, type ConsoleUser } from "@/lib/mock/console";
import { notify } from "@/lib/notify";
import { seedAccount, useAppStore, type AccountState } from "@/lib/store";
import { weeklyWords } from "@/lib/usage";
import { cn } from "@/lib/utils";

// ADM-05: an internal support console. Plan, usage, error codes and payments only. Never any dictated text,
// history text or dictionary terms. Every action needs a reason and goes into the audit log.

const NAMES: Record<string, string> = { "demo@whisperflow.app": "Demo user", "pro@whisperflow.app": "Sam Okafor" };
const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** A demo account, read live from the store, in the console's shape (no content). */
function fromAccount(a: AccountState, t: Date): ConsoleUser & { live: true } {
  const errors = [
    ...a.history.filter((h) => h.status === "needs retry" || h.status === "offline" || h.status === "will retry").map((h) => ({ code: "INS-RETRY", at: h.at })),
    ...a.history.filter((h) => h.status === "not inserted").map((h) => ({ code: "INS-NO-FIELD", at: h.at })),
    ...a.billing.payments.filter((p) => p.status === "failed").map((p) => ({ code: "BIL-RENEWAL-FAILED", at: p.at })),
  ].sort((x, y) => y.at.localeCompare(x.at));
  return {
    key: a.email,
    name: NAMES[a.email] ?? a.email,
    email: a.email,
    plan: planName(a.billing, t),
    trialEnd: a.billing.status === "trialing" ? a.billing.trialEnd : null,
    weeklyWords: weeklyWords(a.history, a.usage, t),
    totalEntries: a.history.length,
    lastActive: a.history[0]?.at ?? a.seededAt,
    errors,
    payments: a.billing.payments.filter((p) => p.kind === "payment" && p.status !== "failed").map((p) => ({ id: p.id, at: p.at, description: p.description, cents: p.cents, status: p.status === "refunded" ? "refunded" : "paid" })),
    live: true,
  };
}

type Action = { kind: "trial" | "refund"; user: ConsoleUser & { live?: boolean }; paymentId?: string };

export function ConsoleScreen() {
  const clock = useNow();
  const accounts = useAppStore((s) => s.accounts);
  const support = useAppStore((s) => s.support);
  const session = useAppStore((s) => s.session);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [said, setSaid] = useState("");
  const ids = { q: useId() };

  const users = useMemo(() => {
    const live = ACCOUNTS.map((d) => fromAccount(accounts[d.email] ?? seedAccount(d.email), clock));
    const seeded = seedConsoleUsers(clock).map((u) => {
      const o = support.overrides[u.key] ?? {};
      return {
        ...u,
        trialEnd: o.trialEnd ?? u.trialEnd,
        payments: u.payments.map((p) => (o.refunded?.includes(p.id) ? { ...p, status: "refunded" as const } : p)),
      };
    });
    return [...live, ...seeded] as (ConsoleUser & { live?: boolean })[];
  }, [accounts, support, clock]);

  const q = query.trim().toLowerCase();
  const found = q ? users.filter((u) => u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)) : users;
  const user = users.find((u) => u.key === open) ?? null;
  const trialText = (u: ConsoleUser) => (u.trialEnd ? `Trial, ${daysLeft(u.trialEnd, clock)} days left` : "No trial running");

  return (
    <div className="max-w-5xl space-y-6">
      <p role="note" className="rounded-xl bg-ink px-4 py-3 text-sm font-medium text-sky">
        Internal tool for the WhisperFlow support team. No access to anyone&apos;s dictated text.
      </p>
      <h1 className="font-serif text-4xl text-ink">Support console</h1>

      <section aria-labelledby="console-users" className="rounded-2xl bg-surface p-5 ring-1 ring-line">
        <h2 id="console-users" className="font-serif text-2xl text-ink">
          Users
        </h2>
        <div className="mt-3 max-w-md">
          <label htmlFor={ids.q} className="text-sm font-medium text-ink">
            Search by email or name
          </label>
          <input id={ids.q} type="search" value={query} onChange={(e) => setQuery(e.target.value)} className={cn(field, "mt-1.5")} />
        </div>
        <p aria-live="polite" className="mt-2 text-sm text-muted-foreground">
          {found.length} {found.length === 1 ? "user" : "users"}
        </p>
        <div className="relative mt-2 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-sm">
            <caption className="sr-only">Users matching the search</caption>
            <thead className="border-y border-line bg-sky/60 text-left text-ink">
              <tr>
                {["Name", "Email", "Plan", "Trial", "Words this week", "Last active", ""].map((h, i) => (
                  <th key={i} scope="col" className="px-3 py-2 font-medium">
                    {h || <span className="sr-only">Open</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-ink">
              {found.map((u) => (
                <tr key={u.key} className={cn(open === u.key && "bg-amber-soft/30")}>
                  <th scope="row" className="px-3 py-2 text-left font-medium">
                    {u.name}
                    {u.live && <span className="ml-1.5 text-xs text-muted-foreground">(demo account)</span>}
                  </th>
                  <td className="px-3 py-2">{u.email}</td>
                  <td className="px-3 py-2">{u.plan}</td>
                  <td className="px-3 py-2">{trialText(u)}</td>
                  <td className="px-3 py-2 font-mono tabular-nums">{u.weeklyWords.toLocaleString("en-US")}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{when(u.lastActive)}</td>
                  <td className="px-3 py-2">
                    <button type="button" className="m-link min-h-11 text-ink" aria-label={`Open ${u.name}`} onClick={() => setOpen(u.key)}>
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {user && (
        <section aria-labelledby="console-user" className="space-y-4 rounded-2xl bg-surface p-5 ring-1 ring-line">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="console-user" className="font-serif text-2xl text-ink">
              {user.name}
            </h2>
            <span className="text-sm text-muted-foreground">{user.email}</span>
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-4">
            {[
              ["Plan", user.plan],
              ["Trial", trialText(user)],
              ["Words this week", user.weeklyWords.toLocaleString("en-US")],
              ["History entries", user.totalEntries.toLocaleString("en-US")],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-sky px-3 py-2">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-0.5 font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="rounded-xl border border-dashed border-[var(--line-strong)] px-4 py-3 text-sm text-muted-foreground">
            Dictations, history text and dictionary terms: content is never visible here.
          </p>
          {user.trialEnd && (
            <Button type="button" variant="quiet" className="h-11 px-5" onClick={() => setAction({ kind: "trial", user })}>
              Extend trial by 7 days
            </Button>
          )}

          <h3 className="font-semibold text-ink">Recent errors</h3>
          {user.errors.length ? (
            <table className="w-full max-w-md text-sm">
              <caption className="sr-only">Recent errors, codes and times only</caption>
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th scope="col" className="py-1 font-medium">
                    Code
                  </th>
                  <th scope="col" className="py-1 font-medium">
                    When
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-ink">
                {user.errors.slice(0, 8).map((e, i) => (
                  <tr key={i}>
                    <td className="py-1.5 font-mono text-xs">{e.code}</td>
                    <td className="py-1.5">{when(e.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-sm text-muted-foreground">No errors.</p>
          )}

          <h3 className="font-semibold text-ink">Payments</h3>
          {user.payments.length ? (
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[36rem] text-sm">
                <caption className="sr-only">Payments</caption>
                <thead className="text-left text-muted-foreground">
                  <tr>
                    {["Date", "Description", "Amount", "Status", ""].map((h, i) => (
                      <th key={i} scope="col" className="py-1 pr-3 font-medium">
                        {h || <span className="sr-only">Action</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-ink">
                  {user.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-1.5 pr-3 whitespace-nowrap">{when(p.at)}</td>
                      <td className="py-1.5 pr-3">{p.description}</td>
                      <td className="py-1.5 pr-3 font-mono tabular-nums">{money(p.cents)}</td>
                      <td className="py-1.5 pr-3">{p.status === "paid" ? "Paid" : "Refunded"}</td>
                      <td className="py-1.5">
                        {p.status === "paid" && (
                          <button
                            type="button"
                            className="m-link min-h-11 text-ink"
                            aria-label={`Issue refund for ${p.description}, ${money(p.cents)}`}
                            onClick={() => setAction({ kind: "refund", user, paymentId: p.id })}
                          >
                            Issue refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No payments.</p>
          )}
        </section>
      )}

      <section aria-labelledby="console-audit" className="rounded-2xl bg-surface p-5 ring-1 ring-line">
        <h2 id="console-audit" className="font-serif text-2xl text-ink">
          Audit log
        </h2>
        {support.audit.length ? (
          <div className="relative mt-3 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm">
              <caption className="sr-only">Every support action, newest first</caption>
              <thead className="text-left text-muted-foreground">
                <tr>
                  {["When", "Who", "What", "User", "Reason"].map((h) => (
                    <th key={h} scope="col" className="py-1 pr-3 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-ink">
                {support.audit.map((a) => (
                  <tr key={a.id}>
                    <td className="py-1.5 pr-3 whitespace-nowrap">{when(a.at)}</td>
                    <td className="py-1.5 pr-3">{a.who}</td>
                    <td className="py-1.5 pr-3">{a.action}</td>
                    <td className="py-1.5 pr-3">{a.target}</td>
                    <td className="py-1.5 pr-3">{a.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No actions yet.</p>
        )}
      </section>

      <ActionDialog action={action} agent={session ?? "support"} onClose={() => setAction(null)} onSay={setSaid} />
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  );
}

function ActionDialog({ action, agent, onClose, onSay }: { action: Action | null; agent: string; onClose: () => void; onSay: (s: string) => void }) {
  const patchAccountByEmail = useAppStore((s) => s.patchAccountByEmail);
  const setSupport = useAppStore((s) => s.setSupport);
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const id = useId();
  if (!action) return null;
  const { user } = action;
  const payment = user.payments.find((p) => p.id === action.paymentId);
  const title = action.kind === "trial" ? `Extend ${user.name}'s trial by 7 days?` : `Refund ${payment ? money(payment.cents) : ""} to ${user.name}?`;
  const what = action.kind === "trial" ? "Extended trial by 7 days" : `Support refund: ${payment?.description} (${payment ? money(payment.cents) : ""})`;

  const run = () => {
    if (!reason.trim()) return setError(true);
    const t = now();
    if (action.kind === "trial") {
      if (user.live) patchAccountByEmail(user.email, (a) => ({ billing: extendTrial(a.billing, 7) }));
      else
        setSupport((s) => ({
          ...s,
          overrides: { ...s.overrides, [user.key]: { ...s.overrides[user.key], trialEnd: new Date(new Date(user.trialEnd!).getTime() + 7 * 864e5).toISOString() } },
        }));
    } else {
      // the demo accounts go through the same refund as BIL-08, marked as a support refund
      if (user.live) patchAccountByEmail(user.email, (a) => ({ billing: refund(a.billing, t, { paymentId: action.paymentId, support: true }) }));
      else
        setSupport((s) => ({
          ...s,
          overrides: { ...s.overrides, [user.key]: { ...s.overrides[user.key], refunded: [...(s.overrides[user.key]?.refunded ?? []), action.paymentId!] } },
        }));
    }
    setSupport((s) => ({
      ...s,
      audit: [{ id: `audit-${t.getTime()}`, at: t.toISOString(), who: `Support agent (${agent})`, action: what, target: user.email, reason: reason.trim() }, ...s.audit],
    }));
    onSay(`${what} for ${user.name}. Logged.`);
    notify.success(action.kind === "trial" ? "Trial extended" : "Refund issued", { description: `${user.name}. Logged in the audit log.` });
    setReason("");
    setError(false);
    onClose();
  };

  return (
    <AlertDialog open onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle className="font-serif text-2xl text-ink">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            {action.kind === "trial"
              ? "Their Pro trial gets 7 more days."
              : "This works outside the 14-day self-serve window. Their plan moves to Free, as with any first refund."}{" "}
            A reason is required and goes into the audit log.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            run();
          }}
        >
          <label htmlFor={id} className="text-sm font-medium text-ink">
            Reason
          </label>
          <textarea
            id={id}
            rows={2}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError(false);
            }}
            aria-invalid={error}
            aria-describedby={error ? `${id}-e` : undefined}
            className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 py-2 text-ink"
          />
          {error && (
            <p id={`${id}-e`} role="alert" className="mt-1 text-sm font-medium text-[#8f1c15]">
              Add a reason first.
            </p>
          )}
          <AlertDialogFooter className="mt-4 gap-3">
            <AlertDialogCancel variant="quiet" size="lg">
              Cancel
            </AlertDialogCancel>
            <Button type="submit" size="lg">
              {action.kind === "trial" ? "Extend trial" : "Issue refund"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
