"use client";

import { COMPONENTS, OUTAGE_NOTE, PAST_INCIDENT, type Health } from "@/lib/mock/status";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// SUP-04: the status page. The speech outage (Judge tools, or the demo control here) turns Speech recognition to Outage.
const TONE: Record<Health, string> = { Operational: "bg-success", Degraded: "bg-amber", Outage: "bg-[#8f1c15]" };

export function StatusBoard() {
  const outage = useAppStore((s) => s.speechOutage);
  const setOutage = useAppStore((s) => s.setSpeechOutage);
  const today = (id: string): Health => (outage && id === "speech" ? "Outage" : "Operational");
  const all = outage ? "Speech recognition is down" : "All systems operational";

  return (
    <div className="space-y-6">
      <p role="status" className={cn("rounded-2xl px-5 py-4 font-semibold", outage ? "bg-[#f6e3c6] text-ink ring-1 ring-amber/40" : "bg-success/15 text-ink")}>
        {all}
      </p>
      {outage && (
        <div className="rounded-2xl bg-surface p-5 ring-1 ring-line">
          <h2 className="font-serif text-xl text-ink">Incident: Speech recognition outage</h2>
          <p className="mt-1 text-ink">{OUTAGE_NOTE}</p>
        </div>
      )}
      <ul className="space-y-3">
        {COMPONENTS.map((c) => {
          const now = today(c.id);
          const days = [...c.days, now];
          return (
            <li key={c.id} className="rounded-2xl bg-surface p-5 ring-1 ring-line">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-medium text-ink">{c.name}</h2>
                <span className="flex items-center gap-2 text-sm font-medium text-ink">
                  <span aria-hidden className={cn("size-2.5 rounded-full", TONE[now])} />
                  {now}
                </span>
              </div>
              <div className="mt-3 flex gap-[3px]" role="img" aria-label={`${c.name}, last 30 days: ${days.filter((d) => d !== "Operational").length ? days.map((d, i) => (d !== "Operational" ? `${d} ${29 - i === 0 ? "today" : `${29 - i} days ago`}` : "")).filter(Boolean).join(", ") : "operational every day"}`}>
                {days.map((d, i) => (
                  <span key={i} title={`${29 - i === 0 ? "Today" : `${29 - i} days ago`}: ${d}`} className={cn("h-8 flex-1 rounded-sm", TONE[d], d === "Operational" && "opacity-70")} />
                ))}
              </div>
              <p className="mt-1 flex justify-between text-xs text-muted-foreground">
                <span>30 days ago</span>
                <span>Today</span>
              </p>
            </li>
          );
        })}
      </ul>
      <section aria-labelledby="past-title" className="rounded-2xl bg-surface p-5 ring-1 ring-line">
        <h2 id="past-title" className="font-serif text-xl text-ink">
          Past incidents
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {PAST_INCIDENT.daysAgo} days ago · {PAST_INCIDENT.component} · Degraded
        </p>
        <h3 className="mt-1 font-medium text-ink">{PAST_INCIDENT.title}</h3>
        <p className="mt-1 text-ink">{PAST_INCIDENT.note}</p>
      </section>
      <div className="rounded-2xl border border-dashed border-[var(--line-strong)] p-5">
        <p className="text-sm font-medium text-ink">Demo control</p>
        <p className="mt-1 text-sm text-muted-foreground">Simulate a speech provider outage, the same switch as in Judge tools.</p>
        <button
          type="button"
          aria-pressed={outage}
          onClick={() => setOutage(!outage)}
          className="mt-3 inline-flex min-h-11 items-center rounded-full border border-[var(--line-strong)] px-5 text-sm font-medium text-ink"
        >
          {outage ? "End the speech provider outage" : "Start a speech provider outage"}
        </button>
      </div>
    </div>
  );
}
