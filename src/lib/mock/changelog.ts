// SUP-04: the public changelog. Plain copy, newest first.
export const CHANGELOG: { date: string; version: string; title: string; lines: string[] }[] = [
  {
    date: "2026-12-08",
    version: "0.9.0",
    title: "Team policies",
    lines: ["Admins can lock training off for the whole team.", "Set a maximum history retention of 7 or 30 days.", "Block apps for everyone, Terminal included."],
  },
  {
    date: "2026-11-24",
    version: "0.8.0",
    title: "Regional pricing",
    lines: ["Pro costs about $6 a month in Bangladesh, India, Pakistan and Indonesia.", "Checkout shows tax for your country."],
  },
  {
    date: "2026-11-10",
    version: "0.7.0",
    title: "Hands-free mode",
    lines: ["Double-tap your hotkey to dictate without holding it.", "It stops after 30 seconds of silence, or when you say stop."],
  },
  {
    date: "2026-10-27",
    version: "0.6.0",
    title: "Prompt Mode templates",
    lines: ["Ramble at your agent and get a clear prompt with goal, context, constraints and steps.", "File names you say become tags.", "Nothing is sent until you insert it."],
  },
  {
    date: "2026-10-13",
    version: "0.5.0",
    title: "The meaning guard",
    lines: ["Clean-up can never drop a not, a number, a date or a name.", "If it tries, that sentence keeps your words, and the diff shows why."],
  },
];
