"use client";

import { useId, useState } from "react";
import { ChangesPanel } from "@/components/dictate/changes-panel";
import { StatusBadge } from "@/components/dictate/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Level } from "@/lib/dictation";
import type { Guarded, GuardKept } from "@/lib/guard";
import type { Replacement } from "@/lib/dictionary";
import type { HistoryStatus } from "@/lib/store";
import { DataReceipt } from "@/components/dictate/data-receipt";
import { ReportButton } from "@/components/dictate/report-button";
import { shortDate } from "@/lib/spelling";
import { useAccount } from "@/lib/store";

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
  /** DIC-01: what your dictionary replaced */
  dict: Replacement[];
  /** DIC-03: snippets that expanded */
  snippets: { cue: string; text: string; team?: boolean }[];
  /** SUP-03 */
  reported?: boolean;
  /** OUT-06, OUT-08, INS-02, INS-06 */
  corrections: { from: string; to: string }[];
  tone: "off" | "casual" | "polished";
  typed: boolean;
  sent: boolean;
  /** CAP-11: the language the English came from, and anything the cross-language guard found missing */
  translatedFrom: string | null;
  crossMissing: string[];
  /** SET-05 */
  uk: boolean;
  at: string;
  /** ACC-03: sentences removed by "scratch that" */
  scratched?: string[];
  status: HistoryStatus;
};

const LEVEL_LABEL: Record<Level, string> = { off: "Off", light: "Light", standard: "Standard" };

/** The latest result on Dictate, its notices, and the "What AI changed" panel (OUT-03). */
export function ResultCard({
  latest,
  onCopy,
  onReinsert,
  extra,
}: {
  latest: Latest;
  onCopy: (text: string) => void;
  onReinsert: (text: string) => void;
  /** step 14: the Send to menu */
  extra?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const spelling = useAccount()?.settings.spelling ?? "us";
  const panel = useId();

  return (
    <Card className="gap-0 py-0" aria-labelledby="latest-title">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#e9f0f8] px-6 py-3">
        <h2 id="latest-title" className="wf-eyebrow text-muted-foreground">
          Latest result
        </h2>
        <span className="font-mono text-[11px] text-muted-foreground">
          {latest.source} · {latest.appLabel} · clean-up {LEVEL_LABEL[latest.level]} · {shortDate(new Date(latest.at), spelling)}
        </span>
      </div>

      <div className="space-y-4 px-6 py-5">
        {latest.translatedFrom ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="wf-eyebrow text-[11px] text-muted-foreground">Original ({latest.translatedFrom})</h3>
              <p lang={latest.translatedFrom === "Bangla" ? "bn" : undefined} className="mt-1 leading-relaxed text-ink">
                {latest.raw}
              </p>
            </div>
            <div>
              <h3 className="wf-eyebrow text-[11px] text-muted-foreground">English</h3>
              <p className="mt-1 text-lg leading-relaxed whitespace-pre-wrap text-ink">{latest.final}</p>
            </div>
          </div>
        ) : (
          <p className="text-lg leading-relaxed whitespace-pre-wrap text-ink">{latest.final}</p>
        )}
        {latest.translatedFrom && (
          <p role="status" className={latest.crossMissing.length ? "rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm text-ink" : "text-sm text-success"}>
            {latest.crossMissing.length
              ? `Meaning guard: the English is missing ${latest.crossMissing.map((x) => `\u201c${x}\u201d`).join(", ")} from your original. Check it before you send it.`
              : "Meaning guard: every name, time and number from your original is in the English."}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={latest.status} appLabel={latest.appLabel} />
          {latest.tone !== "off" && <span className="rounded-full bg-sky px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-line">{latest.tone === "casual" ? "Casual tone" : "Polished tone"}</span>}
          {latest.typed && <span className="rounded-full bg-sky px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-line">Typed as keystrokes</span>}
          {latest.sent && <span className="rounded-full bg-success/15 px-2.5 py-1 text-xs font-semibold text-success">Sent</span>}
          {latest.uk && <span className="rounded-full bg-sky px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-line">UK spelling</span>}
          {latest.translatedFrom && <span className="rounded-full bg-sky px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-line">Translated from {latest.translatedFrom}</span>}
        </div>
        {!!latest.scratched?.length && (
          <p className="text-sm text-ink">
            Scratched: {latest.scratched.map((x) => `\u201c${x}\u201d`).join(", ")} You said &ldquo;scratch that&rdquo;, so it was removed.
          </p>
        )}
        {latest.corrections.length > 0 && (
          <p className="text-sm text-ink">
            {latest.corrections.map((c) => `Corrected: ${c.from} to ${c.to}`).join(". ")}. You corrected yourself, so the meaning guard kept your correction.
          </p>
        )}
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
          <Button type="button" variant="quiet" className="h-11 px-5" aria-expanded={open} aria-controls={panel} onClick={() => setOpen((o) => !o)}>
            What AI changed
          </Button>
          <Button type="button" variant="quiet" className="h-11 px-5" onClick={() => onCopy(latest.final)}>
            Copy
          </Button>
          <DataReceipt mode="dictation" />
          <ReportButton entryId={latest.entryId} raw={latest.raw} cleaned={latest.final} reported={latest.reported} />
          {extra}
        </div>
        {latest.snippets.length > 0 && (
          <p className="text-sm text-ink">
            Snippet: {latest.snippets.map((x) => `\u201c${x.cue}\u201d`).join(", ")} became your saved text.
          </p>
        )}
        {latest.dict.some((d) => d.team) && (
          <p className="text-sm text-ink">
            From your team:{" "}
            {latest.dict
              .filter((d) => d.team)
              .map((d, i) => (
                <span key={i}>
                  {i > 0 && ", "}
                  &ldquo;{d.from}&rdquo; became <span className="rounded-sm bg-success/15 px-1 font-medium">{d.to}</span>
                </span>
              ))}
          </p>
        )}
        {latest.dict.some((d) => !d.team) && (
          <p className="text-sm text-ink">
            From your dictionary:{" "}
            {latest.dict.filter((d) => !d.team).map((d, i) => (
              <span key={i}>
                {i > 0 && ", "}
                &ldquo;{d.from}&rdquo; became <span className="rounded-sm bg-[#d9e8f6] px-1 font-medium">{d.to}</span>
              </span>
            ))}
          </p>
        )}
      </div>

      {open && <ChangesPanel id={panel} raw={latest.raw} final={latest.final} guarded={latest.guarded} dict={latest.dict} snippets={latest.snippets} corrections={latest.corrections} scratched={latest.scratched} translatedFrom={latest.translatedFrom} onReinsert={onReinsert} />}
    </Card>
  );
}
