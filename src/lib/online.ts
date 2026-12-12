"use client";

import { useSyncExternalStore } from "react";
import { useAppStore } from "@/lib/store";

// PLT-04: online means the browser says so (navigator.onLine and its events) and the Judge tools switch is off.

const subscribe = (cb: () => void) => {
  addEventListener("online", cb);
  addEventListener("offline", cb);
  return () => {
    removeEventListener("online", cb);
    removeEventListener("offline", cb);
  };
};

export function useOnline() {
  const browser = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  const demoOffline = useAppStore((s) => s.demoOffline);
  return browser && !demoOffline;
}

/** The same answer outside React (timers, handlers). */
export const isOnlineNow = () => navigator.onLine && !useAppStore.getState().demoOffline;

/** SUP-04: the speech provider is down (Judge tools or /status) */
export const useSpeechOutage = () => useAppStore((s) => s.speechOutage);
export const speechOutageNow = () => useAppStore.getState().speechOutage;
