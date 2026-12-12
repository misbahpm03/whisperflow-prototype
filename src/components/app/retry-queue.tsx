"use client";

import { useEffect, useRef } from "react";
import { notify, toastOn } from "@/lib/notify";
import { isOnlineNow, speechOutageNow, useOnline, useSpeechOutage } from "@/lib/online";
import { useAppStore } from "@/lib/store";

// CAP-07: entries saved while offline retry in the background once the app is back online, waiting 1 s, 2 s,
// then 4 s between tries. The user has moved on by then, so a late success goes to History, never into the
// app that is open now. The simulated server is still settling on the first try after a reconnect.

const BACKOFF_MS = [1000, 2000, 4000];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function RetryQueue() {
  // SUP-04: a speech provider outage holds the queue the same way being offline does
  const browserOnline = useOnline();
  const outage = useSpeechOutage();
  const online = browserOnline && !outage;
  const running = useRef(false);

  // an entry left "retrying" by a reload goes back in the queue
  useEffect(() => {
    const { session, accounts, updateHistory } = useAppStore.getState();
    for (const h of (session && accounts[session]?.history) || []) if (h.status === "retrying") updateHistory(h.id, { status: "offline" });
  }, []);

  useEffect(() => {
    if (!online || running.current) return;
    const store = useAppStore.getState();
    const email = store.session;
    const waiting = (email ? store.accounts[email]?.history ?? [] : []).filter((h) => h.status === "offline" || h.status === "will retry");
    const queued = waiting.map((h) => h.id);
    if (!queued.length) return;
    const before = new Map(waiting.map((h) => [h.id, h.status]));

    running.current = true;
    const set = (status: "retrying" | "offline" | "retried") =>
      queued.forEach((id) => useAppStore.getState().updateHistory(id, { status }));
    set("retrying");
    (async () => {
      for (let attempt = 0; attempt < BACKOFF_MS.length; attempt++) {
        await wait(BACKOFF_MS[attempt]);
        if (useAppStore.getState().session !== email) return; // signed out meanwhile: leave the queue as it is
        if (!isOnlineNow() || speechOutageNow()) break;
        if (attempt === 0) continue; // the first try after a reconnect fails: try again after the next wait
        set("retried");
        if (toastOn("retry")) notify.success(queued.length === 1 ? "Your saved dictation is in History" : `${queued.length} saved dictations are in History`, {
          description: "It went to History, not into the app you have open now.",
        });
        running.current = false;
        return;
      }
      queued.forEach((id) => useAppStore.getState().updateHistory(id, { status: before.get(id) }));
      running.current = false;
    })();
  }, [online]);

  return null;
}
