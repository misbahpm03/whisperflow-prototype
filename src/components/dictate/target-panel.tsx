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
  /** INS-02: the Chat mock can refuse paste, so text is typed instead */
  blocksPaste: boolean;
  onBlocksPaste: (on: boolean) => void;
  /** INS-05: the simulated cursor is in Email's password field */
  passwordActive: boolean;
  onPassword: (on: boolean) => void;
  /** INS-06: messages sent with Shift, per app */
  sent: Partial<Record<AppId, string[]>>;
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
  dark,
}: {
  id: AppId;
  value: string;
  active: boolean;
  onFocusField: () => void;
  className?: string;
  dark?: boolean;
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
        "min-h-14 cursor-text rounded-lg border px-3 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
        dark ? "bg-[#1b2c47] font-mono text-sky" : "bg-[#fbfdff] text-ink",
        active ? "border-amber ring-2 ring-amber/25" : dark ? "border-sky/20" : "border-[#14233b33]",
        className
      )}
    >
      {dark && <span aria-hidden className="mr-2 text-amber-soft">&gt;</span>}
      {value ? value : !active && <span className={dark ? "text-sky/60" : "text-muted-foreground"}>{t.placeholder}</span>}
      {active && <Caret />}
    </div>
  );
}

const SENT_REPLY = "Agent: on it. Running the tests now.";

export function TargetPanel({ app, onApp, fields, cursor, onCursor, onCopyPage, onClearPage, blocksPaste, onBlocksPaste, passwordActive, onPassword, sent }: Props) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = TARGETS.find((t) => t.id === app)!;
  const active = cursor[app];
  const field = (id: AppId, className?: string, dark?: boolean) => (
    <Field id={id} value={fields[id] ?? ""} active={cursor[id]} onFocusField={() => onCursor(id, true)} className={className} dark={dark} />
  );
  const mine = (id: AppId) => sent[id] ?? [];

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
          {app === "email" && passwordActive ? (
            <span className="rounded-full bg-[#f6e3c6] px-2.5 py-1 text-xs font-medium text-ink">Cursor in the password field</span>
          ) : active ? (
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
              {mine("chat").map((m, i) => (
                <div key={i} className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-amber-soft text-xs font-semibold">You</span>
                  <p className="whitespace-pre-wrap">
                    <span className="font-semibold">You</span> <span className="text-xs text-muted-foreground">Sent</span>
                    <br />
                    {m}
                  </p>
                </div>
              ))}
              {field("chat", "mt-auto")}
              <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2 text-xs text-muted-foreground" onClick={(e) => e.stopPropagation()}>
                <input type="checkbox" checked={blocksPaste} onChange={(e) => onBlocksPaste(e.target.checked)} className="size-4 accent-[var(--wf-amber)]" />
                Blocks paste (demo): WhisperFlow types the text instead
              </label>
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
              {/* INS-05: WhisperFlow never types into a password field */}
              <div onClick={(e) => e.stopPropagation()} className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
                <label htmlFor="mock-email-password" className="text-xs text-muted-foreground">
                  Account password
                </label>
                <input
                  id="mock-email-password"
                  type="password"
                  autoComplete="off"
                  defaultValue="hunter22"
                  onFocus={() => onPassword(true)}
                  onClick={() => onPassword(true)}
                  className={cn(
                    "h-11 w-48 rounded-lg border bg-[#fbfdff] px-3 text-sm text-ink",
                    passwordActive ? "border-amber ring-2 ring-amber/25" : "border-[#14233b33]"
                  )}
                />
              </div>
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
              {mine("ai").map((m, i) => (
                <p key={i} className="ml-auto max-w-[85%] rounded-xl bg-amber-soft/60 px-3 py-2 whitespace-pre-wrap">
                  {m}
                  <span className="mt-1 block text-right text-xs text-muted-foreground">Sent</span>
                </p>
              ))}
              {field("ai", "mt-auto")}
            </div>
          )}
          {app === "terminal" && (
            <div className="space-y-2 rounded-xl bg-ink p-3 font-mono text-[13px] leading-6 text-sky">
              <p className="text-sky/70">~/tinroof/app · coding agent ready</p>
              {mine("terminal").map((m, i) => (
                <div key={i}>
                  <p className="whitespace-pre-wrap">
                    <span aria-hidden className="mr-2 text-amber-soft">&gt;</span>
                    {m}
                  </p>
                  <p className="text-[#9fd3b4]">{SENT_REPLY}</p>
                </div>
              ))}
              {field("terminal", undefined, true)}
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
