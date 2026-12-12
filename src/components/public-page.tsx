import Link from "next/link";
import { Logo } from "@/components/logo";

// A public page outside the app: logo, the content, and links back. No sign-in needed.
export function PublicPage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-sky">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-4 sm:px-8">
        <Logo />
        <nav aria-label="Pages" className="flex flex-wrap gap-x-4 text-sm">
          <Link href="/guide" className="m-link min-h-11 inline-flex items-center text-ink">
            Guide
          </Link>
          <Link href="/download" className="m-link min-h-11 inline-flex items-center text-ink">
            Get the apps
          </Link>
          <Link href="/changelog" className="m-link min-h-11 inline-flex items-center text-ink">
            Changelog
          </Link>
          <Link href="/status" className="m-link min-h-11 inline-flex items-center text-ink">
            Status
          </Link>
          <Link href="/login" className="m-link min-h-11 inline-flex items-center text-ink">
            Sign in
          </Link>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-8">
        <h1 className="font-serif text-4xl text-ink">{title}</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">{intro}</p>
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
