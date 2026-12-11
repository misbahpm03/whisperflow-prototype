"use client";

import { useEffect } from "react";

/**
 * Loads the design-taste kit's motion layer and moment loader (public/assets) once React has hydrated,
 * so neither script edits markup React is still matching.
 */
export function KitScripts() {
  useEffect(() => {
    for (const src of ["/assets/motion/motion.js", "/assets/moments/moments.js"]) {
      if (document.querySelector(`script[src="${src}"]`)) continue;
      const s = document.createElement("script");
      s.type = "module";
      s.src = src;
      document.body.append(s);
    }
  }, []);

  // in-page anchors glide to their section (scroll-behavior stays auto, so keyboard focus never waits on a scroll)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href^="#"]');
      const id = a?.getAttribute("href")?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      history.pushState(null, "", `#${id}`);
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
