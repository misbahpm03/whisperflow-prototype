"use client";

import { create } from "zustand";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import type { Level } from "@/lib/dictation";
import { ACCOUNTS, findAccount, type Plan, type Role } from "@/lib/mock/accounts";
import { FREE, seedPro, type BillingState } from "@/lib/billing";
import { seedHistory } from "@/lib/mock/history";
import type { PlanId } from "@/lib/mock/plans";
import { SEED_NEVER_LISTEN, SEED_SNIPPETS, SEED_TERMS, type Term } from "@/lib/mock/settings";
import type { Replacement } from "@/lib/dictionary";
import { seedUsage, type Usage } from "@/lib/usage";
import type { Team } from "@/lib/team";
import { seedTeam } from "@/lib/mock/team";
import { seedDevices, type Device } from "@/lib/mock/devices";
import { effectiveSettings } from "@/lib/policy";
import { planSig } from "@/lib/emails";
import type { EmailDraft } from "@/lib/mock/emails";
import { seedIntegrations, type Integrations } from "@/lib/mock/integrations";
import { emptyFields, type AppId } from "@/lib/mock/targets";

// One store, saved per account under "wf:v1:<email>" plus "wf:v1:session". Later steps add fields to AccountState.

export type ContactMessage = {
  id: string;
  at: string;
  message: string;
  plan: Plan;
  browser: string;
  appVersion: string;
  /** SUP-02: the same diagnostics bundle, when the box is ticked */
  diagnostics?: Record<string, unknown>;
};
/** SUP-02: a sent diagnostics bundle and its reference */
export type Email = EmailDraft & { id: string; at: string; read: boolean };
export type ToastKind = "inserted" | "saved" | "warnings" | "retry" | "sent";
export type DiagnosticsSent = { ref: string; at: string; attached: boolean; bundle: Record<string, unknown> };

export type CheckoutFor = PlanId | "card" | "team_billing";

export type Hotkeys = { record: string; pasteLast: string; prompt: string; command: string };
/** PRV-06: asked once, before Prompt Mode first reads the editor */
export type PromptConsent = "unset" | "allowed" | "denied";

export type HistoryEntry = {
  id: string;
  at: string;
  app: string;
  mode: "dictation" | "file" | "prompt";
  level: Level;
  clipId: string;
  raw: string;
  cleaned: string;
  final: string;
  words: number;
  /** offline: saved while offline, waiting to retry (PLT-04); retried: a late success, kept in History (CAP-07) */
  status: HistoryStatus;
  guardKept: boolean;
  /** DIC-01: what the dictionary replaced, for the "From your dictionary" mark */
  dict?: Replacement[];
  /** DIC-03: snippets that expanded */
  snippets?: { cue: string; text: string }[];
  /** CAP-11: translated from another language; raw holds the original */
  translatedFrom?: string;
  /** OUT-06: self-corrections kept as intended */
  corrections?: { from: string; to: string }[];
  /** INT-02, INT-03: "Posted to #eng" or "Created TIN-105", with a link */
  actions?: { label: string; href: string }[];
  /** SUP-03: the user sent a "meaning changed" report on it */
  reported?: boolean;
};

/** SUP-03: content is attached only when the user ticks the box */
export type Report = {
  id: string;
  at: string;
  entryId: string;
  reason: "meaning" | "word" | "format";
  note: string;
  attached: { raw: string; cleaned: string } | null;
};

import type { AppRule } from "@/lib/rules";
export type { AppRule };
/** SET-04: a rule per target app */
export const DEFAULT_RULE: AppRule = { mode: "dictation", level: "default", off: false, tone: "off" };

/** "will retry": kept on this device during a speech provider outage (SUP-04), retried like "offline" */
export type HistoryStatus = "inserted" | "not inserted" | "needs retry" | "retrying" | "offline" | "will retry" | "retried";

/** The Dictate panel's fields and simulated cursor, kept so History can insert into them (HIS-03). */
export type DictateState = { fields: Record<AppId, string>; cursor: Record<AppId, boolean>; lastCursor: AppId | null };

/** ONB-02: what the person mostly writes */
export type Writes = "code" | "messages" | "both";

