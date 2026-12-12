// ADM-05: five more users for the internal support console. Plan, usage, errors (codes and times only) and
// payments. There is no content here on purpose: the console never sees dictated text.

export type ConsoleUser = {
  key: string;
  name: string;
  email: string;
  plan: "Free" | "Pro" | "Team";
  trialEnd: string | null;
  weeklyWords: number;
  totalEntries: number;
  lastActive: string;
  errors: { code: string; at: string }[];
  payments: { id: string; at: string; description: string; cents: number; status: "paid" | "refunded" }[];
};

const ago = (now: Date, h: number) => new Date(now.getTime() - h * 36e5).toISOString();
const ahead = (now: Date, d: number) => new Date(now.getTime() + d * 864e5).toISOString();

export function seedConsoleUsers(now: Date): ConsoleUser[] {
  return [
    {
      key: "u-ana",
      name: "Ana Costa",
      email: "ana@studio.example",
      plan: "Pro",
      trialEnd: ahead(now, 5),
      weeklyWords: 3480,
      totalEntries: 61,
      lastActive: ago(now, 2),
      errors: [{ code: "INS-PASTE-BLOCKED", at: ago(now, 30) }],
      payments: [],
    },
    {
      key: "u-li",
      name: "Li Wei",
      email: "li.wei@lab.example",
      plan: "Pro",
      trialEnd: null,
      weeklyWords: 12200,
      totalEntries: 410,
      lastActive: ago(now, 1),
      errors: [],
      payments: [
        { id: "cp-li-2", at: ago(now, 24 * 9), description: "Pro, monthly", cents: 1500, status: "paid" },
        { id: "cp-li-1", at: ago(now, 24 * 39), description: "Pro, monthly", cents: 1500, status: "paid" },
      ],
    },
    {
      key: "u-omar",
      name: "Omar Haddad",
      email: "omar@agency.example",
      plan: "Free",
      trialEnd: null,
      weeklyWords: 1980,
      totalEntries: 88,
      lastActive: ago(now, 6),
      errors: [
        { code: "CAP-MIC-SILENT", at: ago(now, 20) },
        { code: "CAP-MIC-SILENT", at: ago(now, 19) },
      ],
      payments: [],
    },
    {
      key: "u-jo",
      name: "Jo Brennan",
      email: "jo@freelance.example",
      plan: "Team",
      trialEnd: null,
      weeklyWords: 5400,
      totalEntries: 230,
      lastActive: ago(now, 30),
      errors: [{ code: "BIL-CARD-DECLINED", at: ago(now, 24 * 3) }],
      payments: [{ id: "cp-jo-1", at: ago(now, 24 * 60), description: "Team, 3 seats, billed annually", cents: 64800, status: "paid" }],
    },
    {
      key: "u-mina",
      name: "Mina Rahman",
      email: "mina@school.example",
      plan: "Free",
      trialEnd: null,
      weeklyWords: 420,
      totalEntries: 12,
      lastActive: ago(now, 24 * 4),
      errors: [{ code: "ONB-PERMISSION-DENIED", at: ago(now, 24 * 4) }],
      payments: [],
    },
  ];
}
