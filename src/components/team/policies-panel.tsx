"use client";

import { Panel } from "@/components/settings/parts";
import { LISTEN_APPS } from "@/lib/mock/settings";
import { TARGETS } from "@/lib/mock/targets";
import { notify } from "@/lib/notify";
import { NO_POLICIES, type Policies } from "@/lib/policy";
import { useAppStore } from "@/lib/store";
import type { Team } from "@/lib/team";

// ADM-03: owner and admins set them; everyone on the team gets them; members see them read-only.

const LOCK = (
  <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="3" y="7" width="10" height="7" rx="1.5" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
  </svg>
);

const appLabel = (id: string) => TARGETS.find((t) => t.id === id)?.label ?? LISTEN_APPS.find((a) => a.id === id)?.label ?? id;

export function PoliciesPanel({ team, canEdit, onSay }: { team: Team; canEdit: boolean; onSay: (s: string) => void }) {
  const updateTeam = useAppStore((s) => s.updateTeam);
  const p = team.policies ?? NO_POLICIES;
  const set = (patch: Partial<Policies>, said: string) => {
    updateTeam((t) => (t ? { ...t, policies: { ...NO_POLICIES, ...t.policies, ...patch } } : t));
    onSay(said);
    notify.success("Policy saved", { description: said });
  };
  const apps = TARGETS.filter((t) => t.id !== "page");

  return (
    <Panel
      title="Policies"
      intro={`They apply to everyone on ${team.name}, and win over personal settings. People who leave the team go back to their own settings.`}
    >
      {!canEdit && (
        <p role="status" className="mb-4 flex items-center gap-1.5 rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm text-ink">
          {LOCK} Only the owner and admins can change policies. This is how they apply to you.
        </p>
      )}
      <div className="divide-y divide-line">
        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <p className="font-medium text-ink">Lock training off for everyone</p>
            <p className="mt-1 text-sm text-muted-foreground">The &ldquo;Help improve WhisperFlow&rdquo; switch stays off and can&apos;t be turned on.</p>
          </div>
          {canEdit ? (
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={p.lockTraining}
                onChange={(e) => set({ lockTraining: e.target.checked }, e.target.checked ? "Training is locked off for everyone." : "Each person chooses about training again.")}
                className="size-4 accent-[var(--wf-amber)]"
              />
              Lock training off
            </label>
          ) : (
            <span className="flex items-center gap-1.5 text-sm text-ink">
              {LOCK}
              {p.lockTraining ? "Locked off" : "Each person chooses"}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <label htmlFor="policy-retention" className="font-medium text-ink">
              Maximum history retention
            </label>
            <p className="mt-1 text-sm text-muted-foreground">Older History entries are hidden for everyone, and audio is kept no longer than this.</p>
          </div>
          {canEdit ? (
            <select
              id="policy-retention"
              value={p.maxRetentionDays}
              onChange={(e) => {
                const v = Number(e.target.value) as Policies["maxRetentionDays"];
                set({ maxRetentionDays: v }, v ? `History is kept at most ${v} days.` : "No team limit on history.");
              }}
              className="h-11 rounded-lg border border-[var(--line-strong)] bg-[#fbfdff] px-3 text-ink"
            >
              <option value={0}>None</option>
              <option value={30}>30 days</option>
              <option value={7}>7 days</option>
            </select>
          ) : (
            <span className="flex items-center gap-1.5 text-sm text-ink">
              {LOCK}
              {p.maxRetentionDays ? `${p.maxRetentionDays} days` : "None"}
            </span>
          )}
        </div>
        <fieldset className="py-4">
          <legend className="font-medium text-ink">Blocked apps for everyone</legend>
          <p className="mt-1 text-sm text-muted-foreground">Added to everyone&apos;s never-listen list. Nobody can remove them there.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {apps.map((a) => {
              const on = p.blockedApps.includes(a.id);
              return (
                <li key={a.id}>
                  {canEdit ? (
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={(e) =>
                          set(
                            { blockedApps: e.target.checked ? [...p.blockedApps, a.id] : p.blockedApps.filter((x) => x !== a.id) },
                            e.target.checked ? `${a.label} is blocked for everyone.` : `${a.label} is no longer blocked by the team.`
                          )
                        }
                        className="size-4 accent-[var(--wf-amber)]"
                      />
                      Block {a.label}
                    </label>
                  ) : (
                    <span className="flex min-h-11 items-center gap-1.5 text-sm text-ink">
                      {on && LOCK}
                      {a.label}: {on ? "blocked by the team" : "not blocked"}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {p.blockedApps.length > 0 && <p className="mt-2 text-sm text-ink">Blocked now: {p.blockedApps.map(appLabel).join(", ")}.</p>}
        </fieldset>
      </div>
    </Panel>
  );
}
