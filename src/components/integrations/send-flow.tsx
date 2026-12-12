"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ConfirmCard } from "@/components/dictate/confirm-card";
import { field } from "@/components/settings/parts";
import { now } from "@/lib/clock";
import { nextTicketId, ticketFromText, type Command } from "@/lib/integrations";
import { CHANNELS } from "@/lib/mock/integrations";
import { notify } from "@/lib/notify";
import { useAppStore, type AccountState } from "@/lib/store";
import { cn } from "@/lib/utils";

// INT-02 and INT-03: a voice command (or the Send to menu) becomes a confirm card, then a post or a ticket.

export type Pending =
  | { kind: "post"; channel: string; text: string; entryId: string | null }
  | { kind: "ticket"; title: string; description: string; entryId: string | null }
  | { kind: "error"; title: string; message: string; connect?: boolean };

/** Check the connection and the channel, then build what the confirm card shows. */
export function prepare(cmd: Command, text: string, entryId: string | null, account: AccountState): Pending {
  if (!cmd) return { kind: "error", title: "That isn't a command", message: "Try \"post this to #eng\" or \"turn this into a ticket\"." };
  if (!text.trim()) return { kind: "error", title: "Nothing to send yet", message: "Dictate something first, or select text in a field." };
  if (cmd.kind === "post") {
    if (!account.integrations.chat.connected) return { kind: "error", title: "Connect Team chat first", message: "Then say the command again.", connect: true };
    if (!CHANNELS.includes(cmd.channel))
      return { kind: "error", title: `No channel called #${cmd.channel}`, message: `Team chat has ${CHANNELS.map((c) => `#${c}`).join(", ")}.` };
    return { kind: "post", channel: cmd.channel, text, entryId };
  }
  if (!account.integrations.tracker.connected) return { kind: "error", title: "Connect Issue tracker first", message: "Then say the command again.", connect: true };
  return { kind: "ticket", ...ticketFromText(text), entryId };
}

export function SendFlow({ pending, onDone, onSay }: { pending: Pending; onDone: () => void; onSay: (s: string) => void }) {
  const patchAccount = useAppStore((s) => s.patchAccount);
  const router = useRouter();
  const [title, setTitle] = useState(pending.kind === "ticket" ? pending.title : "");
  const [description, setDescription] = useState(pending.kind === "ticket" ? pending.description : "");
  const [titleError, setTitleError] = useState(false);

  const cancel = () => {
    onSay("Canceled. Nothing was sent.");
    notify.info("Canceled", { description: "Nothing was sent." });
    onDone();
  };
  const addAction = (a: AccountState, entryId: string | null, label: string, href: string) =>
    entryId ? a.history.map((h) => (h.id === entryId ? { ...h, actions: [...(h.actions ?? []), { label, href }] } : h)) : a.history;

  if (pending.kind === "error") {
    return (
      <div role="alert" className="rounded-2xl bg-[#f6e3c6] p-5 ring-1 ring-amber/40">
        <p className="font-semibold text-ink">{pending.title}</p>
        <p className="mt-1 text-sm text-ink">{pending.message}</p>
        <div className="mt-3 flex flex-wrap gap-4">
          {pending.connect && (
            <Link href="/integrations" className="m-link min-h-11 text-sm font-medium text-ink">
              Open Integrations to connect
            </Link>
          )}
          <button type="button" className="m-link min-h-11 text-sm text-ink" onClick={onDone}>
            Dismiss
          </button>
        </div>
      </div>
    );
  }

  if (pending.kind === "post") {
    const { channel, text, entryId } = pending;
    return (
      <ConfirmCard
        title="Post to Team chat"
        destination={`Team chat, #${channel}`}
        confirmLabel={`Post to #${channel}`}
        onCancel={cancel}
        onConfirm={() => {
          const id = `msg-${Date.now()}`;
          const href = `/integrations#${id}`;
          patchAccount((a) => ({
            integrations: {
              ...a.integrations,
              chat: { ...a.integrations.chat, channels: { ...a.integrations.chat.channels, [channel]: [...a.integrations.chat.channels[channel], { id, author: "You", text, at: now().toISOString(), mine: true }] } },
            },
            history: addAction(a, entryId, `Posted to #${channel}`, href),
          }));
          onSay(`Posted to #${channel}.`);
          notify.success(`Posted to #${channel}`, { action: { label: `View in #${channel}`, onClick: () => router.push(href) } });
          onDone();
        }}
      >
        <p className="text-sm text-muted-foreground">Exactly this text:</p>
        <p className="mt-1 rounded-xl bg-sky p-3 whitespace-pre-wrap text-ink">{text}</p>
      </ConfirmCard>
    );
  }

  const { entryId } = pending;
  return (
    <ConfirmCard
      title="Create a ticket"
      destination="Issue tracker, Tinroof"
      confirmLabel="Create ticket"
      onCancel={cancel}
      onConfirm={() => {
        if (!title.trim()) {
          setTitleError(true);
          return onSay("The ticket needs a title.");
        }
        let created = "";
        patchAccount((a) => {
          const tid = nextTicketId(a.integrations.tracker.tickets.map((t) => t.id));
          created = tid;
          const href = `/integrations#ticket-${tid}`;
          return {
            integrations: {
              ...a.integrations,
              tracker: {
                ...a.integrations.tracker,
                tickets: [...a.integrations.tracker.tickets, { id: tid, title: title.trim(), description: description.trim(), status: "Todo", assignee: "You", at: now().toISOString(), mine: true }],
              },
            },
            history: addAction(a, entryId, `Created ${tid}`, href),
          };
        });
        onSay(`Created ${created}.`);
        notify.success(`Created ${created}`, { description: title.trim(), action: { label: "View ticket", onClick: () => router.push(`/integrations#ticket-${created}`) } });
        onDone();
      }}
    >
      <div className="space-y-3">
        <div>
          <label htmlFor="ticket-title" className="text-sm font-medium text-ink">
            Title
          </label>
          <input
            id="ticket-title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setTitleError(false);
            }}
            aria-invalid={titleError}
            aria-describedby={titleError ? "ticket-title-e" : undefined}
            className={cn(field, "mt-1.5")}
          />
          {titleError && (
            <p id="ticket-title-e" role="alert" className="mt-1 text-sm font-medium text-[#8f1c15]">
              Add a title.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="ticket-description" className="text-sm font-medium text-ink">
            Description
          </label>
          <textarea
            id="ticket-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 py-2 text-ink"
          />
          <p className="mt-1 text-xs text-muted-foreground">Built from your words only: the first sentence is the title, the rest is the description.</p>
        </div>
      </div>
    </ConfirmCard>
  );
}
