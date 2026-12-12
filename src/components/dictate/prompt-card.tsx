"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DataReceipt } from "@/components/dictate/data-receipt";
import { StatusBadge } from "@/components/dictate/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { basename } from "@/lib/file-match";
import type { PromptClip } from "@/lib/mock/clips";
import type { BuiltPrompt, SectionKey } from "@/lib/prompt";
import Link from "next/link";
import { useAccount, type HistoryStatus } from "@/lib/store";
import { cn } from "@/lib/utils";

export type PromptResult = { entryId: string; clip: PromptClip; built: BuiltPrompt; status: HistoryStatus; appLabel: string; edited: string | null };

/** Inline code and @file chips inside a prompt line. */
function Line({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`|@[\w.-]+\w)/g).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="rounded-md bg-[#e3ecf6] px-1.5 py-0.5 font-mono text-[0.85em] text-ink">
            {part.slice(1, -1)}
          </code>
        ) : part.startsWith("@") ? (
          <span key={i} className="inline-flex items-center rounded-full border border-amber/30 bg-amber-soft/40 px-2 py-0.5 font-mono text-[0.8em] text-ink">
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

/** The ramble, with the phrases that fed the active section highlighted. */
function Ramble({ raw, sources }: { raw: string; sources: string[] }) {
  const parts = useMemo(() => {
    const marks: [number, number][] = [];
    for (const s of sources) {
      const i = raw.toLowerCase().indexOf(s.toLowerCase());
      if (i >= 0) marks.push([i, i + s.length]);
    }
    marks.sort((a, b) => a[0] - b[0]);
    const out: { text: string; hit: boolean }[] = [];
    let at = 0;
    for (const [a, b] of marks) {
      if (a < at) continue;
      if (a > at) out.push({ text: raw.slice(at, a), hit: false });
      out.push({ text: raw.slice(a, b), hit: true });
      at = b;
    }
    out.push({ text: raw.slice(at), hit: false });
    return out;
  }, [raw, sources]);
  return (
    <p className="rounded-xl bg-sky p-4 font-mono text-[14px] leading-7 text-ink">
      {parts.map((p, i) => (
        <span key={i} className={cn(p.hit && "rounded-sm bg-amber-soft")}>
          {p.text}
        </span>
      ))}
    </p>
  );
}

/** CMD-01 prompt preview: the four sections, context chip (CMD-02), file pick (CMD-03), edit and insert. */
export function PromptCard({
  result,
  onInsert,
  onChoose,
  onCopy,
}: {
  result: PromptResult;
  onInsert: (text: string) => void;
  onChoose: (phrase: string, file: string) => void;
  onCopy: (text: string) => void;
}) {
  const { built, clip } = result;
  const ideExtension = useAccount()?.settings.ideExtension ?? false;
  const [active, setActive] = useState<SectionKey | null>(null);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(result.edited ?? built.text);
  const [chipOpen, setChipOpen] = useState(false);
  const [changesOpen, setChangesOpen] = useState(false);
  const ids = { chip: useId(), edit: useId(), changes: useId() };
  const chipButton = useRef<HTMLButtonElement>(null);

  // Esc closes the payload popover and returns focus to the chip
  useEffect(() => {
    if (!chipOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setChipOpen(false);
      chipButton.current?.focus();
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [chipOpen]);
  const current = editing || result.edited ? text : built.text;
  const activeSources = built.sections.find((s) => s.key === active)?.sources ?? [];

  return (
    <Card className="gap-0 py-0" aria-labelledby="prompt-title">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#e9f0f8] px-6 py-3">
        <h2 id="prompt-title" className="wf-eyebrow text-muted-foreground">
          Prompt preview
        </h2>
        <span className="font-mono text-[11px] text-muted-foreground">
          {clip.label} · {result.appLabel}
        </span>
      </div>

      <div className="space-y-4 px-6 py-5">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={result.status} appLabel={result.appLabel} />
          {built.context ? (
            <div className="relative">
              <button
                ref={chipButton}
                type="button"
                aria-expanded={chipOpen}
                aria-controls={ids.chip}
                onClick={() => setChipOpen((o) => !o)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber/40 bg-amber-soft/40 px-3 font-mono text-xs text-ink"
              >
                @{basename(built.context.file)}, lines {built.context.startLine} to {built.context.endLine}
                <span aria-hidden className="grid size-4 place-items-center rounded-full bg-ink font-sans text-[10px] text-sky">
                  i
                </span>
                <span className="sr-only">Show what was sent</span>
              </button>
              {chipOpen && (
                <div id={ids.chip} role="note" className="absolute left-0 z-20 mt-2 w-80 rounded-2xl bg-surface p-4 text-sm shadow-[0_24px_48px_-20px_#14233b59] ring-1 ring-line">
                  <p className="font-semibold text-ink">Exactly what was sent</p>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-sky p-3 font-mono text-[12px] leading-5 text-ink">
                    {JSON.stringify({ file: built.context.file, lines: `${built.context.startLine}-${built.context.endLine}`, symbols: built.context.nearby }, null, 2)}
                  </pre>
                  <p className="mt-2 text-muted-foreground">Read only while you held the Prompt hotkey. No other file and no full file content was sent.</p>
                </div>
              )}
            </div>
          ) : (
            // ONB-06: without the IDE extension Prompt Mode works without the open file
            <span className="text-sm text-muted-foreground">
              {ideExtension ? (
                "No editor context: you chose Not now."
              ) : (
                <>
                  No editor context.{" "}
                  <Link href="/settings#app" className="m-link font-medium text-ink">
                    Add the IDE extension for file context
                  </Link>
                </>
              )}
            </span>
          )}
        </div>

        {built.tags
          .filter((t) => t.candidates.length > 1)
          .map((t) => (
            <div key={t.phrase} role="status" className="rounded-xl bg-sky px-4 py-3 text-sm text-ink">
              <p>
                {t.pickedOpen ? "Picked the open file" : "Using"} <span className="font-mono text-[13px]">{t.chosen}</span> for &ldquo;{t.phrase}&rdquo;.
              </p>
              <div className="mt-1 flex flex-wrap gap-x-4">
                {t.candidates
                  .filter((c) => c !== t.chosen)
                  .map((c) => (
                    <button key={c} type="button" onClick={() => onChoose(t.phrase, c)} className="m-link min-h-11 text-sm text-ink">
                      Use {c} instead
                    </button>
                  ))}
              </div>
            </div>
          ))}

        {editing ? (
          <div>
            <label htmlFor={ids.edit} className="block text-sm font-medium text-ink">
              Edit the prompt
            </label>
            <textarea
              id={ids.edit}
              rows={Math.max(5, text.split("\n").length + 1)}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-4 py-3 font-mono text-[14px] leading-6 text-ink"
            />
          </div>
        ) : result.edited ? (
          <pre className="rounded-xl bg-sky p-4 font-mono text-[14px] leading-6 whitespace-pre-wrap text-ink">{result.edited}</pre>
        ) : (
          <dl className="overflow-hidden rounded-xl ring-1 ring-line">
            {built.sections.map((s) => (
              <div
                key={s.key}
                tabIndex={0}
                aria-label={`${s.label}: ${s.lines.join(" ")}`}
                onMouseEnter={() => setActive(s.key)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(s.key)}
                onBlur={() => setActive(null)}
                className={cn("grid gap-1 px-4 py-3 transition-colors duration-150 sm:grid-cols-[7.5rem_1fr] sm:gap-4", active === s.key && "bg-amber-soft/25")}
              >
                <dt className="wf-eyebrow text-amber sm:pt-1">{s.label}</dt>
                <dd className="text-[15px] leading-relaxed text-ink">
                  {s.lines.length === 1 ? (
                    <Line text={s.lines[0]} />
                  ) : s.key === "steps" ? (
                    <ol className="list-decimal space-y-1 pl-5">
                      {s.lines.map((l) => (
                        <li key={l}>
                          <Line text={l} />
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <ul className="list-disc space-y-1 pl-5">
                      {s.lines.map((l) => (
                        <li key={l}>
                          <Line text={l} />
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="button" size="lg" onClick={() => onInsert(current)}>
            Insert
          </Button>
          <Button type="button" variant="quiet" className="h-12 px-5" aria-pressed={editing} onClick={() => setEditing((e) => !e)}>
            {editing ? "Done editing" : "Edit"}
          </Button>
          <Button type="button" variant="quiet" className="h-12 px-5" onClick={() => onCopy(current)}>
            Copy
          </Button>
          <Button type="button" variant="quiet" className="h-12 px-5" aria-expanded={changesOpen} aria-controls={ids.changes} onClick={() => setChangesOpen((o) => !o)}>
            What AI changed
          </Button>
          <DataReceipt mode="prompt" />
        </div>
      </div>

      {changesOpen && (
        <div id={ids.changes} className="border-t border-line px-6 py-5">
          <p className="text-sm text-muted-foreground">Hover or focus a section above to see the words it came from.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="wf-eyebrow text-[11px] text-muted-foreground">What you said</h3>
              <div className="mt-2">
                <Ramble raw={clip.raw} sources={activeSources} />
              </div>
            </div>
            <div>
              <h3 className="wf-eyebrow text-[11px] text-muted-foreground">Turned into code</h3>
              <ul className="mt-2 space-y-2 rounded-xl bg-sky p-4 text-sm text-ink">
                {built.tags.map((t) => (
                  <li key={t.phrase}>
                    <span className="font-mono text-[13px] line-through decoration-amber">{t.phrase}</span> became{" "}
                    <span className="rounded-full border border-amber/30 bg-amber-soft/40 px-2 py-0.5 font-mono text-xs">@{basename(t.chosen)}</span>
                  </li>
                ))}
                {built.terms.map((t, i) => (
                  <li key={`${t.from}-${i}`}>
                    <span className="font-mono text-[13px] line-through decoration-amber">{t.from}</span> became{" "}
                    <code className="rounded-md bg-amber-soft px-1.5 py-0.5 font-mono text-xs">{t.to}</code>
                  </li>
                ))}
                {!built.tags.length && !built.terms.length && <li className="text-muted-foreground">No file names or code terms in this prompt.</li>}
              </ul>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
