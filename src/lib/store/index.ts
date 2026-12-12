"use client";

import { create } from "zustand";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import type { Level } from "@/lib/dictation";
import { ACCOUNTS, findAccount, type Plan, type Role } from "@/lib/mock/accounts";
import { seedHistory } from "@/lib/mock/history";
import { emptyFields, type AppId } from "@/lib/mock/targets";

// One store, saved per account under "wf:v1:<email>" plus "wf:v1:session". Later steps add fields to AccountState.

export type ContactMessage = { id: string; at: string; message: string; plan: Plan; browser: string; appVersion: string };

export type Hotkeys = { record: string; pasteLast: string; prompt: string };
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
};

export type HistoryStatus = "inserted" | "not inserted" | "needs retry" | "retrying" | "offline" | "retried";

/** The Dictate panel's fields and simulated cursor, kept so History can insert into them (HIS-03). */
export type DictateState = { fields: Record<AppId, string>; cursor: Record<AppId, boolean>; lastCursor: AppId | null };

export type AccountState = {
  email: string;
  plan: Plan;
  role: Role;
  contactMessages: ContactMessage[];
  /** step 2: the clean-up level (onboarding sets it in step 7) and the hotkeys (Settings rebinds them in step 6) */
  settings: { cleanupLevel: Level; hotkeys: Hotkeys; promptConsent: PromptConsent };
  /** CAP-03: where the overlay pill was dragged, in px from the top left; null is the default spot */
  overlay: { x: number; y: number } | null;
  history: HistoryEntry[];
  dictate: DictateState;
  seededAt: string;
};

export const DEFAULT_HOTKEYS: Hotkeys = { record: "Alt+Space", pasteLast: "Alt+Shift+V", prompt: "Alt+P" };

type Persisted = { session: string | null; accounts: Record<string, AccountState> };

type Store = Persisted & {
  /** the Judge tools "Go offline" switch (not saved: a reload is back online) */
  demoOffline: boolean;
  setDemoOffline: (on: boolean) => void;
  setDictate: (fn: (d: DictateState) => Partial<DictateState>) => void;
  /** put text at the end of a Dictate field, as a dictation lands at the cursor (INS-01) */
  insertText: (app: AppId, text: string) => void;
  deleteHistory: (ids: string[]) => HistoryEntry[];
  restoreHistory: (entries: HistoryEntry[]) => void;
  signIn: (email: string) => boolean;
  signOut: () => void;
  resetDemoData: () => void;
  addContactMessage: (m: Omit<ContactMessage, "id" | "at">) => void;
  setCleanupLevel: (level: Level) => void;
  setPromptConsent: (c: PromptConsent) => void;
  setOverlay: (pos: { x: number; y: number } | null) => void;
  addHistory: (e: Omit<HistoryEntry, "id" | "at">) => string;
  updateHistory: (id: string, patch: Partial<HistoryEntry>) => void;
};

const PREFIX = "wf:v1:";
const SESSION_KEY = `${PREFIX}session`;

/** The starting state of one demo account. "Reset demo data" puts both back here. */
export function seedAccount(email: string): AccountState {
  const a = findAccount(email);
  if (!a) throw new Error(`not a demo account: ${email}`);
  return {
    email: a.email,
    plan: a.plan,
    role: a.role,
    contactMessages: [],
    settings: { cleanupLevel: "standard", hotkeys: { ...DEFAULT_HOTKEYS }, promptConsent: "unset" },
    overlay: null,
    history: seedHistory(),
    dictate: { fields: emptyFields(), cursor: { chat: true, email: false, code: false, ai: false, page: false }, lastCursor: "chat" },
    seededAt: new Date().toISOString(),
  };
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
    const accounts: Record<string, AccountState> = {};
    for (const a of ACCOUNTS) {
      const saved = read<AccountState>(PREFIX + a.email);
      if (saved) accounts[a.email] = saved;
    }
    return { state: { session: session?.email ?? null, accounts }, version: 1 };
  },
  setItem: (_name, value: StorageValue<Persisted>) => {
    write(SESSION_KEY, { email: value.state.session });
    for (const [email, state] of Object.entries(value.state.accounts)) write(PREFIX + email, state);
  },
  removeItem: () => {
    try {
      localStorage.removeItem(SESSION_KEY);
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
      resetDemoData: () => set({ accounts: seedAll() }),
      setCleanupLevel: (level) => patchMe(set, get, (a) => ({ settings: { ...a.settings, cleanupLevel: level } })),
      setOverlay: (pos) => patchMe(set, get, () => ({ overlay: pos })),
      setPromptConsent: (c) => patchMe(set, get, (a) => ({ settings: { ...a.settings, promptConsent: c } })),
      addHistory: (e) => {
        const id = crypto.randomUUID();
        patchMe(set, get, (a) => ({ history: [{ ...e, id, at: new Date().toISOString() }, ...a.history] }));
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
      partialize: (s) => ({ session: s.session, accounts: s.accounts }),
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
                settings: { ...seed.settings, ...saved.settings, hotkeys: { ...seed.settings.hotkeys, ...saved.settings?.hotkeys } },
                dictate: { ...seed.dictate, ...saved.dictate },
              }
            : saved;
        }
        return { ...current, session: p.session ?? null, accounts };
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
