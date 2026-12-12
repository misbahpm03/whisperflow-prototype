"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The mock target apps (generic names, no real brands) plus WhisperFlow's own dictation box (CAP-12).
// Each has one text field. Clicking the field puts a simulated cursor in it; clicking the app's background
// takes it away, as in a real app where nothing has focus.

import { TARGETS, type AppId } from "@/lib/mock/targets";

export { TARGETS, targetLabel, type AppId } from "@/lib/mock/targets";

// the open file of the mock workspace (src/lib/mock/workspace.ts), lines 38 to 46
const CODE = [
  "import { issueToken, AuthError } from \"./token.util\";",
  "",
  "export async function refreshToken(session: Session) {",
  "  const token = await issueToken(session.userId);",
  "  if (!token) throw new AuthError(\"refresh_failed\");",
  "  return { ...session, token };",
  "}",
  "",
  "export function revoke(session: Session) {",
];

type Props = {
  app: AppId;
  onApp: (id: AppId) => void;
  fields: Record<AppId, string>;
  cursor: Record<AppId, boolean>;
  onCursor: (id: AppId, on: boolean) => void;
  onCopyPage: () => void;
  onClearPage: () => void;
};

function Caret() {
  return <span aria-hidden className="wf-cursor ml-px inline-block h-[1.1em] w-[2px] translate-y-[0.2em] bg-amber" />;
}

/** The one text field of a mock app. It takes the simulated cursor on click or keyboard focus. */
function Field({
  id,
  value,
  active,
  onFocusField,
  className,
}: {
  id: AppId;
  value: string;
  active: boolean;
  onFocusField: () => void;
  className?: string;
}) {
  const t = TARGETS.find((x) => x.id === id)!;
  return (
    <div
      role="textbox"
      aria-readonly="true"
      aria-multiline="true"
      aria-label={`${t.label} ${t.field}${active ? ", cursor here" : ""}`}
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onFocusField();
      }}
      onFocus={onFocusField}
      className={cn(
        "min-h-14 cursor-text rounded-lg border bg-[#fbfdff] px-3 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-ink",
        active ? "border-amber ring-2 ring-amber/25" : "border-[#14233b33]",
        className
      )}
    >
      {value ? value : !active && <span className="text-muted-foreground">{t.placeholder}</span>}
      {active && <Caret />}
    </div>
  );
}

export function TargetPanel({ app, onApp, fields, cursor, onCursor, onCopyPage, onClearPage }: Props) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = TARGETS.find((t) => t.id === app)!;
  const active = cursor[app];
  const field = (id: AppId, className?: string) => (
    <Field id={id} value={fields[id]} active={cursor[id]} onFocusField={() => onCursor(id, true)} className={className} />
  );

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (i + d + TARGETS.length) % TARGETS.length;
    tabRefs.current[next]?.focus();
    onApp(TARGETS[next].id);
  };

  return (
    <section aria-labelledby="target-title" className="min-w-0">
      <h2 id="target-title" className="wf-eyebrow mb-3 text-muted-foreground">
        Where the text goes
      </h2>
      <div role="tablist" aria-label="Target app" className="flex flex-wrap gap-1 rounded-2xl bg-[#dde8f3] p-1">
        {TARGETS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`target-tab-${t.id}`}
            aria-selected={app === t.id}
            aria-controls="target-panel"
            tabIndex={app === t.id ? 0 : -1}
            onClick={() => onApp(t.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={cn(
              "min-h-11 rounded-xl px-4 text-sm font-medium transition-colors duration-150",
              app === t.id ? "bg-ink text-sky" : "text-muted-foreground hover:text-ink"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="target-panel"
        aria-labelledby={`target-tab-${app}`}
        className="mt-3 overflow-hidden rounded-2xl bg-surface shadow-[0_24px_48px_-28px_#14233b40] ring-1 ring-line"
      >
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 bg-[#e3ecf6] px-4 py-1.5">
          <span className="font-mono text-[11px] text-muted-foreground">{current.label}</span>
          {active ? (
            <span className="flex items-center gap-3">
              <span className="text-xs font-medium text-ink">Cursor in the {current.field}</span>
              <button type="button" onClick={() => onCursor(app, false)} className="m-link min-h-11 text-xs text-ink">
                Click away
              </button>
            </span>
          ) : (
            <span className="rounded-full bg-[#f6e3c6] px-2.5 py-1 text-xs font-medium text-ink">No text field in focus</span>
          )}
        </div>

        {/* the app's background: a click here takes the cursor out of the field */}
        <div onClick={() => onCursor(app, false)} className="min-h-[300px] p-4 text-sm text-ink sm:p-5">
          {app === "chat" && (
            <div className="flex h-full flex-col gap-4">
              <p className="font-semibold"># team</p>
              {[
                ["MR", "Mehnaz R.", "Is the staging build fixed yet?"],
                ["RS", "Rafi S.", "Looking at it now."],
              ].map(([i, n, m]) => (
                <div key={n} className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#dde8f3] text-xs font-semibold">{i}</span>
                  <p>
                    <span className="font-semibold">{n}</span>
                    <br />
                    {m}
                  </p>
                </div>
              ))}
              {field("chat", "mt-auto")}
            </div>
          )}
          {app === "email" && (
            <div className="space-y-3">
              <p className="flex gap-3 border-b border-line pb-2">
                <span className="w-16 text-muted-foreground">To</span>Priya
              </p>
              <p className="flex gap-3 border-b border-line pb-2">
                <span className="w-16 text-muted-foreground">Subject</span>Onboarding notes
              </p>
              {field("email", "min-h-40")}
            </div>
          )}
          {app === "code" && (
            <div className="space-y-3">
              <p className="font-mono text-[11px] text-muted-foreground">src / auth / auth.service.ts</p>
              <pre className="overflow-x-auto rounded-lg bg-[#e9f0f8] py-2 font-mono text-[12px] leading-6">
                {CODE.map((line, i) => {
                  const n = 38 + i;
                  const sel = n >= 40 && n <= 44;
                  return (
                    <div key={n} className={cn("flex gap-3 px-3", sel && "bg-amber-soft/45")}>
                      <span className="w-5 shrink-0 text-right text-muted-foreground select-none">{n}</span>
                      <span>{line || " "}</span>
                    </div>
                  );
                })}
              </pre>
              <p className="font-mono text-[11px] text-muted-foreground">Lines 40 to 44 selected · Agent chat</p>
              {field("code")}
            </div>
          )}
          {app === "ai" && (
            <div className="flex h-full flex-col gap-4">
              <p className="max-w-[85%] rounded-xl bg-[#e3ecf6] px-3 py-2">How can I help with your code today?</p>
              {field("ai", "mt-auto")}
            </div>
          )}
          {app === "page" && (
            <div className="space-y-3">
              <p className="text-muted-foreground">WhisperFlow&apos;s own box, for when the desktop helper is not installed.</p>
              {field("page", "min-h-40")}
              <div className="flex gap-3" onClick={(e) => e.stopPropagation()}>
                <Button type="button" variant="quiet" className="h-11 px-5" onClick={onCopyPage}>
                  Copy
                </Button>
                <Button type="button" variant="quiet" className="h-11 px-5" onClick={onClearPage}>
                  Clear
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
