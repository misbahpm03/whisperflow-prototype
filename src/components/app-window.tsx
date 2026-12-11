import { cn } from "@/lib/utils";

/** A small mock desktop window. Used on the landing page and for the mock target apps in /dictate. */
export function AppWindow({
  title,
  toolbar,
  className,
  children,
}: {
  title: string;
  toolbar?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-ui
      className={cn(
        "overflow-hidden rounded-2xl bg-surface shadow-[0_30px_60px_-30px_#14233b59] ring-1 ring-line",
        className
      )}
    >
      <div className="flex h-10 items-center gap-3 border-b border-line bg-[#e3ecf6] px-4">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#14233b26]" />
          <span className="size-2.5 rounded-full bg-[#14233b26]" />
          <span className="size-2.5 rounded-full bg-[#14233b26]" />
        </span>
        <span className="truncate font-mono text-[11px] text-muted-foreground">{title}</span>
        {toolbar && <div className="ml-auto">{toolbar}</div>}
      </div>
      {children}
    </div>
  );
}
