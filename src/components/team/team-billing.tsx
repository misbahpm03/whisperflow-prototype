"use client";

import { Button } from "@/components/ui/button";
import { daysLeft, longDate, money, nextTeamInvoice, teamGraceEnd, teamStatus } from "@/lib/billing";
import { useNow } from "@/lib/clock";
import { useAppStore } from "@/lib/store";
import { seats as seatCount, type Team } from "@/lib/team";

// BIL-10: the team's own subscription. $18 a seat a month billed annually; seats are active members.
export function TeamBilling({ team, canPay }: { team: Team; canPay: boolean }) {
  const clock = useNow();
  const openCheckout = useAppStore((s) => s.openCheckout);
  const status = teamStatus(team.sub, clock);
  const n = seatCount(team);
  const invited = team.members.length - n;
  const addBilling = canPay && status !== "active" && (
    <Button type="button" className="h-11 w-fit px-5" onClick={() => openCheckout("team_billing")}>
      Add billing
    </Button>
  );

  return (
    <section aria-labelledby="team-billing-title" className="rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6">
      <h2 id="team-billing-title" className="font-serif text-2xl text-ink">
        Team plan
      </h2>
      {status === "trialing" && (
        <p className="mt-2 text-ink">
          Free team trial: {daysLeft(team.sub.trialEnd, clock)} {daysLeft(team.sub.trialEnd, clock) === 1 ? "day" : "days"} left, until {longDate(team.sub.trialEnd)}. Add billing any time.
        </p>
      )}
      {status === "grace" && (
        <p role="alert" className="mt-3 rounded-xl bg-[#f6e3c6] px-4 py-3 font-medium text-ink ring-1 ring-amber/40">
          Add billing to keep your team. The trial ended, and the team pauses on {longDate(teamGraceEnd(team.sub))}.
        </p>
      )}
      {status === "paused" && (
        <p role="alert" className="mt-3 rounded-xl bg-[#f6e3c6] px-4 py-3 font-medium text-ink ring-1 ring-amber/40">
          Your team is paused. Everyone is on their own plan for now. Nothing is deleted: add billing to bring the team back.
        </p>
      )}
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
        {[
          ["Seats", `${n} active${invited ? `, ${invited} invited (not billed)` : ""}`],
          ["Price per seat", "$18 a month, billed annually"],
          ["Next invoice", status === "active" ? money(nextTeamInvoice(team.sub, n)) : money(n * 21600)],
          ["Period end", status === "active" ? longDate(team.sub.periodEnd) : "Starts when you add billing"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl bg-sky px-3 py-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="mt-0.5 font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      {status === "active" && team.sub.creditCents > 0 && (
        <p className="mt-3 text-sm text-ink">Credit from removed seats: {money(team.sub.creditCents)}, taken off the next invoice.</p>
      )}
      {addBilling && <div className="mt-4">{addBilling}</div>}
    </section>
  );
}
