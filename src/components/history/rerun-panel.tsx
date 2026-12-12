"use client";

import { useMemo } from "react";
import { ChangesPanel } from "@/components/dictate/changes-panel";
import { Button } from "@/components/ui/button";
import { countWords, processClip } from "@/lib/dictation";
import { findGuarded, splitSentences } from "@/lib/guard";
import { findClip, findPromptClip } from "@/lib/mock/clips";
import { KNOWN_IDENTIFIERS, OPEN_FILE, WORKSPACE_FILES } from "@/lib/mock/workspace";
import { notify } from "@/lib/notify";
import { buildPrompt } from "@/lib/prompt";
import { goalOnlyPrompt, type RerunKind } from "@/lib/rerun";
import { effectiveRule } from "@/lib/rules";
import { activeTeamExtras } from "@/lib/team";
import { now } from "@/lib/clock";
import { useAccount, useAppStore, type HistoryEntry } from "@/lib/store";

// HIS-04: re-run one entry as Raw, Clean (today's level, dictionary, snippets and guard) or Prompt.

const NAME: Record<RerunKind, string> = { raw: "Raw", clean: "Clean", prompt: "Prompt" };

export function RerunPanel({ entry, kind, onClose }: { entry: HistoryEntry; kind: RerunKind; onClose: () => void }) {
  const account = useAccount()!;
  const updateHistory = useAppStore((s) => s.updateHistory);

  const result = useMemo(() => {
    const level = effectiveRule(account.settings.rules, entry.app, account.settings.cleanupLevel).level;
    // a seeded entry has no clip: its saved text stands in for the clip's levels
    const clip = findClip(entry.clipId) ?? { raw: entry.raw, light: entry.cleaned, standard: entry.cleaned };
    const clean = () => {
      const r = processClip(clip, level, account.dictionary, account.snippets, activeTeamExtras(account.team, { terms: account.dictionary, snippets: account.snippets }, now()));
      return r.silent ? { text: entry.raw, dict: [], snippets: [] } : { text: r.final, dict: r.dict, snippets: r.snippets };
    };
    if (kind === "raw") return { text: entry.raw, dict: [], snippets: [], note: "Your words exactly as heard." };
    if (kind === "clean") return { ...clean(), note: `Clean-up ${level === "off" ? "off" : level === "light" ? "Light" : "Standard"}, with your dictionary and snippets as they are today.` };
    const pclip = findPromptClip(entry.clipId);
    if (pclip) {
      const built = buildPrompt(pclip, { files: WORKSPACE_FILES, openFile: OPEN_FILE, known: KNOWN_IDENTIFIERS, context: null });
      return { text: built.text, dict: [], snippets: [], note: "The prompt for this clip, without editor context." };
    }
    return { text: goalOnlyPrompt(clean().text), dict: [], snippets: [], note: "Goal only, from your cleaned words. Nothing was added that you didn't say." };
  }, [account, entry, kind]);

  const same = result.text === entry.final;

  return (
    <div className="border-t border-line bg-[#f7fafd]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5">
        <div>
          <h3 className="font-semibold text-ink">Re-run as {NAME[kind]}</h3>
          <p role="status" className="text-sm text-muted-foreground">
            {result.note} {same && "Same text as now."}
          </p>
        </div>
        <Button type="button" variant="quiet" className="h-11 px-5" onClick={onClose}>
          Keep the old one
        </Button>
      </div>
      <ChangesPanel
        key={result.text}
        raw={entry.raw}
        final={result.text}
        guarded={splitSentences(entry.raw).flatMap(findGuarded)}
        dict={result.dict}
        snippets={result.snippets}
        reinsertLabel="Replace the entry's text"
        onReinsert={(text) => {
          updateHistory(entry.id, { final: text, words: countWords(text), dict: result.dict, snippets: result.snippets });
          notify.success("Entry updated", { description: `Re-run as ${NAME[kind]}. The old text is replaced.` });
          onClose();
        }}
      />
    </div>
  );
}
