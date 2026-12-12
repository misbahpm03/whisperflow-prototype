"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { notify } from "@/lib/notify";
import { useAppStore, type Report } from "@/lib/store";

// SUP-03 "Meaning changed" report: a thumbs-down with three reasons. The text goes along only if the box is ticked.

const REASONS: { id: Report["reason"]; label: string }[] = [
  { id: "meaning", label: "The meaning changed" },
  { id: "word", label: "A word is wrong" },
  { id: "format", label: "The format is wrong" },
];

export function ReportButton({ entryId, raw, cleaned, reported }: { entryId: string; raw: string; cleaned: string; reported?: boolean }) {
  const addReport = useAppStore((s) => s.addReport);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<Report["reason"] | "">("");
  const [note, setNote] = useState("");
  const [attach, setAttach] = useState(false);
  const [error, setError] = useState(false);
  const id = useId();

  if (reported) {
    return <span className="inline-flex min-h-11 items-center rounded-full bg-[#f6e3c6] px-3 text-sm font-medium text-ink">Reported</span>;
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return setError(true);
    addReport({ entryId, reason, note: note.trim(), attached: attach ? { raw, cleaned } : null });
    setOpen(false);
    notify.success("Thanks, report sent", {
      description: attach ? "Your raw and cleaned text went with it." : "No text was sent, only the reason.",
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setReason("");
          setNote("");
          setAttach(false);
          setError(false);
          setOpen(true);
        }}
        aria-label="Report a problem with this result"
        title="Report a problem"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 text-sm font-medium text-ink"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M5 2.5h6.2a1.5 1.5 0 0 1 1.47 1.2l.9 4.5A1.5 1.5 0 0 1 12.1 10H9.5l.6 2.6a1.2 1.2 0 0 1-2.1 1L5 9.5V2.5ZM5 2.5H2.5v7H5" />
        </svg>
        Report
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-surface p-6 sm:max-w-md">
          <DialogHeader className="text-left">
            <DialogTitle className="font-serif text-2xl text-ink">What went wrong?</DialogTitle>
            <DialogDescription className="text-muted-foreground">Reports help us measure when clean-up changes what you meant.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <fieldset aria-describedby={error ? `${id}-e` : undefined}>
              <legend className="text-sm font-medium text-ink">Reason</legend>
              <div className="mt-1">
                {REASONS.map((r) => (
                  <label key={r.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-ink hover:bg-sky">
                    <input
                      type="radio"
                      name={`${id}-reason`}
                      checked={reason === r.id}
                      onChange={() => {
                        setReason(r.id);
                        setError(false);
                      }}
                      className="size-4 accent-[var(--wf-amber)]"
                    />
                    {r.label}
                  </label>
                ))}
              </div>
              {error && (
                <p id={`${id}-e`} role="alert" className="mt-1 text-sm font-medium text-[#8f1c15]">
                  Pick a reason first.
                </p>
              )}
            </fieldset>
            <div>
              <label htmlFor={`${id}-note`} className="text-sm font-medium text-ink">
                Note <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <textarea
                id={`${id}-note`}
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 py-2 text-ink"
              />
            </div>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
              <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} className="mt-0.5 size-4 accent-[var(--wf-amber)]" />
              <span>
                Attach the raw and cleaned text
                <span className="block text-muted-foreground">Off by default. Without it, only the reason and your note are sent.</span>
              </span>
            </label>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="quiet" size="lg" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="lg">
                Send report
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
