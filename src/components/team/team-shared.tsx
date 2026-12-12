"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { field, Panel } from "@/components/settings/parts";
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
import { Button } from "@/components/ui/button";
import { hasPro, seatRemoved } from "@/lib/billing";
import { now } from "@/lib/clock";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";
import { canAddShared, canManage, leaveProblem, type Member, type Team, type TeamRole } from "@/lib/team";
import { cn } from "@/lib/utils";

// TEM-04 shared terms and snippets, TEM-05 leaving the team.

type Kind = "term" | "snippet";

function SharedForm({ kind, initial, onSave, onCancel, submit }: { kind: Kind; initial: [string, string]; onSave: (a: string, b: string) => string | null; onCancel?: () => void; submit: string }) {
  const id = useId();
  const [a, setA] = useState(initial[0]);
  const [b, setB] = useState(initial[1]);
  const [error, setError] = useState("");
  const labels = kind === "term" ? ["Word or name", "Sounds like (optional)"] : ["When someone says", "Insert this"];
  return (
    <form
      noValidate
      className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        const problem = onSave(a.trim(), b.trim());
        setError(problem ?? "");
        if (!problem && !onCancel) {
          setA("");
          setB("");
        }
      }}
    >
      {[
        [a, setA, labels[0], "a"],
        [b, setB, labels[1], "b"],
      ].map(([v, set, label, k]) => (
        <div key={k as string}>
          <label htmlFor={`${id}-${k}`} className="text-sm font-medium text-ink">
            {label as string}
          </label>
          <input
            id={`${id}-${k}`}
            value={v as string}
            onChange={(e) => (set as (s: string) => void)(e.target.value)}
            aria-invalid={!!error && k === "a"}
            aria-describedby={error ? `${id}-e` : undefined}
            autoComplete="off"
            className={cn(field, "mt-1.5")}
          />
        </div>
      ))}
      <div className="flex gap-2">
        <Button type="submit" className="h-12 px-5">
          {submit}
        </Button>
        {onCancel && (
          <Button type="button" variant="quiet" className="h-12 px-4" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
      {error && (
        <p id={`${id}-e`} role="alert" className="text-sm font-medium text-[#8f1c15] sm:col-span-3">
          {error}
        </p>
      )}
    </form>
  );
}