export type Settings = {
  /** ONB-02: the role answer and the defaults it sets on Dictate */
  writes: Writes | null;
  defaultApp: AppId;
  promptTip: boolean;
  cleanupLevel: Level;
  hotkeys: Hotkeys;
  promptConsent: PromptConsent;
  /** SET-02: the picked mic and the ones that were unplugged */
  mic: { selected: string; disconnected: string[] };
  /** SET-03: sounds and overlay work here; the last two are desktop-app settings, saved for later */
  behaviour: { sounds: boolean; overlay: boolean; launchAtLogin: boolean; menuBar: boolean };
  /** PRV-01: off by default */
  training: boolean;
  /** PRV-04: app ids where WhisperFlow never records, reads context or inserts */
  neverListen: string[];
  /** NOT-04: email and toast types; billing emails and error toasts can't be turned off */
  notify: { emails: { welcome: boolean; trialEnding: boolean; summary: boolean }; toasts: Record<ToastKind, boolean> };
  /** ACC-02 display options; reduceMotion off means "follow the system setting" */
  a11y: { largeOverlay: boolean; reduceMotion: boolean; pillText: boolean };
  /** SET-05: US or UK English, for spelling and dates */
  spelling: "us" | "uk";
  /** CAP-10, CAP-11: translate other languages to English, off by default */
  translate: boolean;
  /** CAP-06: days audio is kept on this device */
  audioDays: 1 | 7 | 30;
  /** ONB-06: the VS Code or Cursor extension that gives Prompt Mode the open file */
  ideExtension: boolean;
  /** SET-04: per-app rules; the onboarding defaults stay the fallback */
  rules: Record<AppId, AppRule>;
};

export type AccountState = {
  email: string;
  plan: Plan;
  role: Role;
  contactMessages: ContactMessage[];
  /** step 2: the clean-up level (onboarding sets it in step 7) and the hotkeys (Settings rebinds them in step 6) */
  settings: Settings;
  /** DIC-01: the personal dictionary */
  dictionary: Term[];
  /** DIC-03 */
  snippets: { id: string; cue: string; text: string }[];
  /** SUP-03 */
  reports: Report[];
  /** CAP-03: where the overlay pill was dragged, in px from the top left; null is the default spot */
  overlay: { x: number; y: number } | null;
  history: HistoryEntry[];
  dictate: DictateState;
  /** step 5: the plan state machine (src/lib/billing.ts) */
  billing: BillingState;
  /** step 7: false until onboarding is finished or skipped; Settings, Health check, reopens it */
  onboardingDone: boolean;
  /** step 8: the weekly word counter's adjustment and warnings (LIM-01, LIM-03) */
  usage: Usage;
  /** CAP-06: "Delete all saved audio now" was used at this time */
  audioClearedAt: string | null;
  /** PRV-09 */
  devices: Device[];
  /** LIM-06: Judge tools "Simulate extreme use" shows a calm notice; nothing is ever blocked */
  fairUseNotice: boolean;
  /** SUP-02 */
  diagnosticsSent: DiagnosticsSent[];
  /** NOT-02, NOT-03: the demo outbox, the event keys already emailed, and the plan we last wrote about */
  mail: { emails: Email[]; keys: string[]; planSig: string };
  /** DIC-02: "old to new" pairs the user said No to, so they aren't offered again */
  learnDismissed: string[];
  /** step 14: the mock team chat and issue tracker */
  integrations: Integrations;
  /** step 8: the team this account belongs to (pro@ owns "Tinroof"), null for none */
  team: Team | null;
  seededAt: string;
};

export const DEFAULT_HOTKEYS: Hotkeys = { record: "Alt+Space", pasteLast: "Alt+Shift+V", prompt: "Alt+P", command: "Alt+K" };

/** clockOffsetDays: the demo clock (Judge tools moves it); now() in src/lib/clock.ts adds it to the real time */
/** ADM-05: the support console's audit log and its changes to the seeded console users */
export type AuditEntry = { id: string; at: string; who: string; action: string; target: string; reason: string };
export type Support = { audit: AuditEntry[]; overrides: Record<string, { trialEnd?: string; refunded?: string[] }> };
const NO_SUPPORT: Support = { audit: [], overrides: {} };

/** PLT-02, PLT-07, PLT-08, PLT-09 placeholders: waitlist sign-ups, kept on this device, signed in or not */
export type WaitlistEntry = { email: string; platform: string; at: string };

