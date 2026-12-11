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
  return null;
}