export function SharedPanel({ team, myRole }: { team: Team; myRole: TeamRole }) {
  const updateTeam = useAppStore((s) => s.updateTeam);
  const [editing, setEditing] = useState<string | null>(null);
  const can = canAddShared(team, myRole);
  const set = (fn: (t: Team) => Team) => updateTeam((t) => (t ? fn(t) : t));

  const saveTerm = (id: string | null) => (term: string, soundsLike: string) => {
    if (!term) return "Enter a word or name.";
    if (team.terms.some((x) => x.id !== id && x.term.toLowerCase() === term.toLowerCase())) return `${term} is already a shared term.`;
    set((t) => ({ ...t, terms: id ? t.terms.map((x) => (x.id === id ? { ...x, term, soundsLike } : x)) : [{ id: `t-${Date.now()}`, term, soundsLike }, ...t.terms] }));
    setEditing(null);
    notify.success(id ? "Shared term saved" : "Shared term added", { description: `Everyone on ${team.name} gets ${term}.` });
    return null;
  };
  const saveSnippet = (id: string | null) => (cue: string, text: string) => {
    if (cue.split(/\s+/).filter(Boolean).length < 2) return "Use at least two words for the cue.";
    if (!text) return "Enter the text to insert.";
    if (team.snippets.some((x) => x.id !== id && x.cue.toLowerCase() === cue.toLowerCase())) return `"${cue}" is already a shared snippet.`;
    set((t) => ({ ...t, snippets: id ? t.snippets.map((x) => (x.id === id ? { ...x, cue, text } : x)) : [{ id: `ts-${Date.now()}`, cue, text }, ...t.snippets] }));
    setEditing(null);
    notify.success(id ? "Shared snippet saved" : "Shared snippet added");
    return null;
  };

  const row = (key: string, main: React.ReactNode, label: string, onDelete: () => void) => (
    <li key={key} className="flex flex-wrap items-center justify-between gap-2 py-2">
      <div className="min-w-0">{main}</div>
      {can && (
        <div className="flex gap-1">
          <Button type="button" variant="quiet" className="h-11 px-4" aria-label={`Edit ${label}`} onClick={() => setEditing(key)}>
            Edit
          </Button>
          <Button type="button" variant="quiet" className="h-11 px-4" aria-label={`Delete ${label}`} onClick={onDelete}>
            Delete
          </Button>
        </div>
      )}
    </li>
  );

  return (
    <Panel
      title="Shared terms"
      intro="Everyone on the team gets these after their own dictionary and snippets. If someone has their own spelling, theirs wins."
    >
      {canManage(myRole) ? (
        <div className="mb-4 max-w-xs">
          <label htmlFor="who-can-add" className="text-sm font-medium text-ink">
            Who can add
          </label>
          <select
            id="who-can-add"
            value={team.whoCanAdd}
            onChange={(e) => {
              const v = e.target.value as Team["whoCanAdd"];
              set((t) => ({ ...t, whoCanAdd: v }));
              notify.success("Saved", { description: v === "admins" ? "Only the owner and admins can add shared terms." : "Everyone can add shared terms." });
            }}
            className={cn(field, "mt-1.5")}
          >
            <option value="everyone">Everyone</option>
            <option value="admins">Admins only</option>
          </select>
        </div>
      ) : (
        !can && <p className="mb-4 text-sm text-ink">Only the owner and admins can add shared terms. This list is read-only for you.</p>
      )}

      <h3 className="text-sm font-semibold text-ink">Terms</h3>
      {can && (
        <div className="mt-2">
          <SharedForm kind="term" initial={["", ""]} submit="Add term" onSave={saveTerm(null)} />
        </div>
      )}
      <ul className="mt-2 divide-y divide-line">
        {team.terms.map((t) =>
          editing === t.id ? (
            <li key={t.id} className="py-3">
              <SharedForm kind="term" initial={[t.term, t.soundsLike]} submit="Save" onSave={saveTerm(t.id)} onCancel={() => setEditing(null)} />
            </li>
          ) : (
            row(
              t.id,
              <p className="text-ink">
                <span className="font-mono font-medium">{t.term}</span>
                {t.soundsLike && <span className="ml-2 text-sm text-muted-foreground">sounds like &ldquo;{t.soundsLike}&rdquo;</span>}
              </p>,
              `shared term ${t.term}`,
              () => {
                set((x) => ({ ...x, terms: x.terms.filter((y) => y.id !== t.id) }));
                notify.success("Shared term removed", { description: t.term });
              }
            )
          )
        )}
      </ul>

      <h3 className="mt-6 text-sm font-semibold text-ink">Snippets</h3>
      {can && (
        <div className="mt-2">
          <SharedForm kind="snippet" initial={["", ""]} submit="Add snippet" onSave={saveSnippet(null)} />
        </div>
      )}
      <ul className="mt-2 divide-y divide-line">
        {team.snippets.map((x) =>
          editing === x.id ? (
            <li key={x.id} className="py-3">
              <SharedForm kind="snippet" initial={[x.cue, x.text]} submit="Save" onSave={saveSnippet(x.id)} onCancel={() => setEditing(null)} />
            </li>
          ) : (
            row(
              x.id,
              <>
                <p className="font-medium text-ink">&ldquo;{x.cue}&rdquo;</p>
                <p className="font-mono text-sm break-all whitespace-pre-line text-muted-foreground">{x.text}</p>
              </>,
              `shared snippet ${x.cue}`,
              () => {
                set((y) => ({ ...y, snippets: y.snippets.filter((z) => z.id !== x.id) }));
                notify.success("Shared snippet removed", { description: x.cue });
              }
            )
          )
        )}
      </ul>
    </Panel>
  );
}

/** TEM-05: leave the team. The owner has to hand over ownership first. */
export function LeavePanel({ team, me }: { team: Team; me: Member }) {
  const account = useAccount()!;
  const updateTeam = useAppStore((s) => s.updateTeam);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const problem = leaveProblem(me);
  const ownPlan = hasPro(account.billing, now()) ? "your own Pro plan" : "Free";

  return (
    <Panel title="Leave the team" intro={`You go back to ${ownPlan}. Your history stays with you on this device.`}>
      {problem ? (
        <p className="text-sm text-ink">{problem}</p>
      ) : (
        <Button type="button" variant="quiet" className="h-11 px-5" onClick={() => setOpen(true)}>
          Leave team
        </Button>
      )}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-serif text-2xl text-ink">Leave {team.name}?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              You go back to {ownPlan}. Your history stays with you on this device. Shared terms and team policies stop applying to you. Your seat is freed, and the team gets a credit at its next invoice.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel variant="quiet" size="lg">
              Stay
            </AlertDialogCancel>
            <AlertDialogAction
              size="lg"
              onClick={() => {
                updateTeam(() => null);
                setOpen(false);
                notify.success(`You left ${team.name}`, { description: `You're on ${ownPlan}. Your history is still here.` });
                router.push("/dictate");
              }}
            >
              Leave team
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Panel>
  );
}

/** Remove someone (TEM-05): their plan falls back, their history stays, and an active seat becomes a credit. */
export function useRemove() {
  const updateTeam = useAppStore((s) => s.updateTeam);
  return (m: Member) => {
    updateTeam((t) => {
      if (!t) return t;
      const members = t.members.filter((x) => x.id !== m.id);
      return { ...t, members, sub: m.seat === "active" ? seatRemoved(t.sub, m.name, now()) : t.sub };
    });
    notify.success(m.seat === "invited" ? "Invite canceled" : `${m.name} was removed`, {
      description: m.seat === "invited" ? `${m.email} can't join with it now.` : `${m.name} is back on ${m.ownPro ? "their own Pro plan" : "Free"}. Their history stays on their device.`,
    });
  };
}
