"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { now, useNow } from "@/lib/clock";
import { dueEmails } from "@/lib/emails";
import { BILLING_EMAILS, EMAIL_LABEL, type EmailDraft } from "@/lib/mock/emails";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore, type AccountState, type Email } from "@/lib/store";

// NOT-02: watches the account and puts each due email in the outbox once. Billing emails always go; the others
// follow the Notifications settings (NOT-04). A short toast links to the outbox.

const allowed = (a: AccountState, d: EmailDraft) =>
  BILLING_EMAILS.includes(d.type) || (a.settings.notify?.emails[d.type as "welcome" | "trialEnding" | "summary"] ?? true);

export function useSendEmail() {
  const patchAccount = useAppStore((s) => s.patchAccount);
  const router = useRouter();
  return (drafts: EmailDraft[], keys?: string[], planSig?: string) => {
    const a = useAppStore.getState().session ? useAppStore.getState().accounts[useAppStore.getState().session!] : null;
    if (!a) return [];
    const ok = drafts.filter((d) => allowed(a, d));
    const t = now().toISOString();
    const emails: Email[] = ok.map((d, i) => ({ ...d, id: `mail-${Date.now()}-${i}`, at: t, read: false }));
    patchAccount((x) => ({ mail: { emails: [...emails.reverse(), ...x.mail.emails], keys: keys ?? x.mail.keys, planSig: planSig ?? x.mail.planSig } }));
    for (const e of emails)
      notify.info(`Email sent: ${EMAIL_LABEL[e.type]}`, { description: e.subject, action: { label: "Open outbox", onClick: () => router.push(`/outbox#${e.id}`) } });
    return emails;
  };
}

export function EmailWatch() {
  const account = useAccount();
  const clock = useNow();
  const send = useSendEmail();
  useEffect(() => {
    // read the live store, not this render's copy, so a second run (React runs effects twice in development)
    // sees the keys the first one saved and sends nothing again
    const st = useAppStore.getState();
    const a = st.session ? st.accounts[st.session] : null;
    if (!a) return;
    const r = dueEmails(
      {
        email: a.email,
        billing: a.billing,
        history: a.history,
        teamLines: a.team?.members.find((m) => m.you)?.role === "owner" ? a.team.sub.lines : [],
        seededAt: a.seededAt,
        sentKeys: a.mail.keys,
        planSig: a.mail.planSig,
      },
      now()
    );
    if (!r.emails.length && r.planSig === a.mail.planSig) return;
    send(r.emails, r.keys, r.planSig);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.billing, account?.team?.sub.lines, account?.mail.keys, clock.toDateString(), account?.email]);
  return null;
}
