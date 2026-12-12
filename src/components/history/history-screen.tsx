"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChangesPanel } from "@/components/dictate/changes-panel";
import { DataReceipt } from "@/components/dictate/data-receipt";
import { ReportButton } from "@/components/dictate/report-button";
import { RerunPanel } from "@/components/history/rerun-panel";
import {
  EditEntry,
  LearnPrompt,
  learnOffer,
} from "@/components/history/edit-entry";
import { PlayButton } from "@/components/history/play-button";
import { audioKept, type RerunKind } from "@/lib/rerun";
import { effectiveSettings, withinRetention } from "@/lib/policy";
import { STATUS_LABEL, StatusBadge } from "@/components/dictate/status-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { splitSentences, findGuarded } from "@/lib/guard";
import {
  didNotInsert,
  filterHistory,
  groupByDay,
  highlight,
  type Range,
} from "@/lib/history-search";
import { TARGETS, targetLabel } from "@/lib/mock/targets";
import { notify } from "@/lib/notify";
import { useNow } from "@/lib/clock";
import { isOnlineNow } from "@/lib/online";
import { useAccount, useAppStore, type HistoryEntry } from "@/lib/store";
import { cn } from "@/lib/utils";

// History (build step 3): HIS-01 list, HIS-02 search, HIS-03 copy or re-insert, HIS-06 delete,
// plus the retry of a failed entry (CAP-07). Re-running an entry (HIS-04) comes later.

const PAGE = 50;
const LEVEL_LABEL = {
  off: "Off",
  light: "Light",
  standard: "Standard",
} as const;
const RANGES: { id: Range; label: string }[] = [
  { id: "all", label: "All" },
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 days" },
  { id: "14d", label: "Last 14 days" },
];
const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
const field =
  "h-12 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 text-ink";

