"use client";

import { useEffect } from "react";
import { useAccount } from "@/lib/store";

// ACC-02: puts the account's "Reduce motion" choice on <html>, where the CSS, the hook and MotionConfig read it.
export function MotionPrefs() {
  const on = useAccount()?.settings.a11y?.reduceMotion ?? false;
  useEffect(() => {
    const root = document.documentElement;
    if (on) root.dataset.reduceMotion = "true";
    else delete root.dataset.reduceMotion;
    dispatchEvent(new Event("wf-motion"));
    return () => {
      delete root.dataset.reduceMotion;
      dispatchEvent(new Event("wf-motion"));
    };
  }, [on]);
  return null;
}