type Persisted = { session: string | null; accounts: Record<string, AccountState>; clockOffsetDays: number; support: Support; waitlist: WaitlistEntry[] };

type Store = Persisted & {
  /** the Judge tools "Go offline" switch (not saved: a reload is back online) */
  demoOffline: boolean;
  /** SUP-04: Judge tools "Speech provider outage" (not saved: a reload ends it) */
  speechOutage: boolean;
  setSpeechOutage: (on: boolean) => void;
  /** a toast to show once the app shell is on screen (not saved), e.g. "You're set up" after onboarding */
  flash: string | null;
  setFlash: (t: string | null) => void;
  setClockOffset: (days: number) => void;
  /** apply a billing step (a pure function of src/lib/billing.ts) to the signed-in account */
  updateBilling: (fn: (b: BillingState) => BillingState) => void;
  /** the checkout dialog, opened from /billing, the trial-end card or the past-due banner */
  /** a plan, "card" to update the saved card (BIL-04), or "team_billing" to add billing to the team (BIL-10) */
  checkoutFor: CheckoutFor | null;
  openCheckout: (plan: CheckoutFor | null) => void;
  setDemoOffline: (on: boolean) => void;
  setDictate: (fn: (d: DictateState) => Partial<DictateState>) => void;
  /** put text at the end of a Dictate field, as a dictation lands at the cursor (INS-01) */
  insertText: (app: AppId, text: string) => void;
  deleteHistory: (ids: string[]) => HistoryEntry[];
  restoreHistory: (entries: HistoryEntry[]) => void;
  signIn: (email: string) => boolean;
  signOut: () => void;
  resetDemoData: () => void;
  /** ADM-05: change a named account (the console acts on accounts other than the signed-in one) */
  patchAccountByEmail: (email: string, fn: (a: AccountState) => Partial<AccountState>) => void;
  setSupport: (fn: (s: Support) => Support) => void;
  /** adds the sign-up; false when this email is already on that platform's list */
  joinWaitlist: (e: Omit<WaitlistEntry, "at">) => boolean;
  addContactMessage: (m: Omit<ContactMessage, "id" | "at">) => void;
  setCleanupLevel: (level: Level) => void;
  setPromptConsent: (c: PromptConsent) => void;
  /** change any settings of the signed-in account */
  updateSettings: (fn: (s: Settings) => Partial<Settings>) => void;
  setDictionary: (fn: (terms: Term[]) => Term[]) => void;
  setSnippets: (fn: (s: AccountState["snippets"]) => AccountState["snippets"]) => void;
  addReport: (r: Omit<Report, "id" | "at">) => void;
  setOnboardingDone: (done: boolean) => void;
  /** change any field of the signed-in account */
  patchAccount: (fn: (a: AccountState) => Partial<AccountState>) => void;
  /** PRV-05 and PRV-07: remove the signed-in account's local data and sign out; the next sign-in seeds it again */
  wipeAndSignOut: () => void;
  updateUsage: (fn: (u: Usage) => Usage) => void;
  updateTeam: (fn: (t: Team | null) => Team | null) => void;
  setOverlay: (pos: { x: number; y: number } | null) => void;
  addHistory: (e: Omit<HistoryEntry, "id" | "at">) => string;
  updateHistory: (id: string, patch: Partial<HistoryEntry>) => void;
};

const PREFIX = "wf:v1:";
const SESSION_KEY = `${PREFIX}session`;
const CLOCK_KEY = `${PREFIX}clock`;
const SUPPORT_KEY = `${PREFIX}support`;
const WAITLIST_KEY = `${PREFIX}waitlist`;

