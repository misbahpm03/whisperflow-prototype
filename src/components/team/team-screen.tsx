"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { Panel, Switch, field } from "@/components/settings/parts";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  hasPro,
  money,
  newTeamSub,
  prorate,
  seatAdded,
  teamStatus,
} from "@/lib/billing";
import { TeamBilling } from "@/components/team/team-billing";
import { PoliciesPanel } from "@/components/team/policies-panel";
import { PrivacyPanel } from "@/components/settings/privacy-panel";
import {
  LeavePanel,
  SharedPanel,
  useRemove,
} from "@/components/team/team-shared";
import { now, useNow } from "@/lib/clock";
import { targetLabel } from "@/lib/mock/targets";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";
import {
  accept,
  canManage,
  invite,
  parseInvites,
  removeProblem,
  roleChangeProblem,
  setRole,
  type Member,
  type Team,
  type TeamRole,
} from "@/lib/team";
import { historyWords, minutesSaved, weekStart } from "@/lib/usage";
import { cn } from "@/lib/utils";

// Team (build step 8): create (TEM-01), invite (TEM-02), roles (TEM-03), totals-only usage (ADM-01), members table (ADM-02).
// TEM-04 shared dictionary and TEM-05 leaving come in the next step; their sections are here.

const ROLE_LABEL: Record<TeamRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
};
const fmt = (n: number) => n.toLocaleString("en-US");
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

