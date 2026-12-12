// The reviewer guide (/guide), from docs/prototype-scope.md sections 2, 4, 7 and 8.

export const LOGINS = [
  { email: "demo@whisperflow.app", account: "Free user", shows: "Weekly word meter, warnings and the limit, the trial and upgrade, checkout and billing." },
  { email: "pro@whisperflow.app", account: "Pro user who owns a team", shows: "Team admin: invites, roles, shared dictionary, members table and totals-only usage." },
];
export const PASSWORD = "WhisperFlow2026!";

export type Flow = { flow: string; where: { label: string; href: string }[]; try: string; note?: string };

export const FLOWS: Flow[] = [
  { flow: "Login and app shell", where: [{ label: "Sign-in", href: "/login" }, { label: "Help", href: "/help" }], try: "Sign in as pro@whisperflow.app, open Help from an error toast (Judge tools, Show a sample error), then Tab through the nav without a mouse." },
  { flow: "Onboarding", where: [{ label: "Setup", href: "/welcome" }, { label: "Settings, Health check", href: "/settings#app" }], try: "Pick Code prompts, watch the green ticks, speak to see the live mic bar, run the practice dictation." },
  { flow: "Dictation and Faithful diff", where: [{ label: "Dictate", href: "/dictate" }], try: "Play the clip with \"not\" and a number, open What AI changed, toggle Raw, edit, press Esc during the next one." },
  { flow: "Prompt Mode", where: [{ label: "Dictate, target Code editor", href: "/dictate" }], try: "Pick Code editor, hold Alt+P, accept the consent card, check the @file tag and the context chip, insert." },
  { flow: "History and recovery", where: [{ label: "History", href: "/history" }], try: "Search \"invoice\", retry the Needs retry entry, then Judge tools, Go offline and dictate once." },
  { flow: "Settings", where: [{ label: "Settings", href: "/settings" }], try: "Add kubectl with \"cube cuttle\" on the Dictionary tab, dictate the cube cuttle clip, then add an app to the never-listen list and try it." },
  { flow: "Billing", where: [{ label: "Plan and billing", href: "/billing" }], try: "As demo@, check out with the decline card, then the success card, then cancel and reactivate." },
  { flow: "Usage meter and team admin", where: [{ label: "Dictate (meter in the top bar)", href: "/dictate" }, { label: "Team (pro@)", href: "/team" }], try: "Judge tools, Add 250 words until the 80% and 95% warnings and the limit, then as pro@ invite a teammate and change a role." },
  { flow: "Stretch: Privacy center", where: [{ label: "Privacy center", href: "/settings/privacy" }], try: "Export history as CSV, then sign out and read the local-wipe warning." },
  { flow: "Stretch: Smart output", where: [{ label: "Dictate", href: "/dictate" }], try: "Play the Self-correction clip (Tuesday, no wait, Thursday) and see the diff; click Email's password field and try to insert." },
  {
    flow: "Stretch: Command Mode, integrations",
    where: [{ label: "Dictate, Voice commands", href: "/dictate" }, { label: "Integrations", href: "/integrations" }],
    try: "Dictate a message, hold Alt+K with \"post this to #eng\" and confirm the card, then open it in Integrations.",
    note: "Command Mode editing (\"make it friendlier\", undo, reply by voice) is not built in this prototype.",
  },
  { flow: "Stretch: Language", where: [{ label: "Dictate, Bangla clip", href: "/dictate" }, { label: "History", href: "/history" }], try: "Turn on translation in Settings, App, play the mixed Bangla and English clip and compare Original and English." },
  {
    flow: "Stretch: Plans, admin, support, emails",
    where: [{ label: "Plan and billing", href: "/billing" }, { label: "Team, Policies", href: "/team" }, { label: "Status", href: "/status" }, { label: "Outbox", href: "/outbox" }],
    try: "Change the billing country to see tax, lock training off for the team, toggle the outage on Status, read the emails in the Outbox.",
  },
  { flow: "Placeholders", where: [{ label: "Get the apps", href: "/download" }], try: "See the Mac, Windows, Chrome and iPhone pages, each marked Coming soon." },
];

export const SIMULATED = [
  "Clips are canned: Record plays a sample clip with its raw transcript and Light and Standard clean-ups, so you see the same result every time.",
  "Fake system steps: permission ticks, the IDE extension install, the desktop helper's typing.",
  "Fake transactions: test-mode checkout, renewals, refunds, invoices and emails. No money moves and nothing is sent.",
  "Real: everything else runs in your browser: state, rules, search, diffs, maths, the meaning guard and localStorage.",
  "One real audio feature: the microphone level bar in setup uses your real mic, with a sample bar if the browser blocks it.",
];

export const NOT_BUILT: [string, string, string][] = [
  ["CAP-05", "Fast cloud transcription", "Needs a real speech-to-text API and a server. The prototype uses canned clips."],
  ["CAP-13", "Offline local model", "Needs an on-device speech model."],
  ["BIL-09", "Plans and entitlements service", "A server source of truth fed by payment webhooks. The prototype keeps plan state in the browser."],
  ["LIM-05", "Server-side enforcement", "Needs a server. The prototype counts words in the browser."],
  ["ADM-04", "Product analytics (no content)", "Needs a hosted analytics tool and has nothing for a user to click."],
  ["HIS-07", "Sync history across devices", "Needs an encrypted sync server and a second device."],
  ["SET-06", "Settings follow your account", "Needs account sync on a server."],
  ["PLT-03", "Safe auto-update", "A native desktop updater."],
  ["PLT-05", "Crash and error reporting", "Needs a reporting service and is invisible to users."],
  ["PLT-06", "Resource budget", "A native performance target with nothing to show in a browser."],
  ["INT-01", "JetBrains extension", "A native IDE plugin."],
  ["INT-04", "MCP server for dictations", "Needs a running server for AI tools to call."],
  ["PRV-10", "SSO and SCIM", "Needs a real identity provider."],
];
