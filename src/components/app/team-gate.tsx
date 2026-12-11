"use client";

import { Card } from "@/components/ui/card";
import { LaterStep } from "@/components/app/later-step";
import { useAccount } from "@/lib/store";

/** Team is for the team owner (pro@). The nav hides it for the Free user; a typed URL lands here. */
export function TeamGate() {
  const account = useAccount();
  if (account?.role !== "owner") {
    return (
      <div className="max-w-2xl">
        <h1 className="font-serif text-4xl text-ink">Team</h1>
        <Card className="mt-8 px-6 py-6 sm:px-8">
          <p className="leading-relaxed text-ink">
            Team admin is part of the Pro account that owns a team. Sign out and sign in as{" "}
            <span className="font-mono">pro@whisperflow.app</span> to see it.
          </p>
        </Card>
      </div>
    );
  }
  return (
    <LaterStep title="Team" step={8} flow="Usage meter and team admin" features="TEM-01 to TEM-05, ADM-01, ADM-02">
      Create the team, invite by email or link, change roles, add shared terms, and see the members table and totals-only usage.
    </LaterStep>
  );
}