function ago(iso: string | null, clock: Date) {
  if (!iso) return "Not yet";
  const h = (clock.getTime() - new Date(iso).getTime()) / 36e5;
  if (h < 1) return "Just now";
  if (h < 24)
    return `${Math.floor(h)} ${Math.floor(h) === 1 ? "hour" : "hours"} ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? "Yesterday" : `${d} days ago`;
}

export function TeamScreen() {
  const account = useAccount();
  const clock = useNow();
  const [viewAsMember, setViewAsMember] = useState(false);
  // ADM-03: the Team and Policies tabs
  const [tab, setTab] = useState<"team" | "policies">("team");
  const [said, setSaid] = useState("");
  if (!account) return null;
  const team = account.team;

  if (!team) {
    return (
      <div className="max-w-2xl">
        <h1 className="font-serif text-4xl text-ink">Team</h1>
        {hasPro(account.billing, clock) ? (
          <CreateTeam />
        ) : (
          <Card className="mt-8 px-6 py-6 sm:px-8">
            <p className="leading-relaxed text-ink">
              Teams are part of Pro. Start the free trial or choose a plan, then
              create your team here.
            </p>
            <Link
              href="/billing"
              className={cn(buttonVariants(), "mt-4 h-11 w-fit px-5")}
            >
              See plans
            </Link>
          </Card>
        )}
      </div>
    );
  }

  const me = team.members.find((m) => m.you)!;
  const myRole: TeamRole = viewAsMember ? "member" : me.role;
  const manager = canManage(myRole);
  const owner = team.members.find((m) => m.role === "owner")!;
  const status = teamStatus(team.sub, clock);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-ink">{team.name}</h1>
          <p className="mt-1 text-muted-foreground">
            {team.members.filter((m) => m.seat === "active").length} active,{" "}
            {team.members.filter((m) => m.seat === "invited").length} invited.
            You are {ROLE_LABEL[myRole].toLowerCase()}.
          </p>
        </div>
        {me.role !== "member" && (
          <div className="w-full max-w-sm rounded-2xl bg-surface px-4 ring-1 ring-line">
            <Switch
              label="View as member (demo)"
              note="See the page the way a member sees it."
              checked={viewAsMember}
              onChange={setViewAsMember}
            />
          </div>
        )}
      </div>

      {!manager && (
        <p
          role="status"
          className="rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm text-ink ring-1 ring-amber/40"
        >
          You&apos;re a member, so this page is read-only. Ask{" "}
          {owner.you ? "the owner" : owner.name} or an admin to invite people or
          change roles.
        </p>
      )}

      <div
        role="tablist"
        aria-label="Team sections"
        className="inline-flex rounded-full bg-[#dde8f3] p-1"
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const next = tab === "team" ? "policies" : "team";
          setTab(next);
          document.getElementById(`team-tab-${next}`)?.focus();
        }}
      >
        {(["team", "policies"] as const).map((t) => (
          <button
            key={t}
            id={`team-tab-${t}`}
            type="button"
            role="tab"
            aria-selected={tab === t}
            aria-controls="team-tabpanel"
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            className={cn(
              "min-h-11 rounded-full px-5 text-sm font-medium",
              tab === t
                ? "bg-ink text-sky"
                : "text-muted-foreground hover:text-ink",
            )}
          >
            {t === "team" ? "Team" : "Policies"}
          </button>
        ))}
      </div>

      <div
        id="team-tabpanel"
        role="tabpanel"
        aria-labelledby={`team-tab-${tab}`}
        className="space-y-6"
      >
        {tab === "policies" ? (
          <>
            <PoliciesPanel team={team} canEdit={manager} onSay={setSaid} />
            {/* what the policies do to your own privacy settings, locks included */}
            <PrivacyPanel />
          </>
        ) : (
          <>
            {manager ? (
              <TeamBilling team={team} canPay />
            ) : (
              status !== "active" &&
              status !== "trialing" && (
                <p
                  role="status"
                  className="rounded-xl bg-[#f6e3c6] px-4 py-3 text-sm text-ink ring-1 ring-amber/40"
                >
                  {status === "grace"
                    ? "The team trial ended. Ask the owner to add billing to keep the team."
                    : "The team is paused. You're on your own plan for now."}
                </p>
              )
            )}
            {manager && <UsagePanel team={team} />}
            {manager && <InvitePanel team={team} />}
            <MembersTable team={team} myRole={myRole} />
            <SharedPanel team={team} myRole={myRole} />
            {(!manager || me.role === "admin") && (
              <LeavePanel team={team} me={me} />
            )}
          </>
        )}
      </div>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
    </div>
  );
}

/** TEM-01: a Pro or trial user with no team names one and becomes its owner. */
function CreateTeam() {
  const account = useAccount()!;
  const updateTeam = useAppStore((s) => s.updateTeam);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const id = useId();

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setError("Enter a team name.");
    const t = now();
    // the new team's totals are the owner's own words this week
    const from = weekStart(t).getTime();
    const week = account.history.filter((h) => +new Date(h.at) >= from);
    const words = historyWords(account.history, t);
    const byApp = new Map<string, number>();
    for (const h of week)
      if (["inserted", "not inserted", "retried"].includes(h.status))
        byApp.set(
          targetLabel(h.app),
          (byApp.get(targetLabel(h.app)) ?? 0) + h.words,
        );
    const team: Team = {
      name: n,
      inviteCode: `${n.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Math.random().toString(36).slice(2, 8)}`,
      members: [
        {
          id: "m-you",
          name: "You",
          email: account.email,
          role: "owner",
          seat: "active",
          lastActive: t.toISOString(),
          you: true,
        },
      ],
      terms: [],
      snippets: [],
      whoCanAdd: "everyone",
      // BIL-10: a new team gets 14 days free
      sub: newTeamSub(t),
      totals: {
        words,
        activeUsers: 1,
        topApps: [...byApp]
          .map(([app, w]) => ({ app, words: w }))
          .sort((a, b) => b.words - a.words)
          .slice(0, 4),
        minutesSaved: minutesSaved(words),
      },
    };
    updateTeam(() => team);
    notify.success(`${n} is ready`, {
      description:
        "You're the owner, and your 14-day team trial starts now. Invite your teammates next.",
    });
  };

  return (
    <Card className="mt-8 px-6 py-6 sm:px-8">
      <h2 className="font-serif text-2xl text-ink">Create a team</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Name it, and you become its owner. You can invite people right after.
      </p>
      <form
        onSubmit={create}
        className="mt-4 flex flex-wrap items-end gap-3"
        noValidate
      >
        <div className="min-w-56 flex-1">
          <label htmlFor={id} className="text-sm font-medium text-ink">
            Team name
          </label>
          <input
            id={id}
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-e` : undefined}
            className={cn(field, "mt-1.5")}
          />
        </div>
        <Button type="submit" className="h-12 px-5">
          Create team
        </Button>
        {error && (
          <p
            id={`${id}-e`}
            role="alert"
            className="w-full text-sm font-medium text-[#8f1c15]"
          >
            {error}
          </p>
        )}
      </form>
    </Card>
  );
}

