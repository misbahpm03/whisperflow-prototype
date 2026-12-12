import type { Metadata } from "next";
import { PublicPage } from "@/components/public-page";
import { CHANGELOG } from "@/lib/mock/changelog";

export const metadata: Metadata = { title: "Changelog · WhisperFlow", description: "What changed in WhisperFlow, newest first." };

const day = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function Page() {
  return (
    <PublicPage title="Changelog" intro="What changed in WhisperFlow, newest first.">
      <ol className="space-y-6">
        {CHANGELOG.map((c) => (
          <li key={c.version} className="rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6">
            <p className="text-sm text-muted-foreground">
              <time dateTime={c.date}>{day(c.date)}</time> · <span className="font-mono">v{c.version}</span>
            </p>
            <h2 className="mt-1 font-serif text-2xl text-ink">{c.title}</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-ink">
              {c.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </PublicPage>
  );
}
