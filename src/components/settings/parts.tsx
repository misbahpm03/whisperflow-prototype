"use client";

import { useId } from "react";
import { notify } from "@/lib/notify";
import { cn } from "@/lib/utils";

export const field = "h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 text-ink aria-invalid:border-[#8f1c15]";

/** Every settings change saves at once and says so. */
export const saved = (what?: string) => notify.success("Saved", { description: what, duration: 2000 });

/** An on/off switch with a visible label, its state for screen readers, and an optional note. */
export function Switch({
  label,
  note,
  checked,
  onChange,
}: {
  label: string;
  note?: React.ReactNode;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div>
        <p id={`${id}-l`} className="font-medium text-ink">
          {label}
        </p>
        {note && (
          <p id={`${id}-n`} className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {note}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={note ? `${id}-n` : undefined}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors duration-150",
          checked ? "bg-amber" : "bg-[#c9d6e6]"
        )}
      >
        <span
          aria-hidden
          className={cn("absolute top-0.5 left-0.5 size-6 rounded-full bg-[#fbfdff] shadow transition-transform duration-150", checked && "translate-x-5")}
        />
        <span className="sr-only">{checked ? "On" : "Off"}</span>
      </button>
    </div>
  );
}

export function Panel({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-surface px-5 py-5 ring-1 ring-line sm:px-6">
      <h2 className="font-serif text-2xl text-ink">{title}</h2>
      {intro && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">{intro}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

/** ADM-03: a setting the team controls. The reason is in text, not only the icon. */
export function Locked({ label, value, team }: { label: string; value: string; team: string | null }) {
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div>
        <p className="font-medium text-ink">{label}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="7" width="10" height="7" rx="1.5" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
          </svg>
          Set by your team admin{team ? ` (${team})` : ""}.
        </p>
      </div>
      <span className="shrink-0 rounded-full bg-sky px-3 py-1 text-sm font-medium text-ink ring-1 ring-line">{value}</span>
    </div>
  );
}
