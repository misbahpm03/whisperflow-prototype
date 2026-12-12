// SET-04 per-app rules: the rule wins where it says something; the onboarding defaults stay the fallback.
import type { Level } from "./dictation.ts";

/** tone (OUT-08) is off by default */
export type AppRule = { mode: "dictation" | "prompt"; level: "default" | Level; off: boolean; tone?: "off" | "casual" | "polished" };
const PROMPT_APPS = ["code", "ai", "terminal"];

export function effectiveRule(rules: Partial<Record<string, AppRule>>, app: string, defaultLevel: Level) {
  const r = rules[app];
  return {
    level: r && r.level !== "default" ? r.level : defaultLevel,
    levelFromRule: !!r && r.level !== "default",
    // Prompt as the default mode only where an AI agent reads the text
    prompt: !!r && r.mode === "prompt" && PROMPT_APPS.includes(app),
    off: !!r?.off,
    tone: r?.tone ?? "off",
  };
}

const LEVEL_NAME: Record<Level, string> = { off: "no clean-up", light: "Light clean-up", standard: "Standard clean-up" };

/** "Rule for Email: Light clean-up", or null when the app has no rule. */
export function ruleLine(rules: Partial<Record<string, AppRule>>, app: string, label: string, defaultLevel: Level) {
  const e = effectiveRule(rules, app, defaultLevel);
  const parts = [
    e.off && "dictation off",
    e.prompt && "Prompt Mode by default",
    e.levelFromRule && LEVEL_NAME[e.level],
    e.tone !== "off" && `${e.tone === "casual" ? "Casual" : "Polished"} tone`,
  ].filter(Boolean);
  return parts.length ? `Rule for ${label}: ${parts.join(", ")}` : null;
}
