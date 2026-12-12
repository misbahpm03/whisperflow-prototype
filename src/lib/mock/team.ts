// The seeded team of pro@ (docs/prototype-scope.md, step 8): "Tinroof", 6 people, 5 shared terms, weekly totals.
import type { Team } from "../team.ts";
import { SEAT_YEAR_CENTS } from "../billing.ts";

const ago = (now: Date, hours: number) => new Date(now.getTime() - hours * 36e5).toISOString();

export function seedTeam(now: Date): Team {
  const periodStart = new Date(now.getTime() - 200 * 864e5);
  return {
    name: "Tinroof",
    inviteCode: "tinroof-7q4k2m",
    members: [
      { id: "m-1", name: "Sam Okafor", email: "pro@whisperflow.app", role: "owner", seat: "active", lastActive: ago(now, 0.1), you: true },
      { id: "m-2", name: "Mehnaz Karim", email: "mehnaz@tinroof.example", role: "admin", seat: "active", lastActive: ago(now, 3) },
      { id: "m-3", name: "Priya Nair", email: "priya@tinroof.example", role: "member", seat: "active", lastActive: ago(now, 26), ownPro: true },
      { id: "m-4", name: "Diego Santos", email: "diego@tinroof.example", role: "member", seat: "active", lastActive: ago(now, 50) },
      { id: "m-5", name: "Arjun Mehta", email: "arjun@tinroof.example", role: "member", seat: "active", lastActive: ago(now, 120) },
      {
        id: "m-6",
        name: "Lena Fischer",
        email: "lena@tinroof.example",
        role: "member",
        seat: "invited",
        lastActive: null,
        expiresAt: new Date(now.getTime() + 9 * 864e5).toISOString(),
      },
    ],
    // shared dictionary and snippets (TEM-04)
    terms: [
      { id: "t-1", term: "Tinroof Sync", soundsLike: "tin roof sync" },
      { id: "t-2", term: "useAuthToken", soundsLike: "use auth token" },
      { id: "t-3", term: "staging-eu", soundsLike: "staging e u" },
      { id: "t-4", term: "billing-service", soundsLike: "billing service" },
      { id: "t-5", term: "OKR", soundsLike: "o k r" },
    ],
    snippets: [
      { id: "ts-1", cue: "our repo link", text: "https://git.example/tinroof/app" },
      { id: "ts-2", cue: "release checklist", text: "Tests green\nChangelog updated\nRelease tagged" },
    ],
    whoCanAdd: "everyone",
    totals: {
      words: 18420,
      activeUsers: 5,
      topApps: [
        { app: "Code editor", words: 7900 },
        { app: "Chat", words: 5200 },
        { app: "AI chat", words: 3300 },
        { app: "Email", words: 2020 },
      ],
      minutesSaved: 338,
    },
    // BIL-10: paid yearly since 200 days ago for the 5 active seats; the invite isn't billed until accepted
    sub: {
      plan: "paid",
      trialEnd: null,
      periodStart: periodStart.toISOString(),
      periodEnd: new Date(periodStart.getTime() + 365 * 864e5).toISOString(),
      creditCents: 0,
      lines: [{ id: "team-seed-1", at: periodStart.toISOString(), description: "Team, 5 seats, billed annually", cents: 5 * SEAT_YEAR_CENTS }],
    },
  };
}
