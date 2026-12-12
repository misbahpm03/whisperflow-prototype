// TEM-01 to TEM-03 and ADM-01: team roles, invites and totals. Plain module, no app imports.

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
};
export type Totals = { words: number; activeUsers: number; topApps: { app: string; words: number }[]; minutesSaved: number };
export type Team = { name: string; inviteCode: string; members: Member[]; terms: { term: string; soundsLike: string }[]; totals: Totals };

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
