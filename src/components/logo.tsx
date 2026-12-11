import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-serif text-2xl tracking-tight text-ink">
      <svg viewBox="0 0 20 20" className="size-5 text-amber" aria-hidden>
        {[4, 8, 12, 16].map((x, i) => (
          <line key={x} x1={x} x2={x} y1={10 - [3, 6, 4, 2][i]} y2={10 + [3, 6, 4, 2][i]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        ))}
      </svg>
      WhisperFlow
    </Link>
  );
}
