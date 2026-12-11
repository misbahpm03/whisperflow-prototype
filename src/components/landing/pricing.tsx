"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

// Plans and prices from docs/customer-profiles.md section 4 and docs/prototype-scope.md flow 5.
// Every price there is a hypothesis to test.
type Billing = "monthly" | "annual";

const PLANS: { name: string; what: string; price: (b: Billing) => [string, string] }[] = [
  {
    name: "Free",
    what: "2,000 words a week, with a live meter. A dictation in progress always finishes, even at the limit.",
    price: () => ["$0", ""],
  },
  {
    name: "Pro",
    what: "No weekly word limit. Try it free for 14 days, no card needed.",
    price: (b) => (b === "monthly" ? ["$15", "a month"] : ["$12", "a month, billed annually"]),
  },
  {
    name: "Team",
    what: "A shared team dictionary and snippets. Admins see usage totals, never anyone's text. New teams get 14 days free.",
    price: () => ["$18", "per seat a month, billed annually"],
  },
];

/** The Free plan's weekly meter: 2,000 words, with the 80% and 95% notices (LIM-01, LIM-03). It fills while its row is pointed at or focused. */
function WordMeter() {
  return (
    <div data-ui className="mt-3 sm:mt-4" aria-hidden>
      <div className="relative h-2 overflow-hidden rounded-full bg-[#ffffff1f]">
        <span className="absolute inset-y-0 left-0 w-full origin-left scale-x-[0.12] rounded-full bg-amber-soft transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
        <span className="absolute inset-y-0 left-[80%] w-px bg-ink" />
        <span className="absolute inset-y-0 left-[95%] w-px bg-ink" />
      </div>
      <div className="relative mt-1.5 h-4 font-mono text-[11px] text-[#aebfd2]">
        <span className="absolute left-0">0</span>
        <span className="absolute left-[80%] -translate-x-1/2">80%</span>
        <span className="absolute right-0">2,000</span>
      </div>
    </div>
  );
}

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("annual");

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="screen on-ink bg-ink text-sky">
      <div className="wrap">
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="wf-eyebrow text-[#aebfd2]">Pricing</p>
          <div role="group" aria-label="Billing period" className="inline-flex rounded-full bg-[#1f3352] p-1">
            {(["monthly", "annual"] as Billing[]).map((b) => (
              <button
                key={b}
                type="button"
                aria-pressed={billing === b}
                onClick={() => setBilling(b)}
                className={cn(
                  "min-h-11 rounded-full px-5 text-sm font-medium capitalize transition-colors duration-150",
                  billing === b ? "bg-sky text-ink" : "text-[#d3deeb] hover:text-sky"
                )}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
        <h2 id="pricing-title" className="wf-h2">
          Prices in plain numbers.
        </h2>

        <ul className="mt-2 sm:mt-8">
          {PLANS.map((p) => {
            const [amount, unit] = p.price(billing);
            return (
              <li
                key={p.name}
                tabIndex={p.name === "Free" ? 0 : undefined}
                className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1.5 border-b border-[#ffffff26] py-4 outline-offset-4 sm:grid-cols-[8rem_1fr_auto] sm:gap-8 sm:py-7"
              >
                <h3 className="col-start-1 row-start-1 font-serif text-2xl sm:text-3xl">{p.name}</h3>
                <div className="col-span-2 row-start-2 max-w-md sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  <p className="text-[14px] leading-relaxed text-[#d3deeb] sm:text-base">{p.what}</p>
                  {p.name === "Free" && <WordMeter />}
                </div>
                <p className="col-start-2 row-start-1 flex flex-col items-end gap-0 text-right sm:col-start-3 sm:flex-row sm:items-baseline sm:gap-2">
                  <span className="font-serif text-3xl text-amber-soft tabular-nums sm:text-4xl">{amount}</span>
                  {unit && <span className="max-w-[11rem] text-xs text-[#aebfd2] sm:max-w-none sm:text-sm">{unit}</span>}
                </p>
              </li>
            );
          })}
        </ul>

        <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-[#aebfd2] sm:mt-8 sm:text-sm">
          These prices are hypotheses we are still testing. In this prototype, checkout uses test cards and no money moves.
        </p>
      </div>
    </section>
  );
}
