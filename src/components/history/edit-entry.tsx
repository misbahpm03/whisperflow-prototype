"use client";

import { useId, useState } from "react";
import { field } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { countWords } from "@/lib/dictation";
import { pairKey, replacedPhrase } from "@/lib/learn";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore, type HistoryEntry } from "@/lib/store";

// DIC-02: edit an entry; a one-word or short-phrase fix offers to teach the dictionary.

export function EditEntry({
  entry,
  onClose,
  onSaved,
  onSay,
}: {
  entry: HistoryEntry;
  onClose: () => void;
  onSaved: (before: string, after: string) => void;
  onSay: (s: string) => void;
}) {
  const updateHistory = useAppStore((s) => s.updateHistory);
  const [text, setText] = useState(entry.final);
  const id = useId();
  return (
    <form
      className="mt-2 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        const next = text.trim();
        if (!next || next === entry.final) return onClose();
        updateHistory(entry.id, { final: next, words: countWords(next) });
        onSay("Saved your edit.");
        onSaved(entry.final, next);
      }}
    >
      <label htmlFor={id} className="text-sm font-medium text-ink">
        Edit the text
      </label>
      <textarea id={id} rows={3} value={text} onChange={(e) => setText(e.target.value)} autoFocus className="w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 py-2 text-ink" />
      <div className="flex gap-2">
        <Button type="submit" className="h-11 px-5">
          Save
        </Button>
        <Button type="button" variant="quiet" className="h-11 px-4" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

/** Should this edit be offered to the dictionary? Not when it's known, or the user said No to it. */
export function learnOffer(before: string, after: string, terms: { term: string }[], dismissed: string[]) {
  const pair = replacedPhrase(before, after);
  if (!pair) return null;
  if (terms.some((t) => t.term.toLowerCase() === pair.to.toLowerCase())) return null;
  if (dismissed.includes(pairKey(pair))) return null;
  return pair;
}

export function LearnPrompt({ pair, onDone, onSay }: { pair: { from: string; to: string }; onDone: () => void; onSay: (s: string) => void }) {
  const account = useAccount()!;
  const setDictionary = useAppStore((s) => s.setDictionary);
  const patchAccount = useAppStore((s) => s.patchAccount);
  const [hint, setHint] = useState(pair.from);
  const id = useId();
  return (
    <div role="alert" className="mt-3 rounded-xl bg-[#d9e8f6] px-4 py-3 text-sm text-ink">
      <p className="font-semibold">Add {pair.to} to your dictionary?</p>
      <p className="mt-0.5">Next time WhisperFlow hears it, it writes {pair.to}.</p>
      <div className="mt-2 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={id} className="text-xs font-medium text-ink">
            Sounds like
          </label>
          <input id={id} value={hint} onChange={(e) => setHint(e.target.value)} className={`${field} mt-1 h-11 w-56`} />
        </div>
        <Button
          type="button"
          className="h-11 px-5"
          onClick={() => {
            if (!account.dictionary.some((t) => t.term.toLowerCase() === pair.to.toLowerCase())) {
              setDictionary((d) => [{ id: `term-${Date.now()}`, term: pair.to, soundsLike: hint.trim() }, ...d]);
            }
            onSay(`${pair.to} is in your dictionary.`);
            notify.success(`${pair.to} is in your dictionary`, { description: hint.trim() ? `Sounds like "${hint.trim()}".` : undefined });
            onDone();
          }}
        >
          Yes, add it
        </Button>
        <Button
          type="button"
          variant="quiet"
          className="h-11 px-4"
          onClick={() => {
            patchAccount((a) => ({ learnDismissed: [...a.learnDismissed, pairKey(pair)] }));
            onSay("Not added. We won't ask about this fix again.");
            onDone();
          }}
        >
          No
        </Button>
      </div>
    </div>
  );
}
