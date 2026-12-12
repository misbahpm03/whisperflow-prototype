"use client";

import { useId, useState } from "react";
import { field, Panel, saved } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { PasteList } from "@/components/settings/paste-list";
import type { Term } from "@/lib/mock/settings";
import { useAccount, useAppStore } from "@/lib/store";

// DIC-01: your words, spelled exactly as you save them. "Sounds like" catches how speech-to-text hears them.

function TermForm({
  initial,
  submitLabel,
  others,
  onSave,
  onCancel,
}: {
  initial: { term: string; soundsLike: string };
  submitLabel: string;
  others: Term[];
  onSave: (t: { term: string; soundsLike: string }) => void;
  onCancel?: () => void;
}) {
  const id = useId();
  const [term, setTerm] = useState(initial.term);
  const [soundsLike, setSoundsLike] = useState(initial.soundsLike);
  const [error, setError] = useState("");

  return (
    <form
      className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        const t = term.trim();
        if (!t) return setError("Enter a word or name.");
        if (others.some((o) => o.term.toLowerCase() === t.toLowerCase())) return setError(`${t} is already in your dictionary.`);
        setError("");
        onSave({ term: t, soundsLike: soundsLike.trim() });
        if (!onCancel) {
          setTerm("");
          setSoundsLike("");
        }
      }}
    >
      <div>
        <label htmlFor={`${id}-t`} className="text-sm font-medium text-ink">
          Word or name
        </label>
        <input
          id={`${id}-t`}
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-e` : undefined}
          autoComplete="off"
          spellCheck={false}
          className={`${field} mt-1.5`}
          placeholder="kubectl"
        />
      </div>
      <div>
        <label htmlFor={`${id}-s`} className="text-sm font-medium text-ink">
          Sounds like <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <input
          id={`${id}-s`}
          value={soundsLike}
          onChange={(e) => setSoundsLike(e.target.value)}
          autoComplete="off"
          className={`${field} mt-1.5`}
          placeholder="cube cuttle"
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" className="h-12 px-5">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="quiet" className="h-12 px-4" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
      {error && (
        <p id={`${id}-e`} role="alert" className="text-sm font-medium text-[#8f1c15] sm:col-span-3">
          {error}
        </p>
      )}
    </form>
  );
}

const PAGE = 50;

export function DictionaryPanel() {
  const account = useAccount();
  const setDictionary = useAppStore((s) => s.setDictionary);
  const [editing, setEditing] = useState<string | null>(null);
  const terms = account!.dictionary;
  // ONB-07: big lists show 50 at a time
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(terms.length / PAGE));
  const at = Math.min(page, pages - 1);
  const shown = terms.slice(at * PAGE, at * PAGE + PAGE);

  return (
    <Panel
      title="Dictionary"
      intro="Names and terms WhisperFlow should always spell your way. After clean-up, anything that matches a word or its sounds-like hint becomes that word, with its case kept exactly."
    >
      <TermForm
        initial={{ term: "", soundsLike: "" }}
        submitLabel="Add"
        others={terms}
        onSave={(t) => {
          setDictionary((d) => [{ ...t, id: `term-${Date.now()}` }, ...d]);
          saved(`${t.term} is in your dictionary.`);
        }}
      />
      <div className="mt-5 border-t border-line pt-5">
        <PasteList />
      </div>
      <h3 className="mt-6 text-sm font-medium text-ink">
        {terms.length.toLocaleString("en-US")} {terms.length === 1 ? "word" : "words"}
        {pages > 1 && <span className="font-normal text-muted-foreground"> · page {at + 1} of {pages}</span>}
      </h3>
      <ul className="mt-2 divide-y divide-line">
        {shown.map((t) =>
          editing === t.id ? (
            <li key={t.id} className="py-3">
              <TermForm
                initial={t}
                submitLabel="Save"
                others={terms.filter((o) => o.id !== t.id)}
                onCancel={() => setEditing(null)}
                onSave={(n) => {
                  setDictionary((d) => d.map((o) => (o.id === t.id ? { ...o, ...n } : o)));
                  setEditing(null);
                  saved(`${n.term} is saved.`);
                }}
              />
            </li>
          ) : (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <p className="text-ink">
                <span className="font-mono font-medium">{t.term}</span>
                {t.soundsLike && <span className="ml-2 text-sm text-muted-foreground">sounds like &ldquo;{t.soundsLike}&rdquo;</span>}
              </p>
              <div className="flex gap-1">
                <Button type="button" variant="quiet" className="h-11 px-4" aria-label={`Edit ${t.term}`} onClick={() => setEditing(t.id)}>
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="quiet"
                  className="h-11 px-4"
                  aria-label={`Delete ${t.term}`}
                  onClick={() => {
                    setDictionary((d) => d.filter((o) => o.id !== t.id));
                    saved(`${t.term} is removed.`);
                  }}
                >
                  Delete
                </Button>
              </div>
            </li>
          )
        )}
      </ul>
      {pages > 1 && (
        <nav aria-label="Dictionary pages" className="mt-3 flex flex-wrap items-center gap-3">
          <Button type="button" variant="quiet" className="h-11 px-4" disabled={at === 0} onClick={() => setPage(at - 1)}>
            Previous 50
          </Button>
          <Button type="button" variant="quiet" className="h-11 px-4" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>
            Next 50
          </Button>
          <span className="text-sm text-muted-foreground">
            {at * PAGE + 1} to {Math.min(terms.length, at * PAGE + PAGE)} of {terms.length.toLocaleString("en-US")}
          </span>
        </nav>
      )}
      {/* TEM-04: the team's shared terms, read-only here; they're edited on Team */}
      {account!.team && account!.team.terms.length > 0 && (
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-medium text-ink">
            From {account!.team.name} <span className="ml-1 rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">Team</span>
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">Shared with your team. They apply after your own words, so your spelling wins.</p>
          <ul className="mt-2 divide-y divide-line">
            {account!.team.terms.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-2 py-2">
                <span className="font-mono font-medium text-ink">{t.term}</span>
                {t.soundsLike && <span className="text-sm text-muted-foreground">sounds like &ldquo;{t.soundsLike}&rdquo;</span>}
                <span className="ml-auto rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">Team</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}
