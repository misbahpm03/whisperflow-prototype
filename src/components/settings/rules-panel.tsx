"use client";

import { Panel, saved } from "@/components/settings/parts";
import { PROMPT_TARGETS, TARGETS, type AppId } from "@/lib/mock/targets";
import { DEFAULT_RULE, useAccount, useAppStore, type AppRule } from "@/lib/store";

// SET-04: per-app rules. Each app can set its default mode, its clean-up level, or turn dictation off.

const select = "h-11 w-full rounded-lg border border-[var(--line-strong)] bg-[#fbfdff] px-2 text-ink";
// OUT-08: tone is off by default; it only changes clips that have a canned variant for it
const TONE = { casual: "Casual", polished: "Polished" };
const LEVEL: Record<AppRule["level"], string> = { default: "Use default", off: "Off", light: "Light", standard: "Standard" };

export function RulesPanel() {
  const account = useAccount();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const { rules, cleanupLevel } = account!.settings;

  const set = (app: AppId, label: string, patch: Partial<AppRule>, what: string) => {
    updateSettings((s) => ({ rules: { ...s.rules, [app]: { ...DEFAULT_RULE, ...s.rules[app], ...patch } } }));
    saved(`${label}: ${what}.`);
  };

  return (
    <Panel
      title="Per-app rules"
      intro={`A rule applies when you switch to that app on Dictate. Without one, your defaults apply: ${LEVEL[cleanupLevel]} clean-up, Dictation and no tone change. Tone rewrites only when clean-up is on, and the meaning guard still checks it.`}
    >
      <ul className="divide-y divide-line">
        {TARGETS.map((t) => {
          const r = { ...DEFAULT_RULE, ...rules[t.id] };
          const promptOk = PROMPT_TARGETS.includes(t.id);
          const where = t.id === "page" ? "this page" : t.label;
          return (
            <li key={t.id} className="grid gap-3 py-4 sm:grid-cols-[8rem_1fr_1fr_1fr] sm:items-end">
              <p className="font-medium text-ink sm:pb-3">{t.label}</p>
              <div>
                <label htmlFor={`mode-${t.id}`} className="text-sm text-muted-foreground">
                  Default mode in {where}
                </label>
                <select
                  id={`mode-${t.id}`}
                  value={promptOk ? r.mode : "dictation"}
                  disabled={!promptOk || r.off}
                  aria-describedby={promptOk ? undefined : `mode-${t.id}-n`}
                  onChange={(e) => set(t.id, t.label, { mode: e.target.value as AppRule["mode"] }, e.target.value === "prompt" ? "Prompt Mode by default" : "Dictation by default")}
                  className={`${select} mt-1 disabled:opacity-60`}
                >
                  <option value="dictation">Dictation</option>
                  {promptOk && <option value="prompt">Prompt</option>}
                </select>
                {!promptOk && (
                  <p id={`mode-${t.id}-n`} className="sr-only">
                    Prompt works only in Code editor, AI chat and Terminal.
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={`level-${t.id}`} className="text-sm text-muted-foreground">
                  Clean-up in {where}
                </label>
                <select
                  id={`level-${t.id}`}
                  value={r.level}
                  disabled={r.off}
                  onChange={(e) => set(t.id, t.label, { level: e.target.value as AppRule["level"] }, `${LEVEL[e.target.value as AppRule["level"]]} clean-up`)}
                  className={`${select} mt-1 disabled:opacity-60`}
                >
                  {(Object.keys(LEVEL) as AppRule["level"][]).map((l) => (
                    <option key={l} value={l}>
                      {LEVEL[l]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`tone-${t.id}`} className="text-sm text-muted-foreground">
                  Tone in {where}
                </label>
                <select
                  id={`tone-${t.id}`}
                  value={r.tone ?? "off"}
                  disabled={r.off}
                  onChange={(e) => set(t.id, t.label, { tone: e.target.value as AppRule["tone"] }, e.target.value === "off" ? "tone off" : `${TONE[e.target.value as "casual" | "polished"]} tone`)}
                  className={`${select} mt-1 disabled:opacity-60`}
                >
                  <option value="off">Off</option>
                  <option value="casual">Casual</option>
                  <option value="polished">Polished</option>
                </select>
              </div>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink sm:col-start-2 sm:col-end-5">
                <input
                  type="checkbox"
                  checked={r.off}
                  onChange={(e) => set(t.id, t.label, { off: e.target.checked }, e.target.checked ? "dictation off" : "dictation on")}
                  className="size-4 accent-[var(--wf-amber)]"
                />
                Turn dictation off in {where}
              </label>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