/** The starting state of one demo account. "Reset demo data" puts both back here. */
export function seedAccount(email: string): AccountState {
  const a = findAccount(email);
  if (!a) throw new Error(`not a demo account: ${email}`);
  const seededNow = new Date();
  const history = seedHistory(seededNow);
  const acc: AccountState = {
    email: a.email,
    plan: a.plan,
    role: a.role,
    contactMessages: [],
    settings: {
      cleanupLevel: "standard",
      writes: null,
      defaultApp: "chat",
      promptTip: false,
      hotkeys: { ...DEFAULT_HOTKEYS },
      promptConsent: "unset",
      mic: { selected: "builtin", disconnected: [] },
      behaviour: { sounds: true, overlay: true, launchAtLogin: true, menuBar: true },
      training: false,
      neverListen: [...SEED_NEVER_LISTEN],
      // pro@ already has the extension; demo@ adds it in onboarding
      ideExtension: a.plan === "pro",
      audioDays: 7,
      spelling: "us",
      a11y: { largeOverlay: false, reduceMotion: false, pillText: false },
      notify: { emails: { welcome: true, trialEnding: true, summary: true }, toasts: { inserted: true, saved: true, warnings: true, retry: true, sent: true } },
      translate: false,
      rules: { chat: { ...DEFAULT_RULE }, email: { ...DEFAULT_RULE }, code: { ...DEFAULT_RULE }, ai: { ...DEFAULT_RULE }, terminal: { ...DEFAULT_RULE }, page: { ...DEFAULT_RULE } },
    },
    snippets: SEED_SNIPPETS.map((x, i) => ({ ...x, id: `snip-${i + 1}` })),
    reports: [],
    dictionary: SEED_TERMS.map((t, i) => ({ ...t, id: `term-${i + 1}` })),
    overlay: null,
    history,
    dictate: { fields: emptyFields(), cursor: { chat: true, email: false, code: false, ai: false, terminal: false, page: false }, lastCursor: "chat" },
    // demo@ is Free with the trial unused; pro@ is on Pro, billed annually, first paid 20 days ago
    billing: a.plan === "pro" ? seedPro(new Date()) : { ...FREE },
    onboardingDone: false,
    // demo@ starts at exactly 1,200 of 2,000 words this week
    usage: seedUsage(history, seededNow, a.plan === "free" ? 1200 : 0),
    team: a.role === "owner" ? seedTeam(seededNow) : null,
    audioClearedAt: null,
    learnDismissed: [],
    diagnosticsSent: [],
    mail: { emails: [], keys: [], planSig: "" }, // planSig is set below, from the seeded plan
    fairUseNotice: false,
    devices: seedDevices(seededNow, a.plan === "pro" ? "Berlin" : "Dhaka"),
    // connected for pro@, not yet for demo@
    integrations: seedIntegrations(seededNow, a.plan === "pro"),
    seededAt: new Date().toISOString(),
  };
  acc.mail.planSig = planSig(acc.billing);
  return acc;
}

const seedAll = () => Object.fromEntries(ACCOUNTS.map((a) => [a.email, seedAccount(a.email)]));

// localStorage can be missing or throw (private mode, blocked storage): every access is guarded
function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the session still works in memory */
  }
}

const storage: PersistStorage<Persisted> = {
  getItem: () => {
    const session = read<{ email: string | null }>(SESSION_KEY);
    const clock = read<{ days: number }>(CLOCK_KEY);
    const accounts: Record<string, AccountState> = {};
    for (const a of ACCOUNTS) {
      const saved = read<AccountState>(PREFIX + a.email);
      if (saved) accounts[a.email] = saved;
    }
    const support = read<Support>(SUPPORT_KEY) ?? NO_SUPPORT;
    const waitlist = read<WaitlistEntry[]>(WAITLIST_KEY) ?? [];
    return { state: { session: session?.email ?? null, accounts, clockOffsetDays: clock?.days ?? 0, support, waitlist }, version: 1 };
  },
  setItem: (_name, value: StorageValue<Persisted>) => {
    write(SESSION_KEY, { email: value.state.session });
    write(CLOCK_KEY, { days: value.state.clockOffsetDays });
    write(SUPPORT_KEY, value.state.support);
    write(WAITLIST_KEY, value.state.waitlist);
    for (const [email, state] of Object.entries(value.state.accounts)) write(PREFIX + email, state);
    // a wiped account (PRV-05, PRV-07) leaves nothing behind on this device
    for (const a of ACCOUNTS) {
      if (value.state.accounts[a.email]) continue;
      try {
        localStorage.removeItem(PREFIX + a.email);
      } catch {
        /* nothing to remove */
      }
    }
  },
  removeItem: () => {
    try {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(CLOCK_KEY);
      localStorage.removeItem(SUPPORT_KEY);
      localStorage.removeItem(WAITLIST_KEY);
      for (const a of ACCOUNTS) localStorage.removeItem(PREFIX + a.email);
    } catch {
      /* nothing to remove */
    }
  },
};

