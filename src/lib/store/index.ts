"use client";

import { create } from "zustand";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import { ACCOUNTS, findAccount, type Plan, type Role } from "@/lib/mock/accounts";

// One store, saved per account under "wf:v1:<email>" plus "wf:v1:session". Later steps add fields to AccountState.

export type ContactMessage = { id: string; at: string; message: string; plan: Plan; browser: string; appVersion: string };

export type AccountState = {
  email: string;
  plan: Plan;
  role: Role;
  contactMessages: ContactMessage[];
  seededAt: string;
};

type Persisted = { session: string | null; accounts: Record<string, AccountState> };

type Store = Persisted & {
  signIn: (email: string) => boolean;
  signOut: () => void;
  resetDemoData: () => void;
  addContactMessage: (m: Omit<ContactMessage, "id" | "at">) => void;
};

const PREFIX = "wf:v1:";
const SESSION_KEY = `${PREFIX}session`;

/** The starting state of one demo account. "Reset demo data" puts both back here. */
export function seedAccount(email: string): AccountState {
  const a = findAccount(email);
  if (!a) throw new Error(`not a demo account: ${email}`);
  return { email: a.email, plan: a.plan, role: a.role, contactMessages: [], seededAt: new Date().toISOString() };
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
      resetDemoData: () => set({ accounts: seedAll() }),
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
        return { ...current, session: p.session ?? null, accounts: { ...current.accounts, ...(p.accounts ?? {}) } };
      },
    }
  )
);

/** The signed-in account, or null. */
export function useAccount() {
  return useAppStore((s) => (s.session ? (s.accounts[s.session] ?? null) : null));
}
