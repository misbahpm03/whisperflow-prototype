// SUP-04: the public status page. The 29 days before today per component, oldest first (today is live); one past incident.
export type Health = "Operational" | "Degraded" | "Outage";
export type Component = { id: string; name: string; days: Health[] };

const ok = (n: number): Health[] => Array.from({ length: n }, () => "Operational");

export const COMPONENTS: Component[] = [
  { id: "signin", name: "Sign-in", days: ok(29) },
  // 12 days ago: a slow speech provider for part of a day
  { id: "speech", name: "Speech recognition", days: [...ok(17), "Degraded", ...ok(11)] },
  { id: "cleanup", name: "Clean-up", days: ok(29) },
  { id: "billing", name: "Billing", days: ok(29) },
  { id: "website", name: "Website", days: ok(29) },
];

export const PAST_INCIDENT = {
  daysAgo: 12,
  component: "Speech recognition",
  title: "Slow transcription",
  note: "Our speech provider answered slowly for 40 minutes. Audio was kept on people's devices and every dictation went through once it recovered. No text was lost.",
};

export const OUTAGE_NOTE =
  "Our speech provider is down. Dictations are kept on your device and sent when it's back. Clean-up, History and sign-in still work.";
