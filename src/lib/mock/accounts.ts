// The two demo accounts from docs/prototype-scope.md section 2. Both share one password.

export type Plan = "free" | "pro";
export type Role = "member" | "owner";

export type DemoAccount = {
  email: string;
  plan: Plan;
  role: Role;
  /** "Account" column of the scope table */
  label: string;
  /** "Use it to see" column of the scope table */
  shows: string;
};

export const DEMO_PASSWORD = "WhisperFlow2026!";

export const ACCOUNTS: DemoAccount[] = [
  {
    email: "demo@whisperflow.app",
    plan: "free",
    role: "member",
    label: "Free user",
    shows: "Weekly word meter, warnings and the limit, the trial and upgrade, checkout and billing.",
  },
  {
    email: "pro@whisperflow.app",
    plan: "pro",
    role: "owner",
    label: "Pro user who owns a team",
    shows: "Team admin: invites, roles, shared dictionary, members table and totals-only usage.",
  },
];

export function findAccount(email: string) {
  const e = email.trim().toLowerCase();
  return ACCOUNTS.find((a) => a.email === e);
}

export const PLAN_LABEL: Record<Plan, string> = { free: "Free", pro: "Pro" };
