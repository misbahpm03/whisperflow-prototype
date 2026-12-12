import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/card";
import { findGuide, HELP_GUIDES } from "@/lib/mock/help";

// one static page per guide (static export)
export const dynamicParams = false;
export function generateStaticParams() {
  return HELP_GUIDES.map((g) => ({ slug: g.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  return { title: `${guide?.title ?? "Help"} · WhisperFlow`, description: guide?.summary ?? "A WhisperFlow help guide." };
}

export default async function GuidePage({ params }: Props) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();

  return (
    <article className="max-w-2xl">
      <Link href="/help" className="m-link inline-flex min-h-11 items-center text-sm text-ink">
        Back to Help
      </Link>
      <h1 className="mt-2 font-serif text-4xl text-ink">{guide.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{guide.summary}</p>

      <Card className="mt-8 px-6 py-6 sm:px-8">
        <h2 className="wf-eyebrow text-muted-foreground">Try these, in order</h2>
        <ol className="mt-2 list-decimal space-y-3 pl-5 leading-relaxed text-ink marker:font-mono marker:text-amber">
          {guide.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </Card>

      <p className="mt-6 text-sm text-muted-foreground">
        Still stuck?{" "}
        <Link href="/help#contact-title" className="m-link text-ink">
          Send us a message
        </Link>
        .
      </p>
      <p className="mt-2 font-mono text-xs text-muted-foreground">Related features: {guide.refs.join(", ")}</p>
    </article>
  );
}
