import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "@/components/download/coming-soon";
import { PublicPage } from "@/components/public-page";
import { PLATFORMS } from "@/lib/mock/platforms";

export const metadata: Metadata = { title: "Get the apps · WhisperFlow", description: "WhisperFlow apps for Mac, Windows, Chrome and iPhone. Coming soon." };

// Batch K: placeholder pages only. They say "Coming soon" and are not counted as working features.
export default function Page() {
  return (
    <PublicPage title="Get the apps" intro="WhisperFlow runs in your browser today. These apps add typing into any app.">
      <ul className="grid gap-4 sm:grid-cols-2">
        {PLATFORMS.map((p) => (
          <li key={p.id} className="flex flex-col rounded-2xl bg-surface p-5 ring-1 ring-line">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-ink">{p.product}</h2>
              <ComingSoon />
            </div>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-ink">{p.summary}</p>
            <Link href={`/download/${p.id}`} className="m-link mt-4 w-fit min-h-11 inline-flex items-center text-sm font-medium text-ink">
              About the {p.product}
            </Link>
          </li>
        ))}
      </ul>
    </PublicPage>
  );
}
