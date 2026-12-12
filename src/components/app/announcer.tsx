"use client";

import { useEffect, useState } from "react";
import { onAnnounce, type Announcement } from "@/lib/announce";

// ACC-02: the shared live regions, and in development a small log to check announcements without a screen reader.
export function Announcer() {
  const [polite, setPolite] = useState("");
  const [assertive, setAssertive] = useState("");
  const [log, setLog] = useState<Announcement[]>([]);

  useEffect(
    () =>
      onAnnounce((a) => {
        // clear first, so the same words a while later are read again
        const set = a.assertive ? setAssertive : setPolite;
        set("");
        requestAnimationFrame(() => set(a.text));
        if (process.env.NODE_ENV === "development") setLog((l) => [a, ...l].slice(0, 12));
      }),
    []
  );

  return (
    <>
      <p aria-live="polite" className="sr-only" data-announcer="polite">
        {polite}
      </p>
      <p aria-live="assertive" className="sr-only" data-announcer="assertive">
        {assertive}
      </p>
      {process.env.NODE_ENV === "development" && (
        <details className="fixed right-3 bottom-3 z-50 max-w-xs rounded-xl bg-surface p-2 text-xs text-ink shadow ring-1 ring-line" data-dev-log>
          <summary className="min-h-8 cursor-pointer px-1 font-medium">Announcements (dev only)</summary>
          <ol className="mt-1 max-h-48 space-y-1 overflow-y-auto">
            {log.map((a) => (
              <li key={a.id}>
                <span className="font-mono text-muted-foreground">{new Date(a.at).toLocaleTimeString("en-GB")}</span>{" "}
                {a.assertive && <strong>[assertive] </strong>}
                {a.text}
              </li>
            ))}
            {!log.length && <li className="text-muted-foreground">Nothing announced yet.</li>}
          </ol>
        </details>
      )}
    </>
  );
}
