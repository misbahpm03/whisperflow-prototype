// TEM-01 to TEM-05 and ADM-01: team roles, invites, shared terms, leaving and totals. Plain module, no app imports.

import { teamStatus, type TeamSub } from "./billing.ts";
import type { Policies } from "./policy.ts";

export type TeamRole = "owner" | "admin" | "member";
export type Member = {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  seat: "active" | "invited";
  /** ISO time, null for an invite not accepted yet */
  lastActive: string | null;
  /** invites only: 14 days after sending */
  expiresAt?: string;
  /** the signed-in account */
  you?: boolean;
  /** TEM-05: has a personal Pro plan to go back to */
  ownPro?: boolean;
};
export type Totals = { words: number; activeUsers: number; topApps: { app: string; words: number }[]; minutesSaved: number };
export type SharedTerm = { id: string; term: string; soundsLike: string };
export type SharedSnippet = { id: string; cue: string; text: string };
export type Team = {
  name: string;
  inviteCode: string;
  members: Member[];
  /** TEM-04: everyone on the team gets these, after their own (personal wins on a clash) */
  terms: SharedTerm[];
  snippets: SharedSnippet[];
  whoCanAdd: "everyone" | "admins";
  totals: Totals;
  /** BIL-10 */
  sub: TeamSub;
  /** ADM-03: set by the owner and admins, applied to everyone on the team */
  policies?: Policies;
};

export const INVITE_DAYS = 14;

export const canManage = (role: TeamRole) => role === "owner" || role === "admin";

/** Who may change `target` to `to`, seen by `actor`. The owner's row only changes through a transfer. */
export function roleChangeProblem(actor: TeamRole, target: Member, to: TeamRole): string | null {
  if (!canManage(actor)) return "Only the owner and admins can change roles.";
  if (target.role === "owner") return "The owner stays owner until they make someone else owner.";
  if (to === "owner" && actor !== "owner") return "Only the owner can make someone else owner.";
  if (to === "owner" && target.seat !== "active") return "Ownership goes to an active member, not an open invite.";
  return null;
}

/** Change a role. Making someone owner moves the current owner to admin, so there is always exactly one owner. */
export function setRole(team: Team, id: string, to: TeamRole): Team {
  return {
    ...team,
    members: team.members.map((m) => {
      if (m.id === id) return { ...m, role: to };
      if (to === "owner" && m.role === "owner") return { ...m, role: "admin" };
      return m;
    }),
  };
}

const EMAIL = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;

/** Split "a@x.com, b@y.com" into new invites, emails already on the team, and ones that aren't emails. */
export function parseInvites(text: string, team: Team) {
  const all = [...new Set(text.split(/[,;\s]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))];
  const invalid = all.filter((e) => !EMAIL.test(e));
  const already = all.filter((e) => EMAIL.test(e) && team.members.some((m) => m.email.toLowerCase() === e));
  const fresh = all.filter((e) => EMAIL.test(e) && !already.includes(e));
  return { fresh, already, invalid };
}

const nameFrom = (email: string) =>
  email
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(" ");

export function invite(team: Team, emails: string[], now: Date): Team {
  const expires = new Date(now.getTime() + INVITE_DAYS * 864e5).toISOString();
  const added: Member[] = emails.map((email, i) => ({
    id: `m-${now.getTime()}-${i}`,
    name: nameFrom(email),
    email,
    role: "member",
    seat: "invited",
    lastActive: null,
    expiresAt: expires,
  }));
  return { ...team, members: [...team.members, ...added] };
}

export const accept = (team: Team, id: string, now: Date): Team => ({
  ...team,
  members: team.members.map((m) => (m.id === id ? { ...m, seat: "active", lastActive: now.toISOString(), expiresAt: undefined } : m)),
});

export const ownerCount = (team: Team) => team.members.filter((m) => m.role === "owner").length;

export const seats = (team: Team) => team.members.filter((m) => m.seat === "active").length;

export const canAddShared = (team: Team, role: TeamRole) => team.whoCanAdd === "everyone" || canManage(role);

/** TEM-05: why `actor` can't remove `target`, or null. */
export function removeProblem(actor: TeamRole, target: Member): string | null {
  if (!canManage(actor)) return "Only the owner and admins can remove people.";
  if (target.role === "owner") return "The owner can't be removed. Make someone else owner first.";
  if (target.you) return "Use Leave team to leave.";
  return null;
}

export const leaveProblem = (me: Member) => (me.role === "owner" ? "The owner can't leave. Make someone else owner first, then leave." : null);

export const removeMember = (team: Team, id: string): Team => ({ ...team, members: team.members.filter((m) => m.id !== id) });

/** Terms and snippets from the team, minus any a person already has (their own spelling wins). */
export function teamExtras(team: Team, own: { terms: { term: string; soundsLike: string }[]; snippets: { cue: string }[] }) {
  const lc = (x: string) => x.trim().toLowerCase();
  const ownTerms = new Set(own.terms.flatMap((t) => [lc(t.term), lc(t.soundsLike)]).filter(Boolean));
  const ownCues = new Set(own.snippets.map((x) => lc(x.cue)));
  return {
    terms: team.terms.filter((t) => !ownTerms.has(lc(t.term)) && !(t.soundsLike && ownTerms.has(lc(t.soundsLike)))),
    snippets: team.snippets.filter((x) => !ownCues.has(lc(x.cue))),
  };
}

/** What the Dictate pipeline adds for a team member: nothing while the team is paused. */
export function activeTeamExtras(team: Team | null, own: Parameters<typeof teamExtras>[1], now: Date) {
  if (!team || teamStatus(team.sub, now) === "paused") return { terms: [], snippets: [] };
  return teamExtras(team, own);
}
