import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { HeroHeadline } from "@/components/hero-headline";
import { HeroTranscript } from "@/components/hero-transcript";
import { Logo } from "@/components/logo";
import { WaveLine } from "@/components/wave-line";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#in-your-apps", label: "In your apps" },
  { href: "#pricing", label: "Pricing" },
];

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="transition-colors hover:text-ink">
              {n.label}
            </a>
          ))}
        </nav>
        <Link href="/login" className={cn(buttonVariants(), "h-10 px-5")}>
          Try this out
        </Link>
      </header>

      <main className="relative flex-1">
        <WaveLine className="absolute top-[38%] left-0 h-40 sm:h-56" />

        <section className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pt-10 pb-16 sm:px-8 md:grid-cols-[1.15fr_1fr] md:gap-10 md:pt-16">
          <HeroHeadline />
          <HeroTranscript className="md:translate-y-6" />
        </section>

        <section className="relative mx-auto flex max-w-3xl flex-col items-center px-4 pt-8 pb-24 text-center sm:px-8">
          <p className="font-serif text-3xl tracking-tight text-ink italic sm:text-4xl">
            Your voice. <span className="text-amber">Our writing.</span>
          </p>
          <div className="mt-8 flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <Link href="/login" className={buttonVariants({ size: "lg" })}>
              Try this out
            </Link>
            <a href="#see-it-inside" className={buttonVariants({ variant: "link", size: "lg" })}>
              See it inside Slack &amp; Cursor
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© 2026 WhisperFlow · Prototype by Md Misbahul Islam</span>
          <span className="font-mono">frontend-only · no audio leaves this page</span>
        </div>
      </footer>
    </div>
  );
}
