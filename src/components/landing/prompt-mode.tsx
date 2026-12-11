"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

type Src = "goal" | "ctx" | "con" | "step";

// The spoken ramble. `src` marks which prompt row each phrase feeds.
const RAMBLE: { t: string; src?: Src; filler?: boolean }[] = [
  { t: "okay so, um, ", filler: true },
  { t: "in the auth service file", src: "ctx" },
  { t: " the " },
  { t: "token refresh is broken", src: "goal" },
  { t: ", it " },
  { t: "logs people out after like five minutes", src: "goal" },
  { t: ", uh, ", filler: true },
  { t: "don't touch the session table", src: "con" },
  { t: ", and " },
  { t: "add a test for it", src: "step" },
  { t: ", yeah.", filler: true },
];

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded-md bg-[#e3ecf6] px-1.5 py-0.5 font-mono text-[0.85em] text-ink">{children}</code>;
}

function FileChip({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-amber/30 bg-amber-soft/40 px-2.5 py-0.5 font-mono text-xs text-ink">
      @{name}
    </span>
  );
}

const ROWS: { src: Src; label: string; body: React.ReactNode }[] = [
  { src: "goal", label: "Goal", body: <>Fix the token refresh that logs people out after five minutes.</> },
  {
    src: "ctx",
    label: "Context",
    body: (
      <span className="flex flex-wrap items-center gap-2">
        <FileChip name="auth.service.ts" />
        <span className="font-mono text-xs text-muted-foreground">open file, lines 40 to 44 selected</span>
      </span>
    ),
  },
  { src: "con", label: "Constraints", body: <>Don&apos;t change the <Code>session</Code> table.</> },
  {
    src: "step",
    label: "Steps",
    body: (
      <ol className="list-decimal space-y-1 pl-5">
        <li>
          Fix the token refresh in <FileChip name="auth.service.ts" />
        </li>
        <li>Add a test for it.</li>
      </ol>
    ),
  },
];

export function PromptMode() {
  const reduce = useReducedMotion();
  // at rest the prompt is built; Replay builds it again
  const [shown, setShown] = useState(ROWS.length);
  const [active, setActive] = useState<Src | null>(null);
  const [run, setRun] = useState(0);

  // Build the card one row at a time, lighting up the words each row came from.
  useEffect(() => {
    if (run === 0) return;
    if (reduce) {
      setShown(ROWS.length);
      setActive(null);
      return;
    }
    setShown(0);
    const timers = ROWS.map((row, i) =>
      setTimeout(() => {
        setShown(i + 1);
        setActive(row.src);
      }, 600 + i * 900)
    );
    timers.push(setTimeout(() => setActive(null), 600 + ROWS.length * 900));
    return () => timers.forEach(clearTimeout);
  }, [run, reduce]);

  return (
    <section id="prompt-mode" aria-labelledby="prompt-title" className="screen g2m bg-surface">
      <div className="wrap">
       <div className="split gap-8 max-sm:contents max-md:grid">
        <div>
          <p className="wf-eyebrow mb-4 text-muted-foreground">Prompt Mode</p>
          <h2 id="prompt-title" className="wf-h2 text-ink">
            Ramble at your agent. It gets a clear prompt.
          </h2>
          <p className="mt-5 leading-relaxed text-muted-foreground sm:text-lg">
            Hold the Prompt Mode hotkey in Cursor or any AI tool and talk the way you think. WhisperFlow sorts it into goal,
            context, constraints and steps. It adds nothing you did not say.
          </p>
          <p className="wf-eyebrow mt-10 mb-3 text-[11px] text-muted-foreground">What you said</p>
          <p className="border-t-2 border-amber pt-5 font-mono text-[14px] leading-7 text-ink sm:text-[17px] sm:leading-9">
            {RAMBLE.map((r, i) => (
              <span
                key={i}
                className={cn(
                  "rounded-sm transition-colors duration-300",
                  r.filler && "text-muted-foreground italic",
                  r.src && active === r.src && "bg-amber-soft"
                )}
              >
                {r.t}
              </span>
            ))}
          </p>
        </div>

        <div className="g2m-b">
          <Card data-ui className="gap-0 py-0">
            <div className="flex items-center justify-between bg-[#e9f0f8] px-6 py-1">
              <span className="wf-eyebrow text-[11px] text-muted-foreground">Prompt preview</span>
              <button
                type="button"
                onClick={() => setRun((r) => r + 1)}
                className="m-link min-h-11 px-1 text-sm text-ink"
              >
                Replay
              </button>
            </div>
            <dl className="min-h-[300px]">
              <AnimatePresence initial={false}>
                {ROWS.slice(0, shown).map((row) => (
                  <motion.div
                    key={row.src}
                    tabIndex={0}
                    onMouseEnter={() => setActive(row.src)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(row.src)}
                    onBlur={() => setActive(null)}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      "grid gap-1 px-6 py-4 sm:grid-cols-[7.5rem_1fr] sm:gap-4 sm:py-5",
                      "transition-colors duration-150",
                      active === row.src && "bg-amber-soft/25"
                    )}
                  >
                    <dt className="wf-eyebrow text-amber sm:pt-1">{row.label}</dt>
                    <dd className="text-[15px] leading-relaxed text-ink">{row.body}</dd>
                  </motion.div>
                ))}
              </AnimatePresence>
            </dl>
          </Card>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            &ldquo;Auth service file&rdquo; becomes <FileChip name="auth.service.ts" />, matched to a real file in your
            project. The first time, Prompt Mode asks before it reads your editor and shows exactly what it sends.
          </p>
        </div>
       </div>
      </div>
    </section>
  );
}
