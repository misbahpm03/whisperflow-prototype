// ADM-03 team privacy policies. One function merges a person's settings with their team's policies, and the
// policy wins. Everything that reads a privacy setting reads it through here. Plain module.

export type Policies = { lockTraining: boolean; maxRetentionDays: 0 | 30 | 7; blockedApps: string[] };
export const NO_POLICIES: Policies = { lockTraining: false, maxRetentionDays: 0, blockedApps: [] };

type PersonalSettings = { training: boolean; neverListen: string[]; audioDays: number };
type Input<S extends PersonalSettings> = { settings: S; team: { policies?: Policies; name: string } | null };

export type Locks = {
  /** training is forced off */
  training: boolean;
  /** apps on the never-listen list that only the team can remove */
  apps: string[];
  /** history older than this many days is hidden; 0 means no cap */
  retentionDays: number;
  teamName: string | null;
};

export function effectiveSettings<S extends PersonalSettings>(account: Input<S>): { settings: S; locks: Locks } {
  const p = account.team?.policies ?? NO_POLICIES;
  const cap = p.maxRetentionDays;
  const settings = {
    ...account.settings,
    training: p.lockTraining ? false : account.settings.training,
    neverListen: [...new Set([...account.settings.neverListen, ...p.blockedApps])],
    // audio can't outlive the history it belongs to
    audioDays: cap ? Math.min(account.settings.audioDays, cap) : account.settings.audioDays,
  };
  return { settings, locks: { training: p.lockTraining, apps: p.blockedApps, retentionDays: cap, teamName: account.team?.name ?? null } };
}

/** History entries inside the team's retention cap. */
export const withinRetention = (at: string, now: Date, days: number) => !days || now.getTime() - new Date(at).getTime() <= days * 864e5;
