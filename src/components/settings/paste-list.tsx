"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { parseTermList } from "@/lib/learn";
import { useAccount, useAppStore } from "@/lib/store";

// ONB-07: seed the dictionary from a pasted list. One pass with sets, so thousands of lines stay quick.
export function PasteList({ compact }: { compact?: boolean }) {
  const account = useAccount();
  const setDictionary = useAppStore((s) => s.setDictionary);
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const id = useId();
  if (!account) return null;

  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        const { add, skipped } = parseTermList(text, account.dictionary.map((t) => t.term));
        if (!add.length && !skipped) return setResult("Paste some words first, one per line or separated by commas.");
        const stamp = Date.now();
        setDictionary((d) => [...add.map((term, i) => ({ id: `term-${stamp}-${i}`, term, soundsLike: "" })), ...d]);
        setResult(`Added ${add.length.toLocaleString("en-US")} ${add.length === 1 ? "term" : "terms"}, skipped ${skipped.toLocaleString("en-US")} ${skipped === 1 ? "duplicate" : "duplicates"}.`);
        setText("");
      }}
    >
      <label htmlFor={id} className="text-sm font-medium text-ink">
        Paste a list
      </label>
      {!compact && <p className="text-sm text-muted-foreground">Names, product words and repo terms, one per line or separated by commas. Case is kept as you paste it.</p>}
      <textarea
        id={id}
        rows={compact ? 5 : 4}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"kubectl\nTinroof\nMehnaz"}
        spellCheck={false}
        className="w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 py-2 font-mono text-sm text-ink"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="quiet" className="h-11 px-5">
          Add these words
        </Button>
        <p role="status" className="text-sm font-medium text-ink">
          {result}
        </p>
      </div>
    </form>
  );
}
