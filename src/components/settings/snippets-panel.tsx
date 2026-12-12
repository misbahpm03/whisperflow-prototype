"use client";

import { useId, useState } from "react";
import { field, Panel, saved } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { useAccount, useAppStore } from "@/lib/store";

// DIC-03: say a short cue, get saved text. Runs after the dictionary, before the meaning guard.

type Snip = { id: string; cue: string; text: string };

function SnippetForm({
  initial,
  submitLabel,
  others,
  onSave,
  onCancel,
}: {
  initial: { cue: string; text: string };
  submitLabel: string;
  others: Snip[];
  onSave: (s: { cue: string; text: string }) => void;
  onCancel?: () => void;
}) {
  const id = useId();
  const [cue, setCue] = useState(initial.cue);
  const [text, setText] = useState(initial.text);
  const [error, setError] = useState<{ on: "cue" | "text"; msg: string } | null>(null);

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const c = cue.trim().replace(/\s+/g, " ");
        if (!c) return setError({ on: "cue", msg: "Enter the words you'll say." });
        if (c.split(" ").length < 2) return setError({ on: "cue", msg: "Use at least two words, so it never expands by accident." });
        if (others.some((o) => o.cue.toLowerCase() === c.toLowerCase())) return setError({ on: "cue", msg: `"${c}" is already a snippet.` });
        if (!text.trim()) return setError({ on: "text", msg: "Enter the text to insert." });
        setError(null);
        onSave({ cue: c, text: text.trim() });
        if (!onCancel) {
          setCue("");
          setText("");
        }
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
        <div>
          <label htmlFor={`${id}-c`} className="text-sm font-medium text-ink">
            When I say
          </label>
          <input
            id={`${id}-c`}
            value={cue}
            onChange={(e) => setCue(e.target.value)}
            placeholder="my zoom link"
            autoComplete="off"
            aria-invalid={error?.on === "cue"}
            aria-describedby={error?.on === "cue" ? `${id}-e` : undefined}
            className={`${field} mt-1.5`}
          />
        </div>
        <div>
          <label htmlFor={`${id}-t`} className="text-sm font-medium text-ink">
            Insert this
          </label>
          <textarea
            id={`${id}-t`}
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-invalid={error?.on === "text"}
            aria-describedby={error?.on === "text" ? `${id}-e` : undefined}
            className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[#fbfdff] px-3 py-2 text-ink aria-invalid:border-[#8f1c15]"
          />
        </div>
      </div>
      {error && (
        <p id={`${id}-e`} role="alert" className="text-sm font-medium text-[#8f1c15]">
          {error.msg}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" className="h-11 px-5">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="quiet" className="h-11 px-4" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

export function SnippetsPanel() {
  const account = useAccount();
  const setSnippets = useAppStore((s) => s.setSnippets);
  const [editing, setEditing] = useState<string | null>(null);
  const list = account!.snippets;

  return (
    <Panel title="Snippets" intro="Say a short cue and WhisperFlow inserts the saved text. The whole cue has to match, so one word never expands.">
      <SnippetForm
        initial={{ cue: "", text: "" }}
        submitLabel="Add snippet"
        others={list}
        onSave={(n) => {
          setSnippets((s) => [{ ...n, id: `snip-${Date.now()}` }, ...s]);
          saved(`"${n.cue}" is a snippet.`);
        }}
      />
      <ul className="mt-6 divide-y divide-line">
        {list.map((x) =>
          editing === x.id ? (
            <li key={x.id} className="py-3">
              <SnippetForm
                initial={x}
                submitLabel="Save"
                others={list.filter((o) => o.id !== x.id)}
                onCancel={() => setEditing(null)}
                onSave={(n) => {
                  setSnippets((s) => s.map((o) => (o.id === x.id ? { ...o, ...n } : o)));
                  setEditing(null);
                  saved(`"${n.cue}" is saved.`);
                }}
              />
            </li>
          ) : (
            <li key={x.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-medium text-ink">&ldquo;{x.cue}&rdquo;</p>
                <p className="mt-0.5 font-mono text-sm break-all whitespace-pre-line text-muted-foreground">{x.text}</p>
              </div>
              <div className="flex gap-1">
                <Button type="button" variant="quiet" className="h-11 px-4" aria-label={`Edit snippet ${x.cue}`} onClick={() => setEditing(x.id)}>
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="quiet"
                  className="h-11 px-4"
                  aria-label={`Delete snippet ${x.cue}`}
                  onClick={() => {
                    setSnippets((s) => s.filter((o) => o.id !== x.id));
                    saved(`"${x.cue}" is removed.`);
                  }}
                >
                  Delete
                </Button>
              </div>
            </li>
          )
        )}
      </ul>
    </Panel>
  );
}