/** ADM-01: totals only, never anyone's text. */
function UsagePanel({ team }: { team: Team }) {
  const t = team.totals;
  const max = Math.max(1, ...t.topApps.map((a) => a.words));
  return (
    <Panel
      title="Usage this week"
      intro="Admins see totals, never anyone's text."
    >
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {[
          ["Words", fmt(t.words)],
          ["Active users", fmt(t.activeUsers)],
          ["Minutes saved", fmt(t.minutesSaved)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-sky px-4 py-3">
            <dt className="text-sm text-muted-foreground">{k}</dt>
            <dd className="mt-1 font-serif text-3xl text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-6 text-sm font-medium text-ink">Top apps</h3>
      {t.topApps.length ? (
        <ul className="mt-2 space-y-2">
          {t.topApps.map((a) => (
            <li
              key={a.app}
              className="grid grid-cols-[7rem_1fr_4.5rem] items-center gap-3 text-sm"
            >
              <span className="text-ink">{a.app}</span>
              <span aria-hidden className="h-2 rounded-full bg-[#dde8f3]">
                <span
                  className="block h-full rounded-full bg-amber"
                  style={{ width: `${(a.words / max) * 100}%` }}
                />
              </span>
              <span className="text-right font-mono text-ink">
                {fmt(a.words)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">
          No words this week yet.
        </p>
      )}
    </Panel>
  );
}

/** TEM-02: invite several emails at once, or copy the invite link. */
function InvitePanel({ team }: { team: Team }) {
  const updateTeam = useAppStore((s) => s.updateTeam);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ kind: "error" | "ok"; text: string } | null>(
    null,
  );
  const id = useId();
  const link = `https://whisperflow.app/join/${team.inviteCode}`;

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const { fresh, already, invalid } = parseInvites(text, team);
    if (!fresh.length && !already.length && !invalid.length)
      return setMsg({ kind: "error", text: "Enter at least one email." });
    if (invalid.length)
      return setMsg({
        kind: "error",
        text: `${invalid.join(", ")} ${invalid.length === 1 ? "isn't an email" : "aren't emails"}. Nothing was sent.`,
      });
    const parts: string[] = [];
    if (fresh.length) {
      updateTeam((t) => (t ? invite(t, fresh, now()) : t));
      parts.push(`Invited ${fresh.join(", ")}. The invite expires in 14 days.`);
      notify.success(
        fresh.length === 1 ? "Invite sent" : `${fresh.length} invites sent`,
        { description: "In this prototype no email goes out." },
      );
    }
    if (already.length)
      parts.push(
        `${already.join(", ")} ${already.length === 1 ? "is" : "are"} already on the team.`,
      );
    setMsg({ kind: fresh.length ? "ok" : "error", text: parts.join(" ") });
    if (fresh.length) setText("");
  };

  return (
    <Panel
      title="Invite teammates"
      intro="Add several emails at once, separated by commas."
    >
      <form
        onSubmit={send}
        className="flex flex-wrap items-end gap-3"
        noValidate
      >
        <div className="min-w-64 flex-1">
          <label htmlFor={id} className="text-sm font-medium text-ink">
            Emails
          </label>
          <input
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="ana@tinroof.example, li@tinroof.example"
            aria-invalid={msg?.kind === "error"}
            aria-describedby={msg ? `${id}-m` : undefined}
            autoComplete="off"
            className={cn(field, "mt-1.5")}
          />
        </div>
        <Button type="submit" className="h-12 px-5">
          Send invites
        </Button>
      </form>
      {msg && (
        <p
          id={`${id}-m`}
          role={msg.kind === "error" ? "alert" : "status"}
          className={cn(
            "mt-2 text-sm font-medium",
            msg.kind === "error" ? "text-[#8f1c15]" : "text-success",
          )}
        >
          {msg.text}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <p className="min-w-0 flex-1 truncate font-mono text-sm text-muted-foreground">
          {link}
        </p>
        <Button
          type="button"
          variant="quiet"
          className="h-11 px-5"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              notify.success("Invite link copied", {
                description:
                  "Anyone with it can ask to join. It expires in 14 days.",
              });
            } catch {
              notify.info("Copy the link by hand", { description: link });
            }
          }}
        >
          Copy invite link
        </Button>
      </div>
    </Panel>
  );
}

/** ADM-02 with TEM-03 roles: a select for owner and admins, sortable by name and last active. */
function MembersTable({ team, myRole }: { team: Team; myRole: TeamRole }) {
  const updateTeam = useAppStore((s) => s.updateTeam);
  const clock = useNow();
  const [sort, setSort] = useState<{ by: "name" | "lastActive"; dir: 1 | -1 }>({
    by: "name",
    dir: 1,
  });
  const [transfer, setTransfer] = useState<Member | null>(null);
  const [say, setSay] = useState("");
  const [removing, setRemoving] = useState<Member | null>(null);
  const remove = useRemove();
  const paid = team.sub.plan === "paid";

  const rows = useMemo(() => {
    const v = (m: Member) =>
      sort.by === "name"
        ? m.name.toLowerCase()
        : m.lastActive
          ? new Date(m.lastActive).getTime()
          : -Infinity;
    return [...team.members].sort((a, b) =>
      v(a) < v(b) ? -sort.dir : v(a) > v(b) ? sort.dir : 0,
    );
  }, [team.members, sort]);

  const change = (m: Member, to: TeamRole) => {
    const problem = roleChangeProblem(myRole, m, to);
    if (problem) return notify.info(problem);
    if (to === "owner") return setTransfer(m);
    updateTeam((t) => (t ? setRole(t, m.id, to) : t));
    setSay(`${m.name} is now ${ROLE_LABEL[to].toLowerCase()}.`);
    notify.success("Role changed", {
      description: `${m.name} is now ${ROLE_LABEL[to].toLowerCase()}.`,
    });
  };

  const header = (by: "name" | "lastActive", label: string) => (
    <th
      scope="col"
      aria-sort={
        sort.by === by ? (sort.dir === 1 ? "ascending" : "descending") : "none"
      }
      className="px-3 py-2 text-left font-medium"
    >
      <button
        type="button"
        // name starts A to Z; last active starts with the most recent
        onClick={() =>
          setSort((s) => ({
            by,
            dir: s.by === by ? (-s.dir as 1 | -1) : by === "name" ? 1 : -1,
          }))
        }
        className="inline-flex min-h-11 items-center gap-1 text-ink"
      >
        {label}
        <span aria-hidden className="text-muted-foreground">
          {sort.by === by ? (sort.dir === 1 ? "↑" : "↓") : "↕"}
        </span>
      </button>
    </th>
  );

  return (
    <div className="overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[46rem] text-sm">
          <caption className="px-5 pt-5 pb-3 text-left sm:px-6">
            <span className="block font-serif text-2xl text-ink">
              Members and seats
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">
              Sort by name or last active.
            </span>
          </caption>
          <thead className="border-y border-line bg-sky/60 text-muted-foreground">
            <tr>
              {header("name", "Name")}
              <th
                scope="col"
                className="px-3 py-2 text-left font-medium text-ink"
              >
                Email
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-left font-medium text-ink"
              >
                Role
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-left font-medium text-ink"
              >
                Seat
              </th>
              {header("lastActive", "Last active")}
              {canManage(myRole) && (
                <th
                  scope="col"
                  className="px-3 py-2 pr-6 text-left font-medium text-ink"
                >
                  <span className="sr-only">Remove</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((m) => {
              const locked = !canManage(myRole) || m.role === "owner";
              return (
                <tr key={m.id} className="align-middle">
                  <th
                    scope="row"
                    className="px-3 py-3 text-left font-medium whitespace-nowrap text-ink sm:pl-6"
                  >
                    {m.name}
                    {m.you && (
                      <span className="ml-1.5 text-muted-foreground">
                        (you)
                      </span>
                    )}
                  </th>
                  <td className="px-3 py-3 text-muted-foreground">{m.email}</td>
                  <td className="px-3 py-3">
                    {locked ? (
                      <span className="text-ink">{ROLE_LABEL[m.role]}</span>
                    ) : (
                      <>
                        <label htmlFor={`role-${m.id}`} className="sr-only">
                          Role for {m.name}
                        </label>
                        <select
                          id={`role-${m.id}`}
                          value={m.role}
                          onChange={(e) =>
                            change(m, e.target.value as TeamRole)
                          }
                          className="h-11 rounded-lg border border-[var(--line-strong)] bg-[#fbfdff] px-2 text-ink"
                        >
                          {(myRole === "owner" && m.seat === "active"
                            ? (["owner", "admin", "member"] as const)
                            : (["admin", "member"] as const)
                          ).map((r) => (
                            <option key={r} value={r}>
                              {r === "owner"
                                ? "Owner (transfer)"
                                : ROLE_LABEL[r]}
                            </option>
                          ))}
                        </select>
                      </>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    {m.seat === "active" ? (
                      <span className="text-success">Active</span>
                    ) : (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="text-ink">
                          Invited, expires {day(m.expiresAt!)}
                        </span>
                        {/* BIL-10: invites cost nothing until accepted; then the seat is prorated */}
                        <span className="w-full text-muted-foreground">
                          {paid
                            ? `Accepting adds ${money(prorate(clock, team.sub.periodEnd))} today for the rest of this period.`
                            : "Free during the team trial."}
                        </span>
                        <button
                          type="button"
                          className="m-link min-h-11 text-left text-ink"
                          aria-label={`Accept as ${m.name} (demo)`}
                          onClick={() => {
                            const cost = paid
                              ? prorate(now(), team.sub.periodEnd)
                              : 0;
                            updateTeam((t) =>
                              t
                                ? {
                                    ...accept(t, m.id, now()),
                                    sub: seatAdded(t.sub, m.name, now()),
                                  }
                                : t,
                            );
                            setSay(`${m.name} joined the team.`);
                            notify.success(`${m.name} joined ${team.name}`, {
                              description: cost
                                ? `A seat was added: ${money(cost)} today, on your next invoice list.`
                                : "No charge during the team trial.",
                            });
                          }}
                        >
                          Accept as this person (demo)
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-3 pr-6 whitespace-nowrap text-ink">
                    {m.seat === "invited"
                      ? "Not yet"
                      : ago(m.lastActive, clock)}
                  </td>
                  {canManage(myRole) && (
                    <td className="px-3 py-3 pr-6">
                      {!removeProblem(myRole, m) && (
                        <button
                          type="button"
                          className="m-link min-h-11 text-ink"
                          aria-label={`Remove ${m.name}`}
                          onClick={() => setRemoving(m)}
                        >
                          {m.seat === "invited" ? "Cancel invite" : "Remove"}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" className="sr-only">
        {say}
      </p>

      <AlertDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
      >
        <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-serif text-2xl text-ink">
              {removing?.seat === "invited"
                ? `Cancel the invite for ${removing?.name}?`
                : `Remove ${removing?.name}?`}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {removing?.seat === "invited"
                ? "The invite stops working. Nothing was billed for it."
                : `${removing?.name} goes back to ${removing?.ownPro ? "their own Pro plan" : "Free"}. Their history stays with them on their device, and team policies stop applying to them. ${
                    paid
                      ? `This frees a seat: a credit of ${money(prorate(clock, team.sub.periodEnd))} applies at the next invoice. It isn't refunded.`
                      : "No charge changes during the team trial."
                  }`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel variant="quiet" size="lg">
              Keep {removing?.seat === "invited" ? "the invite" : "them"}
            </AlertDialogCancel>
            <AlertDialogAction
              size="lg"
              onClick={() => {
                if (!removing) return;
                remove(removing);
                setSay(
                  `${removing.name} ${removing.seat === "invited" ? "invite canceled" : "was removed"}.`,
                );
                setRemoving(null);
              }}
            >
              {removing?.seat === "invited" ? "Cancel invite" : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!transfer}
        onOpenChange={(o) => !o && setTransfer(null)}
      >
        <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-serif text-2xl text-ink">
              Make {transfer?.name} the owner?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              A team has exactly one owner. {transfer?.name} becomes owner and
              you become an admin. Only the new owner can undo this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel variant="quiet" size="lg">
              Keep me as owner
            </AlertDialogCancel>
            <AlertDialogAction
              size="lg"
              onClick={() => {
                if (!transfer) return;
                updateTeam((t) => (t ? setRole(t, transfer.id, "owner") : t));
                setSay(`${transfer.name} is now the owner. You are an admin.`);
                notify.success("Ownership moved", {
                  description: `${transfer.name} is the owner. You're an admin now.`,
                });
                setTransfer(null);
              }}
            >
              Make owner
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
