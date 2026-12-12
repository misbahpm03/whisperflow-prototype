// The seeded team of pro@ (docs/prototype-scope.md, step 8): "Tinroof", 6 people, 5 shared terms, weekly totals.
import type { Team } from "../team.ts";

const ago = (now: Date, hours: number) => new Date(now.getTime() - hours * 36e5).toISOString();

export function seedTeam(now: Date): Team {
  return {
    name: "Tinroof",
    inviteCode: "tinroof-7q4k2m",
    members: [
      { id: "m-1", name: "Sam Okafor", email: "pro@whisperflow.app", role: "owner", seat: "active", lastActive: ago(now, 0.1), you: true },
      { id: "m-2", name: "Mehnaz Karim", email: "mehnaz@tinroof.example", role: "admin", seat: "active", lastActive: ago(now, 3) },
      { id: "m-3", name: "Priya Nair", email: "priya@tinroof.example", role: "member", seat: "active", lastActive: ago(now, 26) },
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
    // shared dictionary (TEM-04, next step)
    terms: [
      { term: "Tinroof Sync", soundsLike: "tin roof sync" },
      { term: "useAuthToken", soundsLike: "use auth token" },
      { term: "staging-eu", soundsLike: "staging e u" },
      { term: "billing-service", soundsLike: "billing service" },
      { term: "OKR", soundsLike: "o k r" },
    ],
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
  };
}
