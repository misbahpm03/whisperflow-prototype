"use client";

import { useEffect, useState } from "react";
import { useReducedMotion as useFramerReducedMotion } from "framer-motion";

/** The app's own "Reduce motion" switch (ACC-02) sets this on <html>; the system setting still counts too. */
export const appReducesMotion = () => typeof document !== "undefined" && document.documentElement.dataset.reduceMotion === "true";

/** Like Framer's hook, but false until mounted, so the server HTML and the first client render match. */
export function useReducedMotion() {
  const reduce = useFramerReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [app, setApp] = useState(false);
  useEffect(() => {
    setMounted(true);
    const sync = () => setApp(appReducesMotion());
    sync();
    addEventListener("wf-motion", sync);
    return () => removeEventListener("wf-motion", sync);
  }, []);
  return mounted && (!!reduce || app);
}
