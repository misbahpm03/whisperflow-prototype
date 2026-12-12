import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/app/contact-form";
import { DiagnosticsCard } from "@/components/app/diagnostics";
import { Card } from "@/components/ui/card";
import { HELP_GUIDES } from "@/lib/mock/help";

export const metadata: Metadata = { title: "Help · WhisperFlow", description: "Fix-it guides, contact, diagnostics, status and the changelog." };

export default function HelpPage() {
  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-4xl text-ink">Help</h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">
        Short guides for the problems people hit most. Every error message links to the right one.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="guides-title">
          <h2 id="guides-title" className="wf-eyebrow text-muted-foreground">
            Fix-it guides
          </h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl bg-surface ring-1 ring-line">
            {HELP_GUIDES.map((g) => (
              <li key={g.slug}>
                <Link href={`/help/${g.slug}`} className="block rounded-2xl px-5 py-4 hover:bg-[#e9f0f8]">
                  <span className="font-medium text-ink">{g.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{g.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="contact-title">
          <h2 id="consent-title" className="wf-eyebrow text-muted-foreground">
            Prompt Mode and your editor
          </h2>
          <p className="mt-3 mb-8 rounded-2xl bg-surface px-5 py-4 text-sm leading-relaxed text-ink ring-1 ring-line">
            Prompt Mode asks once before it reads your editor. To change your answer, open{" "}
            <a href="/settings#privacy" className="m-link">
              Settings, Privacy
            </a>{" "}
            and choose Reset Prompt Mode consent. Prompt Mode asks again the next time.
          </p>

          <h2 id="contact-title" className="wf-eyebrow text-muted-foreground">
            Contact us
          </h2>
          <Card className="mt-3 px-5 py-5 sm:px-6">
            <ContactForm />
          </Card>

          {/* SUP-02 */}
          <div className="mt-8">
            <DiagnosticsCard />
          </div>

          {/* SUP-04 */}
          <p className="mt-8 text-sm text-ink">
            Is something down? See the{" "}
            <Link href="/status" className="m-link font-medium">
              status page
            </Link>
            . What&apos;s new? Read the{" "}
            <Link href="/changelog" className="m-link font-medium">
              changelog
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
