"use client";

import { useAppStore } from "@/lib/store";

// The demo clock: the real time plus the days Judge tools moved it on. Every date check in the app uses now().

const DAY = 864e5;

export const now = () => new Date(Date.now() + useAppStore.getState().clockOffsetDays * DAY);

/** now(), and a re-render whenever the demo clock moves. */
export function useNow() {
  const offset = useAppStore((s) => s.clockOffsetDays);
  return new Date(Date.now() + offset * DAY);
}
