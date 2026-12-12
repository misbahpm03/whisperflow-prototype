"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { planName } from "@/lib/billing";
import { now } from "@/lib/clock";
import { buildBundle, leaks, reference } from "@/lib/diagnostics";
import { notify } from "@/lib/notify";
import { isOnlineNow, speechOutageNow } from "@/lib/online";
import { effectiveSettings } from "@/lib/policy";
import { useAccount, useAppStore, type AccountState } from "@/lib/store";

// SUP-02: build the bundle live from the store. Settings only, never content, unless the last dictation is attached.

export function bundleFor(a: AccountState, attach: boolean) {
  const s = effectiveSettings(a).settings;
  const bundle = buildBundle({
    userAgent: navigator.userAgent,
    plan: planName(a.billing, now()),
    settings: {
      hotkeys: s.hotkeys,
      cleanupLevel: s.cleanupLevel,
      rules: s.rules,
      behaviour: s.behaviour,
      accessibility: s.a11y,
      spelling: s.spelling,
      translate: s.translate,
      training: s.training,
      audioDays: s.audioDays,
      neverListenApps: s.neverListen,
      mic: s.mic.selected,
      ideExtension: s.ideExtension,
    },
    history: a.history,
    dictionaryCount: a.dictionary.length,
    online: isOnlineNow(),
    speechOutage: speechOutageNow(),
    attach,
  });
  // dev-only check: no history text unless the person attached their last dictation
  if (process.env.NODE_ENV === "development") {
    const found = leaks(bundle, [...a.history.slice(attach ? 1 : 0).map((h) => h.final), ...a.dictionary.map((t) => t.term).filter((t) => t.length > 5), a.email]);
    if (found.length) console.error("Diagnostics leak check failed: the bundle contains content", found);
  }
  return bundle;
}

export function DiagnosticsCard() {
  const account = useAccount();
  const patchAccount = useAppStore((s) => s.patchAccount);
  const [open, setOpen] = useState(false);
  const [attach, setAttach] = useState(false);
  const [json, setJson] = useState("");
  const id = useId();

  useEffect(() => {
    if (open && account) setJson(JSON.stringify(bundleFor(account, attach), null, 2));
  }, [open, attach, account]);

  if (!account) return null;
  const last = account.diagnosticsSent[0];

  return (
    <div className="rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6">
      <h2 className="font-serif text-2xl text-ink">Send diagnostics</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        App version, browser, plan, settings and the last 20 events, so we can see what went wrong. No dictated text, no dictionary words, no audio and
        no email address.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="button" className="h-11 px-5" onClick={() => setOpen(true)}>
          Preview and send
        </Button>
        {last && (
          <p role="status" className="text-sm text-ink">
            Last sent: <span className="font-mono">{last.ref}</span>
          </p>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto bg-surface p-6 sm:max-w-2xl">
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-2xl text-ink">Diagnostics preview</DialogTitle>
            <DialogDescription className="text-muted-foreground">This is exactly what is sent.</DialogDescription>
          </DialogHeader>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink">
            <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} className="size-4 accent-[var(--wf-amber)]" />
            Attach the last dictation (text only)
          </label>
          <p id={`${id}-l`} className="text-sm font-medium text-ink">
            Diagnostics bundle
          </p>
          <pre aria-labelledby={`${id}-l`} tabIndex={0} className="max-h-80 overflow-auto rounded-xl bg-sky p-3 font-mono text-[12px] leading-5 text-ink">
            {json}
          </pre>
          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="quiet" size="lg" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              size="lg"
              onClick={() => {
                const ref = reference();
                patchAccount((a) => ({ diagnosticsSent: [{ ref, at: now().toISOString(), attached: attach, bundle: bundleFor(a, attach) }, ...a.diagnosticsSent] }));
                setOpen(false);
                setAttach(false);
                notify.success(`Diagnostics sent: ${ref}`, { description: "Quote this reference if you write to us. In this prototype it stays in your browser." });
              }}
            >
              Send
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