export function HistoryScreen() {
  const account = useAccount();
  // ADM-03: entries older than the team's retention cap are hidden
  const effective = account ? effectiveSettings(account) : null;
  const cap = effective?.locks.retentionDays ?? 0;
  const clockNow = useNow();
  const history = useMemo(
    () => (account?.history ?? []).filter((h) => withinRetention(h.at, clockNow, cap)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [account?.history, cap, clockNow.toDateString()]
  );
  const hiddenByPolicy = (account?.history.length ?? 0) - history.length;
  const updateHistory = useAppStore((s) => s.updateHistory);
  const deleteHistory = useAppStore((s) => s.deleteHistory);
  const restoreHistory = useAppStore((s) => s.restoreHistory);
  const insertText = useAppStore((s) => s.insertText);

  const [query, setQuery] = useState("");
  const [app, setApp] = useState("all");
  const [range, setRange] = useState<Range>("all");
  const [notInApp, setNotInApp] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [openDiff, setOpenDiff] = useState<string | null>(null);
  const [rerun, setRerun] = useState<{ id: string; kind: RerunKind } | null>(
    null,
  );
  // DIC-02: the entry being edited, and a fix offered to the dictionary
  const [editing, setEditing] = useState<string | null>(null);
  const [offer, setOffer] = useState<{
    id: string;
    pair: { from: string; to: string };
  } | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [announce, setAnnounce] = useState("");
  const ids = { q: useId(), app: useId(), range: useId() };

  const missed = history.filter(didNotInsert).length;
  const audioDays = effective?.settings.audioDays ?? 7;
  const clock = useNow();
  const filtered = useMemo(
    () => filterHistory(history, { query, app, range, notInApp }, clock),
    [history, query, app, range, notInApp, clock],
  );
  const spelling = account?.settings.spelling ?? "us";
  const groups = useMemo(
    () => groupByDay(filtered.slice(0, shown), clock, spelling),
    [filtered, shown, clock, spelling],
  );
  const filtering =
    !!query.trim() || app !== "all" || range !== "all" || notInApp;

  // status changes (retrying, retried) are read out
  const prev = useRef(new Map<string, HistoryEntry["status"]>());
  useEffect(() => {
    for (const h of history) {
      const before = prev.current.get(h.id);
      if (before && before !== h.status)
        setAnnounce(`Entry from ${time(h.at)}: ${STATUS_LABEL[h.status]}.`);
    }
    prev.current = new Map(history.map((h) => [h.id, h.status]));
  }, [history]);

  const copy = async (h: HistoryEntry) => {
    try {
      await navigator.clipboard.writeText(h.final);
      notify.success("Copied", {
        description: `The entry from ${time(h.at)}.`,
      });
    } catch {
      notify.error("Couldn't copy", "pasting-fails", {
        description: "Your browser blocked the clipboard.",
      });
    }
  };

  /** HIS-03: into the Dictate field that last had the cursor. */
  const insert = (text: string) => {
    const { session, accounts } = useAppStore.getState();
    const d = session ? accounts[session]?.dictate : null;
    const target =
      d?.lastCursor && d.cursor[d.lastCursor] ? d.lastCursor : null;
    const never = session
      ? (accounts[session] ? effectiveSettings(accounts[session]).settings.neverListen : [])
      : [];
    if (target && never.includes(target)) {
      return notify.info(
        `WhisperFlow doesn't listen in ${targetLabel(target)}`,
        {
          description: "Nothing was inserted. Change it in Settings, Privacy.",
        },
      );
    }
    if (!target) {
      return notify.error("No text field in focus", "pasting-fails", {
        description: "Open Dictate and click a text field, then insert again.",
      });
    }
    insertText(target, text);
    notify.success(`Inserted into ${targetLabel(target)}`, {
      description: (
        <Link
          href="/dictate"
          className="font-medium text-ink underline decoration-amber underline-offset-4"
        >
          See it on Dictate
        </Link>
      ),
    });
  };

  const retry = (h: HistoryEntry) => {
    updateHistory(h.id, { status: "retrying" });
    setTimeout(() => {
      if (isOnlineNow()) {
        updateHistory(h.id, { status: "retried" });
        notify.success("Retried", {
          description:
            "The text is in History. It did not go into the app you have open.",
        });
      } else {
        updateHistory(h.id, { status: "needs retry" });
        notify.error("Still offline", "pasting-fails", {
          description: "Try again when you're back online.",
        });
      }
    }, 1500);
  };

  const remove = (targetIds: string[], what: string) => {
    const gone = deleteHistory(targetIds);
    setSelected(new Set());
    setOpenDiff(null);
    notify.success(what, {
      duration: 5000,
      action: { label: "Undo", onClick: () => restoreHistory(gone) },
    });
  };

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const clearFilters = () => {
    setQuery("");
    setApp("all");
    setRange("all");
    setNotInApp(false);
  };

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-4xl text-ink">History</h1>
        {history.length > 0 && (
          <Button
            type="button"
            variant="quiet"
            className="h-11 px-5"
            onClick={() => setConfirmAll(true)}
          >
            Delete all
          </Button>
        )}
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
        Every dictation, newest first. It stays on this device. Copy or insert
        any entry again.
      </p>
      {cap > 0 && (
        <p role="status" className="mt-3 flex items-center gap-1.5 text-sm text-ink">
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="7" width="10" height="7" rx="1.5" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
          </svg>
          Your team keeps history for {cap} days. Set by your team admin
          {hiddenByPolicy > 0 ? `, so ${hiddenByPolicy} older ${hiddenByPolicy === 1 ? "entry is" : "entries are"} hidden.` : "."}
        </p>
      )}

      {missed > 0 && (
        <button
          type="button"
          aria-pressed={notInApp}
          onClick={() => setNotInApp((v) => !v)}
          className="mt-6 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-[#f6e3c6] px-4 text-left text-sm font-medium text-ink ring-1 ring-amber/30"
        >
          {missed} {missed === 1 ? "dictation didn't" : "dictations didn't"}{" "}
          reach an app
          <span className="underline decoration-amber underline-offset-4">
            {notInApp ? "Show all" : "Show them"}
          </span>
        </button>
      )}

      {history.length === 0 ? (
        <p className="mt-10 text-ink">
          No dictations yet.{" "}
          <Link href="/dictate" className="m-link">
            Go to Dictate
          </Link>{" "}
          to make your first one.
        </p>
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_11rem_11rem]">
            <div>
              <label
                htmlFor={ids.q}
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Search
              </label>
              <input
                id={ids.q}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Words in what you said"
                className={field}
              />
            </div>
            <div>
              <label
                htmlFor={ids.app}
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                App
              </label>
              <select
                id={ids.app}
                value={app}
                onChange={(e) => setApp(e.target.value)}
                className={field}
              >
                <option value="all">All apps</option>
                {TARGETS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
                <option value="file">File upload</option>
              </select>
            </div>
            <div>
              <label
                htmlFor={ids.range}
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Date
              </label>
              <select
                id={ids.range}
                value={range}
                onChange={(e) => setRange(e.target.value as Range)}
                className={field}
              >
                {RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex min-h-11 flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {filtering
                ? `${filtered.length} ${filtered.length === 1 ? "match" : "matches"}`
                : `${history.length} entries`}
            </p>
            {selected.size > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-ink">
                  {selected.size} selected
                </span>
                <Button
                  type="button"
                  variant="quiet"
                  className="h-11 px-4"
                  onClick={() => setSelected(new Set())}
                >
                  Clear selection
                </Button>
                <Button
                  type="button"
                  className="h-11 px-4"
                  onClick={() =>
                    remove(
                      [...selected],
                      selected.size === 1
                        ? "Deleted 1 entry"
                        : `Deleted ${selected.size} entries`,
                    )
                  }
                >
                  Delete selected
                </Button>
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-surface px-6 py-8 text-center ring-1 ring-line">
              <p className="font-medium text-ink">No matches</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try other words, or clear the filters.
              </p>
              <Button
                type="button"
                variant="quiet"
                className="mt-4 h-11 px-5"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            groups.map((g) => (
              <section
                key={g.label}
                aria-labelledby={`day-${g.label}`}
                className="mt-8"
              >
                <h2
                  id={`day-${g.label}`}
                  className="wf-eyebrow text-muted-foreground"
                >
                  {g.label}
                </h2>
                <ul className="mt-3 space-y-3">
                  {g.entries.map((h) => {
                    const t = time(h.at);
                    const open = openDiff === h.id;
                    // HIS-04 with CAP-06: audio is kept for the chosen days; after that only Copy and Insert (and Delete) are left
                    const hasAudio = audioKept(
                      h.at,
                      clock,
                      audioDays,
                      account?.audioClearedAt ?? null,
                    );
                    return (
                      <li
                        key={h.id}
                        className="overflow-hidden rounded-2xl bg-surface ring-1 ring-line"
                      >
                        <div className="flex gap-3 px-4 py-4 sm:px-5">
                          <input
                            type="checkbox"
                            checked={selected.has(h.id)}
                            onChange={() => toggle(h.id)}
                            aria-label={`Select entry from ${t}`}
                            className="mt-1 size-5 shrink-0 accent-[var(--wf-amber)]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                              <span className="font-semibold text-ink">
                                {targetLabel(h.app)}
                              </span>
                              <span aria-hidden>·</span>
                              <time dateTime={h.at}>{t}</time>
                              <span aria-hidden>·</span>
                              <span>{h.words} words</span>
                              <span aria-hidden>·</span>
                              <span>
                                {h.mode === "file"
                                  ? "File"
                                  : h.mode === "prompt"
                                    ? "Prompt"
                                    : "Dictation"}
                              </span>
                              <span aria-hidden>·</span>
                              <span>clean-up {LEVEL_LABEL[h.level]}</span>
                              <span className="ml-auto">
                                <StatusBadge status={h.status} />
                              </span>
                            </div>
                            {h.translatedFrom && (
                              <p className="mt-2 text-sm text-muted-foreground">
                                <span className="font-medium text-ink">
                                  Original ({h.translatedFrom}):
                                </span>{" "}
                                {h.raw}
                              </p>
                            )}
                            {editing === h.id ? (
                              <EditEntry
                                entry={h}
                                onClose={() => setEditing(null)}
                                onSay={setAnnounce}
                                onSaved={(before, after) => {
                                  setEditing(null);
                                  const pair = learnOffer(
                                    before,
                                    after,
                                    account?.dictionary ?? [],
                                    account?.learnDismissed ?? [],
                                  );
                                  setOffer(pair ? { id: h.id, pair } : null);
                                }}
                              />
                            ) : (
                              <p className="mt-2 leading-relaxed whitespace-pre-wrap text-ink">
                                {highlight(h.final, query).map((p, i) =>
                                  p.hit ? (
                                    <mark
                                      key={i}
                                      className="rounded-sm bg-amber-soft text-ink"
                                    >
                                      {p.text}
                                    </mark>
                                  ) : (
                                    <span key={i}>{p.text}</span>
                                  ),
                                )}
                              </p>
                            )}
                            {offer?.id === h.id && (
                              <LearnPrompt
                                pair={offer.pair}
                                onDone={() => setOffer(null)}
                                onSay={setAnnounce}
                              />
                            )}
                            {/* INT-02, INT-03: what this entry was sent to */}
                            {h.actions?.map((x, i) => (
                              <p key={i} className="mt-1 text-sm text-ink">
                                <Link
                                  href={x.href}
                                  className="m-link font-medium"
                                >
                                  {x.label}
                                </Link>
                              </p>
                            ))}
                            {!hasAudio && (
                              <p className="mt-2 text-sm text-muted-foreground">
                                {account?.audioClearedAt &&
                                new Date(h.at) <=
                                  new Date(account.audioClearedAt)
                                  ? "Audio deleted. Text only."
                                  : `Audio deleted after ${audioDays} ${audioDays === 1 ? "day" : "days"}. Text only.`}
                              </p>
                            )}
                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                              {[
                                ...(hasAudio
                                  ? [
                                      {
                                        label: "What AI changed",
                                        aria: `What AI changed in the entry from ${t}`,
                                        on: () =>
                                          setOpenDiff(open ? null : h.id),
                                        expanded: open,
                                      },
                                    ]
                                  : []),
                                {
                                  label: "Copy",
                                  aria: `Copy entry from ${t}`,
                                  on: () => void copy(h),
                                },
                                {
                                  label: "Insert",
                                  aria: `Insert entry from ${t}`,
                                  on: () => insert(h.final),
                                },
                                {
                                  label: "Edit",
                                  aria: `Edit entry from ${t}`,
                                  on: () =>
                                    setEditing(editing === h.id ? null : h.id),
                                  expanded: editing === h.id,
                                },
                                ...(h.status === "needs retry"
                                  ? [
                                      {
                                        label: "Retry",
                                        aria: `Retry entry from ${t}`,
                                        on: () => retry(h),
                                      },
                                    ]
                                  : []),
                                {
                                  label: "Delete",
                                  aria: `Delete entry from ${t}`,
                                  on: () => remove([h.id], "Deleted 1 entry"),
                                },
                              ].map((a) => (
                                <button
                                  key={a.label}
                                  type="button"
                                  aria-label={a.aria}
                                  aria-expanded={a.expanded}
                                  onClick={a.on}
                                  className={cn(
                                    "m-link min-h-11 text-sm text-ink",
                                    a.label === "Retry" && "font-semibold",
                                  )}
                                >
                                  {a.label}
                                </button>
                              ))}
                              <DataReceipt mode={h.mode} />
                              {/* HIS-05: only while the audio is kept */}
                              {hasAudio && (
                                <PlayButton
                                  text={h.raw}
                                  label={`entry from ${t}`}
                                />
                              )}
                              {hasAudio && (
                                <ReportButton
                                  entryId={h.id}
                                  raw={h.raw}
                                  cleaned={h.final}
                                  reported={h.reported}
                                />
                              )}
                            </div>
                            {hasAudio && (
                              <div
                                role="group"
                                aria-label={`Re-run entry from ${t}`}
                                className="mt-2 flex flex-wrap items-center gap-2"
                              >
                                <span className="text-sm text-muted-foreground">
                                  Re-run as
                                </span>
                                {(["raw", "clean", "prompt"] as const).map(
                                  (k) => (
                                    <button
                                      key={k}
                                      type="button"
                                      aria-pressed={
                                        rerun?.id === h.id && rerun.kind === k
                                      }
                                      aria-label={`Re-run entry from ${t} as ${k === "raw" ? "Raw" : k === "clean" ? "Clean" : "Prompt"}`}
                                      onClick={() => {
                                        setOpenDiff(null);
                                        setRerun(
                                          rerun?.id === h.id && rerun.kind === k
                                            ? null
                                            : { id: h.id, kind: k },
                                        );
                                      }}
                                      className={cn(
                                        "min-h-11 rounded-full border px-4 text-sm font-medium",
                                        rerun?.id === h.id && rerun.kind === k
                                          ? "border-ink bg-ink text-sky"
                                          : "border-[var(--line-strong)] text-ink",
                                      )}
                                    >
                                      {k === "raw"
                                        ? "Raw"
                                        : k === "clean"
                                          ? "Clean"
                                          : "Prompt"}
                                    </button>
                                  ),
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                        {open && (
                          <ChangesPanel
                            raw={h.raw}
                            final={h.final}
                            guarded={splitSentences(h.raw).flatMap(findGuarded)}
                            dict={h.dict}
                            snippets={h.snippets}
                            corrections={h.corrections}
                            translatedFrom={h.translatedFrom}
                            onReinsert={insert}
                            reinsertLabel="Insert this version"
                          />
                        )}
                        {rerun?.id === h.id && hasAudio && (
                          <RerunPanel
                            entry={h}
                            kind={rerun.kind}
                            onClose={() => setRerun(null)}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))
          )}

          {filtered.length > shown && (
            <Button
              type="button"
              variant="quiet"
              className="mt-6 h-11 px-5"
              onClick={() => setShown((n) => n + PAGE)}
            >
              Show more ({filtered.length - shown} left)
            </Button>
          )}
        </>
      )}

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <AlertDialog open={confirmAll} onOpenChange={setConfirmAll}>
        <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl text-ink">
              Delete all history?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This removes all {history.length} entries and their audio from
              this device. You can undo it for a few seconds.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel variant="quiet" size="lg">
              Keep them
            </AlertDialogCancel>
            <AlertDialogAction
              size="lg"
              onClick={() => {
                setConfirmAll(false);
                remove(
                  history.map((h) => h.id),
                  "Deleted all history",
                );
              }}
            >
              Delete all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
