// About 26 seed history entries per account over the last two weeks (docs/prototype-scope.md flow 5, step 3).
// One "needs retry" and one "not inserted" drive the banner; two mention an invoice for the "invoice" search.
// Times are built relative to the moment of seeding, so Reset demo data always gives a fresh two weeks.

import type { Level } from "@/lib/dictation";
import type { AppId } from "@/lib/mock/targets";
import type { HistoryEntry } from "@/lib/store";

type Seed = {
  daysAgo: number;
  at: string; // "HH:MM", 24-hour
  app: AppId;
  level: Level;
  raw: string;
  final: string;
  status?: HistoryEntry["status"];
};

const SEED: Seed[] = [
  { daysAgo: 0, at: "09:12", app: "chat", level: "standard", raw: "um, morning team, standup is moved to 10 today", final: "Morning team, standup is moved to 10 today." },
  { daysAgo: 0, at: "08:40", app: "email", level: "standard", raw: "hi Priya, uh, the invoice for November is attached, let me know if anything looks off", final: "Hi Priya, the invoice for November is attached. Let me know if anything looks off." },
  { daysAgo: 1, at: "17:55", app: "code", level: "light", raw: "fix the, the retry delay in sync dot ts", final: "Fix the retry delay in sync.ts.", status: "needs retry" },
  { daysAgo: 1, at: "16:20", app: "ai", level: "standard", raw: "okay so explain why the login test is flaky on CI, um, it fails one in five runs", final: "Explain why the login test is flaky on CI. It fails one in five runs." },
  { daysAgo: 1, at: "14:41", app: "chat", level: "standard", raw: "uh, can someone review my pull request before 4", final: "Can someone review my pull request before 4?" },
  { daysAgo: 1, at: "11:03", app: "page", level: "off", raw: "notes from the call, client wants the export button back", final: "notes from the call, client wants the export button back", status: "not inserted" },
  { daysAgo: 2, at: "15:30", app: "email", level: "standard", raw: "hi Sam, thanks for the quick turnaround, um, the new copy works for us", final: "Hi Sam, thanks for the quick turnaround. The new copy works for us." },
  { daysAgo: 2, at: "10:18", app: "chat", level: "light", raw: "um, heading to lunch, back in 30", final: "Heading to lunch, back in 30." },
  { daysAgo: 3, at: "19:20", app: "code", level: "standard", raw: "um, run cube cuttle get pods on staging", final: "Run cube cuttle get pods on staging." },
  { daysAgo: 3, at: "18:05", app: "code", level: "standard", raw: "add a test for the empty cart case", final: "Add a test for the empty cart case." },
  { daysAgo: 3, at: "13:47", app: "ai", level: "standard", raw: "write a short summary of this pull request for the changelog, uh, keep it under 50 words", final: "Write a short summary of this pull request for the changelog. Keep it under 50 words." },
  { daysAgo: 4, at: "16:12", app: "email", level: "standard", raw: "hi Rafi, we can't move the launch, um, marketing already booked the slot for Thursday", final: "Hi Rafi, we can't move the launch. Marketing already booked the slot for Thursday." },
  { daysAgo: 4, at: "09:35", app: "chat", level: "standard", raw: "uh, who owns the billing alerts this week", final: "Who owns the billing alerts this week?" },
  { daysAgo: 5, at: "17:22", app: "page", level: "standard", raw: "draft reply to the vendor about the late invoice, um, ask for the corrected total by Friday", final: "Draft reply to the vendor about the late invoice. Ask for the corrected total by Friday." },
  { daysAgo: 5, at: "11:50", app: "ai", level: "light", raw: "refactor this function so it doesn't mutate the input", final: "Refactor this function so it doesn't mutate the input." },
  { daysAgo: 6, at: "15:08", app: "chat", level: "standard", raw: "um, demo went well, they want a follow up next Tuesday", final: "Demo went well. They want a follow-up next Tuesday." },
  { daysAgo: 7, at: "10:44", app: "code", level: "standard", raw: "rename user id to account id in the session model", final: "Rename user id to account id in the session model." },
  { daysAgo: 7, at: "09:02", app: "email", level: "light", raw: "hi team, the office is closed on Monday", final: "Hi team, the office is closed on Monday." },
  { daysAgo: 8, at: "16:33", app: "ai", level: "standard", raw: "what's the fastest way to profile a slow query in postgres", final: "What's the fastest way to profile a slow query in Postgres?" },
  { daysAgo: 9, at: "14:15", app: "chat", level: "standard", raw: "uh, the staging database is back, sorry for the noise", final: "The staging database is back, sorry for the noise." },
  { daysAgo: 9, at: "09:58", app: "page", level: "standard", raw: "ideas for onboarding, um, shorter steps, a progress bar, a skip button", final: "Ideas for onboarding: shorter steps, a progress bar, a skip button." },
  { daysAgo: 10, at: "17:40", app: "email", level: "standard", raw: "hi Mehnaz, um, the budget for Q1 is $12,000, not $15,000", final: "Hi Mehnaz, the budget for Q1 is $12,000, not $15,000." },
  { daysAgo: 11, at: "11:27", app: "code", level: "off", raw: "bump the version to 2.4.1", final: "bump the version to 2.4.1" },
  { daysAgo: 12, at: "15:52", app: "ai", level: "standard", raw: "turn these notes into three bullet points for the team update", final: "Turn these notes into three bullet points for the team update." },
  { daysAgo: 13, at: "10:09", app: "chat", level: "light", raw: "um, can we push the retro to next week", final: "Can we push the retro to next week?" },
  { daysAgo: 13, at: "08:31", app: "email", level: "standard", raw: "hi Sam, uh, I'll be out on the 3rd, back on the 4th", final: "Hi Sam, I'll be out on the 3rd, back on the 4th." },
];

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function seedHistory(now = new Date()): HistoryEntry[] {
  return SEED.map((s, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - s.daysAgo);
    const [h, m] = s.at.split(":").map(Number);
    d.setHours(h, m, 0, 0);
    // a seed time later than now (early in the day) moves back a day so nothing is in the future
    if (d > now) d.setDate(d.getDate() - 1);
    return {
      id: `seed-${i + 1}`,
      at: d.toISOString(),
      app: s.app,
      mode: "dictation" as const,
      level: s.level,
      clipId: "seed",
      raw: s.raw,
      cleaned: s.final,
      final: s.final,
      words: words(s.final),
      status: s.status ?? "inserted",
      guardKept: false,
    };
  }).sort((a, b) => b.at.localeCompare(a.at));
}
