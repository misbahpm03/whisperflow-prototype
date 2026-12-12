import type { Metadata } from "next";
import Link from "next/link";
import { PublicPage } from "@/components/public-page";
import { FLOWS, LOGINS, NOT_BUILT, PASSWORD, SIMULATED } from "@/lib/mock/guide";

export const metadata: Metadata = {
  title: "Where to click · WhisperFlow",
  description: "A reviewer's guide to the WhisperFlow prototype: the demo logins, each flow and what to try in 30 seconds.",
};

export default function Page() {
  return (
    <PublicPage title="Where to click" intro="Each flow of the prototype, where it is and what to try in 30 seconds. Open Judge tools (bottom left in the app) to reach time-based and failure states.">
      <div className="space-y-10">
        <section aria-labelledby="logins-title">
          <h2 id="logins-title" className="font-serif text-2xl text-ink">
            Demo logins
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Both use the password <span className="font-mono text-ink">{PASSWORD}</span>. Judge tools, Reset demo data brings both back to the start.
          </p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {LOGINS.map((l) => (
              <li key={l.email} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
                <p className="font-mono text-sm text-ink">{l.email}</p>
                <p className="mt-1 font-medium text-ink">{l.account}</p>
                <p className="mt-1 text-sm text-muted-foreground">{l.shows}</p>
              </li>
            ))}
          </ul>
          <Link href="/login" className="m-link mt-3 inline-flex min-h-11 items-center text-sm font-medium text-ink">
            Go to sign-in
          </Link>
        </section>

        <section aria-labelledby="flows-title">
          <h2 id="flows-title" className="font-serif text-2xl text-ink">
            The flows
          </h2>
          <ul className="mt-3 space-y-3">
            {FLOWS.map((f) => (
              <li key={f.flow} className="rounded-2xl bg-surface p-5 ring-1 ring-line">
                <h3 className="font-medium text-ink">{f.flow}</h3>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 text-sm">
                  <span className="text-muted-foreground">Where:</span>
                  {f.where.map((w) => (
                    <Link key={w.label} href={w.href} className="m-link inline-flex min-h-11 items-center text-ink">
                      {w.label}
                    </Link>
                  ))}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  <span className="font-medium">Try:</span> {f.try}
                </p>
                {f.note && <p className="mt-2 rounded-lg bg-[#f6e3c6] px-3 py-1.5 text-sm text-ink">{f.note}</p>}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="sim-title">
          <h2 id="sim-title" className="font-serif text-2xl text-ink">
            What is simulated
          </h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink">
            {SIMULATED.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>

        <details className="rounded-2xl bg-surface p-5 ring-1 ring-line">
          <summary className="min-h-11 cursor-pointer font-medium text-ink">Not built: {NOT_BUILT.length} features that need a server, native code or infrastructure</summary>
          <ul className="mt-3 divide-y divide-line text-sm">
            {NOT_BUILT.map(([id, name, why]) => (
              <li key={id} className="py-2">
                <span className="font-mono text-ink">{id}</span> <span className="font-medium text-ink">{name}.</span> <span className="text-muted-foreground">{why}</span>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </PublicPage>
  );
}
