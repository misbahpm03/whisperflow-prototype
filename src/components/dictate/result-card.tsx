"use client";

import { useId, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { diffWords } from "@/lib/diff";
import type { Level } from "@/lib/dictation";
import type { Guarded, GuardKept } from "@/lib/guard";
import { cn } from "@/lib/utils";

export type Latest = {
  entryId: string;
  source: string;
  app: string;
  appLabel: string;
  level: Level;
  raw: string;
  cleaned: string;
  final: string;
  guarded: Guarded[];
  kept: GuardKept[];
  status: "inserted" | "not inserted";
};

const LEVEL_LABEL: Record<Level, string> = { off: "Off", light: "Light", standard: "Standard" };
const key = (w: string) => w.toLowerCase().replace(/^[^\w$]+|[^\w%]+$/g, "");

/** The latest result, its notices, and the "What AI changed" panel (OUT-03). */
export function ResultCard({
  latest,
  onCopy,
  onReinsert,
}: {
  latest: Latest;
  onCopy: (text: string) => void;
  onReinsert: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [use, setUse] = useState<"raw" | "clean">("clean");
  const [text, setText] = useState(latest.final);
  const ids = { panel: useId(), edit: useId() };
  const diff = useMemo(() => diffWords(latest.raw, latest.final), [latest.raw, latest.final]);
  const guardKeys = useMemo(() => new Set(latest.guarded.flatMap((g) => g.text.split(/\s+/).map(key))), [latest.guarded]);

  const pick = (v: "raw" | "clean") => {
    setUse(v);
    setText(v === "raw" ? latest.raw : latest.final);
  };

  return (
    <Card className="gap-0 py-0" aria-labelledby="latest-title">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#e9f0f8] px-6 py-3">
        <h2 id="latest-title" className="wf-eyebrow text-muted-foreground">
          Latest result
        </h2>
        <span className="font-mono text-[11px] text-muted-foreground">
          {latest.source} · {latest.appLabel} · clean-up {LEVEL_LABEL[latest.level]}
        </span>
      </div>

      <div className="space-y-4 px-6 py-5">
        <p className="text-lg leading-relaxed whitespace-pre-wrap text-ink">{latest.final}</p>
        <div className="flex flex-wrap gap-2">
          {latest.status === "inserted" ? (
            <Badge variant="success" className="h-6 px-2.5">
              Inserted in {latest.appLabel}
            </Badge>
          ) : (
            <Badge variant="amber" className="h-6 px-2.5">
              Not inserted, saved to History
            </Badge>
          )}
        </div>
        {latest.kept.length > 0 && (
          <div role="status" className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-ink">
            <p className="font-semibold text-success">Meaning guard kept your original</p>
            {latest.kept.map((k) => (
              <p key={k.original} className="mt-1">
                Clean-up changed {k.lost.map((g) => `"${g.text}"`).join(", ")}, so this sentence keeps your words:{" "}
                <span className="font-mono text-[13px]">{k.original}</span>
              </p>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="quiet"
            className="h-11 px-5"
            aria-expanded={open}
            aria-controls={ids.panel}
            onClick={() => setOpen((o) => !o)}
          >
            What AI changed
          </Button>
          <Button type="button" variant="quiet" className="h-11 px-5" onClick={() => onCopy(latest.final)}>
            Copy
          </Button>
        </div>
      </div>

      {open && (
        <div id={ids.panel} className="border-t border-line px-6 py-5">
          <p className="text-sm text-muted-foreground">
            {diff.removed} removed, {diff.changed} changed, {diff.added} added. Guarded words are underlined in green.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="wf-eyebrow text-[11px] text-muted-foreground">What you said</h3>
              <p className="mt-2 rounded-xl bg-sky p-4 font-mono text-[14px] leading-7 text-ink">
                {latest.raw ? (
                  diff.raw.map((w, i) => (
                    <span key={i}>
                      <span
                        className={cn(
                          w.status === "removed" && "rounded-sm bg-amber/15 line-through decoration-amber decoration-2",
                          w.status === "changed" && "rounded-sm bg-amber-soft",
                          guardKeys.has(key(w.text)) && "underline decoration-success decoration-dotted decoration-2 underline-offset-4"
                        )}
                      >
                        {w.text}
                      </span>{" "}
                    </span>
                  ))
                ) : (
                  <span className="text-muted-foreground">Nothing was said.</span>
                )}
              </p>
            </div>
            <div>
              <h3 className="wf-eyebrow text-[11px] text-muted-foreground">Cleaned</h3>
              <p className="mt-2 rounded-xl bg-sky p-4 text-[15px] leading-7 text-ink">
                {diff.clean.map((w, i) => (
                  <span key={i}>
                    <span
                      className={cn(
                        (w.status === "changed" || w.status === "added") && "rounded-sm bg-amber-soft",
                        guardKeys.has(key(w.text)) && "underline decoration-success decoration-dotted decoration-2 underline-offset-4"
                      )}
                    >
                      {w.text}
                    </span>{" "}
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-ink" id={`${ids.edit}-use`}>
              Use
            </span>
            <div role="group" aria-labelledby={`${ids.edit}-use`} className="inline-flex rounded-full bg-[#dde8f3] p-1">
              {(["raw", "clean"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={use === v}
                  onClick={() => pick(v)}
                  className={cn(
                    "min-h-11 rounded-full px-5 text-sm font-medium transition-colors duration-150",
                    use === v ? "bg-ink text-sky" : "text-muted-foreground hover:text-ink"
                  )}
                >
                  {v === "raw" ? "Raw" : "Cleaned"}
                </button>
              ))}
            </div>
          </div>
          <label htmlFor={ids.edit} className="mt-4 block text-sm font-medium text-ink">
            Edit before you re-insert
          </label>
          <textarea
            id={ids.edit}
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-4 py-3 text-ink",
              use === "raw" ? "font-mono text-[14px]" : "text-base"
            )}
          />
          <Button type="button" size="lg" className="mt-3" onClick={() => onReinsert(text)} disabled={!text.trim()}>
            Re-insert
          </Button>
        </div>
      )}
    </Card>
  );
}
