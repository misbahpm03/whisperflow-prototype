// Plans and prices from docs/customer-profiles.md section 4 and docs/prototype-scope.md flow 5.
// Every price there is a hypothesis to test. Shared by the landing page pricing and /billing.

export type Billing = "monthly" | "annual";
export type PlanId = "pro_monthly" | "pro_annual" | "team";

export const PLANS: { name: "Free" | "Pro" | "Team"; what: string; price: (b: Billing) => [string, string] }[] = [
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

/** What a checkout charges today, in cents, and its line in the payments list. Team is one seat until step 9. */
export const CHARGE: Record<PlanId, { cents: number; label: string; months: number }> = {
  pro_monthly: { cents: 1500, label: "Pro, monthly", months: 1 },
  pro_annual: { cents: 14400, label: "Pro, billed annually ($12 a month)", months: 12 },
  team: { cents: 21600, label: "Team, 1 seat, billed annually ($18 a month)", months: 12 },
};

export const PRICES_NOTE = "These prices are hypotheses we are still testing. In this prototype, checkout uses test cards and no money moves.";
