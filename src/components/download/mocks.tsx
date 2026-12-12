// Static HTML and CSS mocks for the placeholder pages. Hidden from screen readers; each page describes them in text.

const Mark = ({ className = "" }: { className?: string }) => (
  <span className={`inline-flex items-end gap-[2px] ${className}`}>
    {[6, 10, 8, 12].map((h, i) => (
      <span key={i} className="w-[2px] rounded-full bg-current" style={{ height: h }} />
    ))}
  </span>
);

/** PLT-02: a menu bar with the WhisperFlow mark and its small menu open. */
export function MenuBarMock() {
  return (
    <div aria-hidden className="overflow-hidden rounded-2xl bg-[#dfe8f2] ring-1 ring-line">
      <div className="flex h-8 items-center justify-end gap-4 bg-[#f5f9fd]/90 px-4 text-xs text-ink">
        <span className="text-muted-foreground">Wi-Fi</span>
        <span className="text-muted-foreground">Battery</span>
        <span className="rounded-md bg-ink/10 px-1.5 py-0.5 text-amber">
          <Mark />
        </span>
        <span className="font-mono">Fri 9:41</span>
      </div>
      <div className="flex justify-end px-16 pb-10">
        <ul className="mt-1 w-56 rounded-xl bg-surface p-1.5 text-sm text-ink shadow-[0_16px_32px_-12px_#14233b66] ring-1 ring-line">
          {[
            ["Start dictation", "Alt+Space"],
            ["Paste last", "Alt+Shift+V"],
            ["Settings", ""],
            ["Quit WhisperFlow", ""],
          ].map(([label, key], i) => (
            <li key={label} className={`flex justify-between rounded-lg px-3 py-1.5 ${i === 0 ? "bg-amber text-[#fff8ef]" : ""} ${i === 3 ? "mt-1 border-t border-line pt-2" : ""}`}>
              <span>{label}</span>
              {key && <span className="font-mono text-xs opacity-80">{key}</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** PLT-09: a phone frame with a keyboard and a mic key. */
export function PhoneKeyboardMock() {
  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  return (
    <div aria-hidden className="mx-auto w-64 rounded-[2.2rem] bg-ink p-3 shadow-[0_24px_48px_-24px_#14233b99]">
      <div className="overflow-hidden rounded-[1.7rem] bg-[#f5f9fd]">
        <div className="h-44 space-y-2 p-4 text-sm text-ink">
          <p className="w-fit rounded-xl bg-[#e3ecf6] px-3 py-1.5">Running late?</p>
          <p className="ml-auto w-fit rounded-xl bg-amber-soft px-3 py-1.5">Ten minutes, start without me</p>
        </div>
        <div className="space-y-1.5 bg-[#dde8f3] p-2">
          {rows.map((r) => (
            <div key={r} className="flex justify-center gap-1">
              {r.split("").map((k) => (
                <span key={k} className="grid h-7 w-5 place-items-center rounded-md bg-[#fbfdff] font-mono text-[11px] text-ink">
                  {k}
                </span>
              ))}
            </div>
          ))}
          <div className="flex gap-1">
            <span className="h-8 flex-1 rounded-md bg-[#fbfdff]" />
            <span className="grid h-8 w-12 place-items-center rounded-md bg-amber text-[#fff8ef]">
              <Mark />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