export const useAppStore = create<Store>()(
  persist(
    (set, get) => ({
      session: null,
      accounts: seedAll(),
      signIn: (email) => {
        const a = findAccount(email);
        if (!a) return false;
        set({ session: a.email, accounts: { ...get().accounts, [a.email]: get().accounts[a.email] ?? seedAccount(a.email) } });
        return true;
      },
      signOut: () => set({ session: null }),
      demoOffline: false,
      speechOutage: false,
      setSpeechOutage: (on) => set({ speechOutage: on }),
      flash: null,
      setFlash: (t) => set({ flash: t }),
      setDemoOffline: (on) => set({ demoOffline: on }),
      setDictate: (fn) => patchMe(set, get, (a) => ({ dictate: { ...a.dictate, ...fn(a.dictate) } })),
      insertText: (app, text) =>
        patchMe(set, get, (a) => {
          const f = a.dictate.fields[app];
          const sep = app === "email" || app === "page" ? "\n\n" : " ";
          return { dictate: { ...a.dictate, fields: { ...a.dictate.fields, [app]: f ? `${f}${sep}${text}` : text } } };
        }),
      deleteHistory: (ids) => {
        const email = get().session;
        const gone = email ? (get().accounts[email]?.history ?? []).filter((h) => ids.includes(h.id)) : [];
        patchMe(set, get, (a) => ({ history: a.history.filter((h) => !ids.includes(h.id)) }));
        return gone;
      },
      restoreHistory: (entries) =>
        patchMe(set, get, (a) => {
          const have = new Set(a.history.map((h) => h.id));
          return { history: [...a.history, ...entries.filter((e) => !have.has(e.id))].sort((x, y) => y.at.localeCompare(x.at)) };
        }),
      resetDemoData: () => set({ accounts: seedAll(), clockOffsetDays: 0, checkoutFor: null, support: NO_SUPPORT, waitlist: [] }),
      waitlist: [],
      joinWaitlist: (e) => {
        const email = e.email.trim().toLowerCase();
        if (get().waitlist.some((w) => w.email === email && w.platform === e.platform)) return false;
        set({ waitlist: [...get().waitlist, { email, platform: e.platform, at: new Date().toISOString() }] });
        return true;
      },
      support: NO_SUPPORT,
      setSupport: (fn) => set({ support: fn(get().support) }),
      patchAccountByEmail: (email, fn) => {
        const a = get().accounts[email] ?? seedAccount(email);
        set({ accounts: { ...get().accounts, [email]: { ...a, ...fn(a) } } });
      },
      clockOffsetDays: 0,
      setClockOffset: (days) => set({ clockOffsetDays: days }),
      updateBilling: (fn) => patchMe(set, get, (a) => ({ billing: fn(a.billing) })),
      checkoutFor: null,
      openCheckout: (plan) => set({ checkoutFor: plan }),
      setCleanupLevel: (level) => patchMe(set, get, (a) => ({ settings: { ...a.settings, cleanupLevel: level } })),
      setOverlay: (pos) => patchMe(set, get, () => ({ overlay: pos })),
      setPromptConsent: (c) => patchMe(set, get, (a) => ({ settings: { ...a.settings, promptConsent: c } })),
      updateSettings: (fn) => patchMe(set, get, (a) => ({ settings: { ...a.settings, ...fn(a.settings) } })),
      setDictionary: (fn) => patchMe(set, get, (a) => ({ dictionary: fn(a.dictionary) })),
      setSnippets: (fn) => patchMe(set, get, (a) => ({ snippets: fn(a.snippets) })),
      addReport: (r) =>
        patchMe(set, get, (a) => ({
          reports: [{ ...r, id: crypto.randomUUID(), at: new Date(Date.now() + get().clockOffsetDays * 864e5).toISOString() }, ...a.reports],
          history: a.history.map((h) => (h.id === r.entryId ? { ...h, reported: true } : h)),
        })),
      setOnboardingDone: (done) => patchMe(set, get, () => ({ onboardingDone: done })),
      patchAccount: (fn) => patchMe(set, get, fn),
      wipeAndSignOut: () => {
        const { session, accounts } = get();
        if (!session) return;
        const rest = { ...accounts };
        delete rest[session];
        set({ session: null, accounts: rest });
      },
      updateUsage: (fn) => patchMe(set, get, (a) => ({ usage: fn(a.usage) })),
      updateTeam: (fn) => patchMe(set, get, (a) => ({ team: fn(a.team) })),
      addHistory: (e) => {
        const id = crypto.randomUUID();
        // stamped with the demo clock, so an entry made after a clock jump is still "Today"
        const at = new Date(Date.now() + get().clockOffsetDays * 864e5).toISOString();
        patchMe(set, get, (a) => ({ history: [{ ...e, id, at }, ...a.history] }));
        return id;
      },
      updateHistory: (id, patch) =>
        patchMe(set, get, (a) => ({ history: a.history.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),
      addContactMessage: (m) => {
        const email = get().session;
        if (!email) return;
        const acc = get().accounts[email] ?? seedAccount(email);
        const msg: ContactMessage = { ...m, id: crypto.randomUUID(), at: new Date().toISOString() };
        set({ accounts: { ...get().accounts, [email]: { ...acc, contactMessages: [...acc.contactMessages, msg] } } });
      },
    }),
    {
      name: "wf:v1",
      version: 1,
      storage,
      // the server has no localStorage: hydrate on the client only, after the first render
      skipHydration: true,
      partialize: (s) => ({ session: s.session, accounts: s.accounts, clockOffsetDays: s.clockOffsetDays, support: s.support, waitlist: s.waitlist }),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<Persisted>;
        // older saves lack later fields: lay each saved account over a fresh seed
        const accounts = { ...current.accounts };
        for (const [email, saved] of Object.entries(p.accounts ?? {})) {
          const seed = current.accounts[email];
          accounts[email] = seed
            ? {
                ...seed,
                ...saved,
                settings: {
                  ...seed.settings,
                  ...saved.settings,
                  hotkeys: { ...seed.settings.hotkeys, ...saved.settings?.hotkeys },
                  mic: { ...seed.settings.mic, ...saved.settings?.mic },
                  behaviour: { ...seed.settings.behaviour, ...saved.settings?.behaviour },
                  rules: { ...seed.settings.rules, ...saved.settings?.rules },
                  a11y: { ...seed.settings.a11y, ...saved.settings?.a11y },
                  notify: { ...seed.settings.notify, ...saved.settings?.notify },
                },
                // a save from before the Terminal target (step 12) gets its empty field
                dictate: {
                  ...seed.dictate,
                  ...saved.dictate,
                  fields: { ...seed.dictate.fields, ...saved.dictate?.fields },
                  cursor: { ...seed.dictate.cursor, ...saved.dictate?.cursor },
                },
                billing: { ...seed.billing, ...saved.billing },
                mail: saved.mail ?? { emails: [], keys: [], planSig: planSig({ ...seed.billing, ...saved.billing }) },
                // a team saved before step 10 has no subscription or shared snippets: start it from the seed
                team: saved.team === undefined ? seed.team : saved.team && !saved.team.sub ? seed.team : saved.team,
              }
            : saved;
        }
        return { ...current, session: p.session ?? null, accounts, clockOffsetDays: p.clockOffsetDays ?? 0, support: p.support ?? NO_SUPPORT, waitlist: p.waitlist ?? [] };
      },
    }
  )
);

type Set = (partial: Partial<Store>) => void;
type Get = () => Store;
/** Apply a change to the signed-in account. */
function patchMe(set: Set, get: Get, fn: (a: AccountState) => Partial<AccountState>) {
  const email = get().session;
  if (!email) return;
  const acc = get().accounts[email] ?? seedAccount(email);
  set({ accounts: { ...get().accounts, [email]: { ...acc, ...fn(acc) } } });
}

/** The signed-in account, or null. */
export function useAccount() {
  return useAppStore((s) => (s.session ? (s.accounts[s.session] ?? null) : null));
}

/** ADM-03: the signed-in account's settings with team policies applied (the policy wins). */
export function useEffective() {
  const account = useAccount();
  return account ? effectiveSettings(account) : null;
}
