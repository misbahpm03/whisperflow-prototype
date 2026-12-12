"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EMAIL_LABEL } from "@/lib/mock/emails";
import { useAccount, useAppStore, type Email } from "@/lib/store";
import { cn } from "@/lib/utils";

// NOT-02: the emails WhisperFlow would send, rendered as simple HTML emails. Nothing is really sent.

const when = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function EmailView({ e }: { e: Email }) {
  const b = e.body;
  return (
    <article aria-labelledby="email-subject" className="rounded-2xl bg-[#fbfdff] ring-1 ring-line">
      <header className="border-b border-line px-6 py-4">
        <p className="text-xs text-muted-foreground">
          From WhisperFlow &lt;hello@whisperflow.example&gt; · {when(e.at)} · {EMAIL_LABEL[e.type]}
        </p>
        <h2 id="email-subject" className="mt-1 font-serif text-2xl text-ink">
          {e.subject}
        </h2>
      </header>
      <div className="space-y-4 px-6 py-5 text-ink">
        <p>{b.greeting}</p>
        {b.paragraphs.map((p) => (
          <p key={p} className="leading-relaxed">
            {p}
          </p>
        ))}
        {b.rows && (
          <table className="w-full max-w-md text-sm">
            <tbody className="divide-y divide-line">
              {b.rows.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row" className="py-2 pr-4 text-left font-normal text-muted-foreground">
                    {k}
                  </th>
                  <td className="py-2 text-right font-medium tabular-nums">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {b.buttons && (
          <div className="flex flex-wrap gap-3">
            {b.buttons.map((x, i) => (
              <Link
                key={x.label}
                href={x.href}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold",
                  i === 0 ? "bg-amber text-[#fff8ef]" : "border border-[var(--line-strong)] text-ink"
                )}
              >
                {x.label}
              </Link>
            ))}
          </div>
        )}
        <p className="text-sm text-muted-foreground">The WhisperFlow team</p>
        {b.footnote && <p className="border-t border-line pt-3 text-xs text-muted-foreground">{b.footnote}</p>}
      </div>
    </article>
  );
}

export function OutboxScreen() {
  const account = useAccount();
  const patchAccount = useAppStore((s) => s.patchAccount);
  const [open, setOpen] = useState<string | null>(null);

  // a link like /outbox#mail-… opens that email
  useEffect(() => {
    const read = () => location.hash.length > 1 && setOpen(location.hash.slice(1));
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const emails = account?.mail.emails ?? [];
  const selected = emails.find((e) => e.id === open) ?? emails[0] ?? null;
  useEffect(() => {
    if (selected && !selected.read) patchAccount((a) => ({ mail: { ...a.mail, emails: a.mail.emails.map((e) => (e.id === selected.id ? { ...e, read: true } : e)) } }));
  }, [selected, patchAccount]);
  if (!account) return null;

  return (
    <div className="max-w-6xl">
      <h1 className="font-serif text-4xl text-ink">Outbox</h1>
      <p className="mt-2 rounded-xl bg-[#f6e3c6] px-4 py-2 text-sm font-medium text-ink">Emails WhisperFlow would send. Nothing is really sent.</p>
      {emails.length === 0 ? (
        <p className="mt-6 text-muted-foreground">No emails yet.</p>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[20rem_1fr]">
          <ul aria-label="Emails, newest first" className="space-y-2">
            {emails.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  aria-current={selected?.id === e.id ? "true" : undefined}
                  onClick={() => setOpen(e.id)}
                  className={cn("flex min-h-14 w-full items-start gap-3 rounded-xl px-3 py-2 text-left ring-1", selected?.id === e.id ? "bg-surface ring-amber" : "bg-surface/60 ring-line hover:bg-surface")}
                >
                  <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", e.read ? "bg-transparent" : "bg-amber")} />
                  <span className="min-w-0">
                    <span className={cn("block truncate text-sm text-ink", !e.read && "font-semibold")}>{e.subject}</span>
                    <span className="block text-xs text-muted-foreground">
                      {when(e.at)}
                      {!e.read && <span className="sr-only">, unread</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {selected && <EmailView e={selected} />}
        </div>
      )}
    </div>
  );
}
