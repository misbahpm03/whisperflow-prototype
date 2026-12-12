"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { appReducesMotion } from "@/hooks/use-reduced-motion";

/** Framer Motion skips transform and layout animations when the OS asks for reduced motion, or when the app's
 * "Reduce motion" switch (ACC-02) is on. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [always, setAlways] = useState(false);
  useEffect(() => {
    const sync = () => setAlways(appReducesMotion());
    sync();
    addEventListener("wf-motion", sync);
    return () => removeEventListener("wf-motion", sync);
  }, []);
  return <MotionConfig reducedMotion={always ? "always" : "user"}>{children}</MotionConfig>;
}
