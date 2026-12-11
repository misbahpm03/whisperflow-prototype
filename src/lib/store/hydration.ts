"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";

/**
 * False on the server and on the first client render, true once the store has read localStorage.
 * App pages render their content only after this, so server and client HTML match.
 */
export function useHydrated() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const p = useAppStore.persist;
    if (p.hasHydrated()) return setDone(true);
    const unsub = p.onFinishHydration(() => setDone(true));
    void p.rehydrate();
    return unsub;
  }, []);
  return done;
}
