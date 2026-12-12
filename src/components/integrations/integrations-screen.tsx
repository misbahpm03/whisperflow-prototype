"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useNow } from "@/lib/clock";
import { CHANNELS } from "@/lib/mock/integrations";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// INT-02 and INT-03: the two mock destinations. Connect, see the channels and the tickets. A link from a toast or
// from History (#msg-… or #ticket-…) opens the message or ticket and highlights it.

const time = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function Connect({ which, name, about }: { which: "chat" | "tracker"; name: string; about: string }) {
  const account = useAccount()!;
  const patchAccount = useAppStore((s) => s.patchAccount);
  const [busy, setBusy] = useState(false);
  const connected = account.integrations[which].connected;
  const set = (on: boolean) => patchAccount((a) => ({ integrations: { ...a.integrations, [which]: { ...a.integrations[which], connected: on } } }));

  return (
    <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
      <h2 className="font-serif text-2xl text-ink">{name}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{about}</p>
      <p role="status" className={cn("mt-3 text-sm", connected ? "font-medium text-success" : "text-ink")}>
        {busy ? "Connecting" : connected ? `Connected as ${account.email}` : "Not connected"}
      </p>
      <div className="mt-3">
        {connected ? (
          <Button
            type="button"
            variant="quiet"
            className="h-11 px-5"
            onClick={() => {
              set(false);
              notify.info(`${name} disconnected`, { description: "Voice commands can't send there until you connect again." });
            }}
          >
            Disconnect
          </Button>
        ) : (
          <Button
            type="button"
            className="h-11 px-5"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              setTimeout(() => {
                set(true);
                setBusy(false);
                notify.success(`${name} connected`, { description: `Connected as ${account.email}.` });
              }, 1200);
            }}
          >
            {busy ? "Connecting" : `Connect ${name}`}
          </Button>
        )}
      </div>
    </div>
  );
}

export function IntegrationsScreen() {
  const account = useAccount();
  useNow();
  const [channel, setChannel] = useState("eng");
  const [target, setTarget] = useState<string | null>(null);
  const focused = useRef<string | null>(null);

  // a #msg-… or #ticket-… link opens and highlights what it points at
  useEffect(() => {
    const read = () => setTarget(location.hash.slice(1) || null);
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    if (!target || !account || focused.current === target) return;
    if (target.startsWith("msg-")) {
      const ch = CHANNELS.find((c) => account.integrations.chat.channels[c].some((m) => m.id === target));
      if (ch) setChannel(ch);
    }
    const t = setTimeout(() => {
      const el = document.getElementById(target);
      if (!el) return;
      focused.current = target;
      el.scrollIntoView({ block: "center" });
      el.focus();
    }, 100);
    return () => clearTimeout(t);
  }, [target, account]);

  if (!account) return null;
  const { chat, tracker } = account.integrations;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-ink">Integrations</h1>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
          Say &ldquo;post this to #eng&rdquo; or &ldquo;turn this into a ticket&rdquo; on Dictate. Nothing is sent until you confirm. These are mock
          destinations for the prototype.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Connect which="chat" name="Team chat" about="Post a dictation to a channel." />
        <Connect which="tracker" name="Issue tracker" about="Turn a dictation into a ticket." />
      </div>

      <section aria-labelledby="chat-title" className="rounded-2xl bg-surface p-5 ring-1 ring-line">
        <h2 id="chat-title" className="font-serif text-2xl text-ink">
          Team chat
        </h2>
        {!chat.connected ? (
          <p className="mt-2 text-sm text-muted-foreground">Connect Team chat to see its channels.</p>
        ) : (
          <>
            <div role="group" aria-label="Channels" className="mt-3 flex flex-wrap gap-1 rounded-xl bg-[#dde8f3] p-1">
              {CHANNELS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={channel === c}
                  onClick={() => setChannel(c)}
                  className={cn("min-h-11 rounded-lg px-4 text-sm font-medium", channel === c ? "bg-ink text-sky" : "text-muted-foreground hover:text-ink")}
                >
                  #{c}
                </button>
              ))}
            </div>
            <h3 className="mt-4 text-sm font-semibold text-ink">#{channel}</h3>
            <ul aria-label={`Messages in #${channel}`} className="mt-2 space-y-2">
              {chat.channels[channel].map((m) => (
                <li
                  key={m.id}
                  id={m.id}
                  tabIndex={-1}
                  className={cn("rounded-xl px-3 py-2", target === m.id ? "bg-amber-soft/60 ring-2 ring-amber" : m.mine ? "bg-[#f6e3c6]/60" : "bg-sky")}
                >
                  <p className="text-sm">
                    <span className="font-semibold text-ink">{m.author}</span> <span className="text-xs text-muted-foreground">{time(m.at)}</span>
                  </p>
                  <p className="whitespace-pre-wrap text-ink">{m.text}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="tickets-title" className="rounded-2xl bg-surface p-5 ring-1 ring-line">
        <h2 id="tickets-title" className="font-serif text-2xl text-ink">
          Issue tracker
        </h2>
        {!tracker.connected ? (
          <p className="mt-2 text-sm text-muted-foreground">Connect Issue tracker to see the tickets.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {[...tracker.tickets].reverse().map((t) => (
              <li
                key={t.id}
                id={`ticket-${t.id}`}
                tabIndex={-1}
                className={cn("rounded-xl px-3 py-3", target === `ticket-${t.id}` && "bg-amber-soft/60 ring-2 ring-amber")}
              >
                <h3 className="font-medium text-ink">
                  <span className="mr-2 font-mono text-sm text-muted-foreground">{t.id}</span>
                  {t.title}
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {t.status} · {t.assignee} · {time(t.at)}
                </p>
                {t.description && <p className="mt-1 text-sm whitespace-pre-wrap text-ink">{t.description}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
