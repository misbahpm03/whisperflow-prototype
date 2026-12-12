export const ComingSoon = () => (
  <span className="inline-flex items-center rounded-full bg-[#f6e3c6] px-2.5 py-0.5 text-xs font-semibold text-ink ring-1 ring-amber/40">Coming soon</span>
);

/** A disabled download button that says why in text. */
export function DisabledDownload({ label, why }: { label: string; why: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled
        aria-describedby="download-why"
        className="inline-flex min-h-12 cursor-not-allowed items-center gap-2 rounded-full bg-[#c9d6e6] px-6 font-semibold text-ink"
      >
        {label}
        <span className="rounded-full bg-[#fbfdff] px-2 py-0.5 text-xs">Coming soon</span>
      </button>
      <p id="download-why" className="text-sm text-muted-foreground">
        {why}
      </p>
    </div>
  );
}
