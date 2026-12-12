// Mock data for Settings (build step 6): microphones (SET-02), the seed dictionary (DIC-01), the apps the
// never-listen list can hold (PRV-04) and the provider strings of the data receipt (PRV-03).

export type Mic = { id: string; name: string; short: string; systemDefault?: boolean };

export const MICS: Mic[] = [
  { id: "builtin", name: "Built-in microphone", short: "Built-in microphone", systemDefault: true },
  { id: "usb", name: "USB headset", short: "Headset" },
  { id: "buds", name: "Wireless earbuds", short: "Earbuds" },
];

export type Term = { id: string; term: string; soundsLike: string };

// kubectl is left out on purpose: judges add it with "cube cuttle" (docs/prototype-scope.md, Where to click)
export const SEED_TERMS: Omit<Term, "id">[] = [
  { term: "iOS", soundsLike: "" },
  { term: "Next.js", soundsLike: "next js" },
  { term: "Postgres", soundsLike: "post gress" },
  { term: "Tinroof", soundsLike: "tin roof" },
  { term: "Mehnaz", soundsLike: "meh naz" },
  { term: "OAuth", soundsLike: "oh auth" },
  { term: "GraphQL", soundsLike: "graph q l" },
  { term: "Vercel", soundsLike: "ver sell" },
  { term: "TypeScript", soundsLike: "" },
  { term: "Figma", soundsLike: "" },
];

/** Apps the never-listen list can hold: the two seeded ones and the five mock target apps. */
export const LISTEN_APPS: { id: string; label: string }[] = [
  { id: "password-manager", label: "Password manager" },
  { id: "banking", label: "Banking app" },
  { id: "chat", label: "Chat" },
  { id: "email", label: "Email" },
  { id: "code", label: "Code editor" },
  { id: "ai", label: "AI chat" },
  { id: "terminal", label: "Terminal" },
];

export const SEED_NEVER_LISTEN = ["password-manager", "banking"];

// PRV-02 and PRV-03: zero-retention providers; the names and regions are placeholders for the prototype
export const PROVIDERS = {
  speech: { name: "Speech-to-text API, zero retention", region: "EU (Frankfurt)" },
  cleanup: { name: "Language model API, zero retention", region: "EU (Frankfurt)" },
};

// DIC-03: three seeded snippets; the cue is what you say, the text is what lands
export const SEED_SNIPPETS: { cue: string; text: string }[] = [
  { cue: "my calendar link", text: "https://cal.example/sam/30min" },
  { cue: "my address", text: "Tinroof Studio, Lakeside Road, Dhanmondi" },
  { cue: "standup template", text: "Yesterday:\nToday:\nBlockers:" },
];
