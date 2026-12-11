"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { AppWindow } from "@/components/app-window";
import { Cursor, useTyped } from "@/components/typewriter";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const LINE = "Can we ship the auth fix before 3 pm today?";

const APPS = [
  { id: "slack", label: "Slack", title: "Slack · #eng" },
  { id: "cursor", label: "Cursor", title: "Cursor · auth.service.ts" },
  { id: "mail", label: "Mail", title: "Mail · New message" },
] as const;
type AppId = (typeof APPS)[number]["id"];

type Stage = "wait" | "travel" | "typing";
type Point = { x: number; y: number };

type MockProps = { text: string; typing: boolean; fieldRef: React.Ref<HTMLElement> };

function Typed({ text, typing, placeholder }: { text: string; typing: boolean; placeholder: string }) {
  if (!text && !typing) return <span className="text-muted-foreground">{placeholder}</span>;
  return (
    <>
      {text}
      {typing && <Cursor />}
    </>
  );
}

function SlackMock({ text, typing, fieldRef }: MockProps) {
  return (
    <div className="flex h-[360px]">
      <aside className="hidden w-44 shrink-0 bg-[#1f3352] p-4 text-[13px] text-[#c9d6e6] sm:block">
        <p className="mb-4 font-semibold text-sky">Northwind</p>
        {["eng", "design", "support"].map((c) => (
          <p key={c} className={cn("rounded-md px-2 py-1", c === "eng" && "bg-amber text-[#fff8ef]")}>
            # {c}
          </p>
        ))}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="border-b border-line px-4 py-2.5 text-sm font-semibold text-ink"># eng</p>
        <div className="flex-1 space-y-4 overflow-hidden p-4 text-sm">
          {[
            ["DK", "Dana Kim", "2:41 PM", "The auth fix is in review. It needs one more approval."],
            ["RS", "Rafi S.", "2:44 PM", "Approved. Good to merge from my side."],
          ].map(([i, name, time, msg]) => (
            <div key={name} className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#dde8f3] text-xs font-semibold text-ink">
                {i}
              </span>
              <div>
                <p className="text-ink">
                  <span className="font-semibold">{name}</span>{" "}
                  <span className="text-xs text-muted-foreground">{time}</span>
                </p>
                <p className="text-ink/90">{msg}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="p-3">
          <p
            ref={fieldRef as React.Ref<HTMLParagraphElement>}
            className="min-h-14 rounded-lg border border-[#14233b33] bg-[#fbfdff] px-3 py-2.5 text-sm text-ink"
          >
            <Typed text={text} typing={typing} placeholder="Message #eng" />
          </p>
        </div>
      </div>
    </div>
  );
}

function CursorMock({ text, typing, fieldRef }: MockProps) {
  const code: [string, string][][] = [
    [["kw", "export async function "], ["fn", "refreshToken"], ["", "(session: Session) {"]],
    [["", "  "], ["kw", "const "], ["", "token = "], ["kw", "await "], ["fn", "issueToken"], ["", "(session.userId);"]],
    [["", "  "], ["kw", "if "], ["", "(!token) "], ["kw", "throw new "], ["fn", "AuthError"], ["", "("], ["str", '"refresh_failed"'], ["", ");"]],
    [["", "  "], ["kw", "return "], ["", "{ ...session, token };"]],
    [["", "}"]],
  ];
  const color = { kw: "text-amber", fn: "text-[#2b5c8a]", str: "text-success", "": "text-ink" } as Record<string, string>;
  return (
    <div className="flex h-[360px]">
      <div className="hidden min-w-0 flex-1 border-r border-line md:block">
        <p className="border-b border-line px-4 py-2 font-mono text-[11px] text-muted-foreground">src / auth / auth.service.ts</p>
        <pre className="overflow-hidden p-4 font-mono text-[12px] leading-6">
          {code.map((line, i) => (
            <div key={i} className="flex gap-4">
              <span className="w-4 text-right text-muted-foreground/60 select-none">{i + 40}</span>
              <span>
                {line.map(([k, t], j) => (
                  <span key={j} className={color[k]}>
                    {t}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </pre>
      </div>
      <div className="flex w-full flex-col md:w-[44%]">
        <p className="border-b border-line px-4 py-2 text-xs font-semibold text-ink">Chat</p>
        <div className="flex-1 p-4 text-xs text-muted-foreground">
          <p className="rounded-md bg-[#e3ecf6] px-3 py-2">Agent: tests pass on the refresh branch.</p>
        </div>
        <div className="p-3">
          <p
            ref={fieldRef as React.Ref<HTMLParagraphElement>}
            className="min-h-16 rounded-lg border border-[#14233b33] bg-[#fbfdff] px-3 py-2.5 text-sm text-ink"
          >
            <Typed text={text} typing={typing} placeholder="Ask the agent" />
          </p>
        </div>
      </div>
    </div>
  );
}

function MailMock({ text, typing, fieldRef }: MockProps) {
  return (
    <div className="h-[360px] text-sm text-ink">
      {[
        ["To", "Dana Kim"],
        ["Subject", "Auth fix"],
      ].map(([k, v]) => (
        <p key={k} className="flex gap-3 border-b border-line px-5 py-2.5">
          <span className="w-16 text-muted-foreground">{k}</span>
          {v}
        </p>
      ))}
      <div className="space-y-4 px-5 py-5 leading-relaxed">
        <p>Hi Dana,</p>
        <p ref={fieldRef as React.Ref<HTMLParagraphElement>} className="min-h-6">
          <Typed text={text} typing={typing} placeholder="" />
          {!text && !typing && <Cursor />}
        </p>
        <p>
          Thanks,
          <br />
          Sam
        </p>
      </div>
    </div>
  );
}

const MOCKS: Record<AppId, (p: MockProps) => React.ReactElement> = {
  slack: SlackMock,
  cursor: CursorMock,
  mail: MailMock,
};

export function LandsInApp() {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(wrapRef, { amount: 0.35, once: true });

  const [app, setApp] = useState<AppId>("slack");
  const [run, setRun] = useState(0);
  const [stage, setStage] = useState<Stage>("wait");
  const [ghost, setGhost] = useState<{ from: Point; to: Point } | null>(null);
  const count = useTyped(LINE, 20, stage === "typing");
  const done = stage === "typing" && count >= LINE.length;

  useEffect(() => {
    if (inView) setRun((r) => (r === 0 ? 1 : r));
  }, [inView]);

  // Each run: the pill flies into the active app's text field, then the text types in.
  useEffect(() => {
    if (run === 0) return;
    if (reduce) return setStage("typing");
    setStage("wait");
    let timer: ReturnType<typeof setTimeout>;
    const frame = requestAnimationFrame(() => {
      const wrap = wrapRef.current?.getBoundingClientRect();
      const pill = pillRef.current?.getBoundingClientRect();
      const field = fieldRef.current?.getBoundingClientRect();
      if (!wrap || !pill || !field) return setStage("typing");
      setGhost({
        from: { x: pill.left - wrap.left, y: pill.top - wrap.top },
        to: { x: field.left - wrap.left, y: field.top - wrap.top },
      });
      setStage("travel");
      timer = setTimeout(() => {
        setGhost(null);
        setStage("typing");
      }, 700);
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [run, reduce]);

  const select = useCallback((id: AppId) => {
    setApp(id);
    setRun((r) => r + 1);
  }, []);

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + APPS.length) % APPS.length;
    tabRefs.current[next]?.focus();
    select(APPS[next].id);
  };

  const Mock = MOCKS[app];
  const current = APPS.find((a) => a.id === app)!;

  return (
    <section id="in-your-apps" aria-labelledby="apps-title" className="scroll-mt-16 py-28">
      <div ref={wrapRef} className="relative mx-auto grid max-w-6xl gap-12 px-4 sm:px-8 lg:grid-cols-[0.75fr_1.5fr] lg:gap-14">
        <div className="lg:pt-10">
          <p className="mb-5 font-mono text-xs tracking-wide text-muted-foreground uppercase">Lands in your app</p>
          <h2 id="apps-title" className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-ink">
            It lands where your cursor is.
          </h2>
          <div className="mt-6 space-y-3 text-muted-foreground">
            <p>WhisperFlow puts the final text at your cursor, once. It never pastes raw text first and swaps it later.</p>
            <p>No text field in focus? The text goes to History, so you can still copy it.</p>
          </div>

          <div ref={pillRef} className="mt-10 rounded-2xl border border-line bg-surface p-5 shadow-[0_16px_32px_-24px_#14233b66]">
            <p className="mb-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Your clean line</p>
            <p className="text-lg text-ink">{LINE}</p>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Per-app tone is off by default, so every app gets the same words.</p>
        </div>

        <div>
          <div role="tablist" aria-label="Target app" className="mb-4 inline-flex gap-1 rounded-full bg-[#dde8f3] p-1">
            {APPS.map((a, i) => (
              <button
                key={a.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`tab-${a.id}`}
                aria-selected={app === a.id}
                aria-controls="app-panel"
                tabIndex={app === a.id ? 0 : -1}
                onClick={() => select(a.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  "rounded-full px-5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber",
                  app === a.id ? "bg-surface text-ink shadow-sm" : "text-muted-foreground hover:text-ink"
                )}
              >
                {a.label}
              </button>
            ))}
          </div>

          <div role="tabpanel" id="app-panel" aria-labelledby={`tab-${app}`}>
            <AppWindow
              title={current.title}
              toolbar={
                <span className={cn("font-mono text-[11px] whitespace-nowrap transition-opacity", done ? "text-success opacity-100" : "opacity-0")}>
                  Inserted at the cursor
                </span>
              }
            >
              <Mock text={LINE.slice(0, stage === "typing" ? count : 0)} typing={stage === "typing" && !done} fieldRef={fieldRef} />
            </AppWindow>
          </div>
        </div>

        {ghost && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-10 rounded-full bg-amber max-w-[80vw] truncate px-4 py-2 text-sm whitespace-nowrap text-[#fff8ef] shadow-lg"
            initial={{ x: ghost.from.x, y: ghost.from.y, opacity: 0, scale: 0.9 }}
            animate={{ x: ghost.to.x, y: ghost.to.y, opacity: [0, 1, 1, 0], scale: [0.9, 1, 1, 0.7] }}
            transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
          >
            {LINE}
          </motion.div>
        )}
      </div>
    </section>
  );
}
