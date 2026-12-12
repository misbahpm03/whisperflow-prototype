import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ComingSoon, DisabledDownload } from "@/components/download/coming-soon";
import { MenuBarMock, PhoneKeyboardMock } from "@/components/download/mocks";
import { WaitlistForm } from "@/components/download/waitlist-form";
import { PublicPage } from "@/components/public-page";
import { findPlatform, PLATFORMS } from "@/lib/mock/platforms";

// PLT-02, PLT-07, PLT-08, PLT-09: placeholder pages. "Coming soon", a waitlist, nothing that pretends to work.

export function generateStaticParams() {
  return PLATFORMS.map((p) => ({ platform: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ platform: string }> }): Promise<Metadata> {
  const p = findPlatform((await params).platform);
  return { title: `${p?.product ?? "Apps"} · WhisperFlow`, description: `${p?.summary ?? ""} Coming soon.` };
}

export default async function Page({ params }: { params: Promise<{ platform: string }> }) {
  const p = findPlatform((await params).platform);
  if (!p) notFound();

  return (
    <PublicPage title={p.product} intro={p.summary}>
      <div className="space-y-6">
        <p className="flex items-center gap-2 text-sm text-ink">
          <ComingSoon /> This app isn&apos;t available yet. WhisperFlow works in your browser today.
        </p>

        {p.id === "mac" && (
          <>
            <p className="leading-relaxed text-ink">
              A browser can only hear you while its tab is open, and it can&apos;t type into other apps. The Mac helper adds both: one hotkey that works
              anywhere on your Mac, and your words typed into whatever app has the cursor. It lives in the menu bar, out of the way.
            </p>
            <figure className="space-y-2">
              <MenuBarMock />
              <figcaption className="text-sm text-muted-foreground">
                Picture: the Mac menu bar with the WhisperFlow mark, and its menu open with Start dictation, Paste last, Settings and Quit WhisperFlow.
              </figcaption>
            </figure>
            <DisabledDownload label="Download for Mac" why="The Mac helper isn't built yet. Join the waitlist below and we'll tell you when it's ready." />
          </>
        )}
        {p.id === "windows" && (
          <p className="leading-relaxed text-ink">
            The Windows helper will do what the Mac helper does: a hotkey that works in any app, and your words typed where the cursor is, including in
            apps that run as administrator. It comes after the Mac helper.
          </p>
        )}
        {p.id === "chrome" && (
          <>
            <p className="leading-relaxed text-ink">
              The extension puts your dictation into text fields on web pages, such as web mail, chat and issue trackers, without installing the desktop
              helper. Handy on a work laptop where you can&apos;t install apps.
            </p>
            <DisabledDownload label="Add to Chrome" why="The extension isn't built yet. Join the waitlist below and we'll tell you when it's ready." />
          </>
        )}
        {p.id === "iphone" && (
          <>
            <p className="leading-relaxed text-ink">
              A keyboard for iPhone that you switch to when you want to dictate. It uses the same account, dictionary and history as WhisperFlow on your
              computer, so your words are spelled your way everywhere.
            </p>
            <figure className="space-y-2">
              <PhoneKeyboardMock />
              <figcaption className="text-center text-sm text-muted-foreground">
                Picture: a phone with a chat open and the WhisperFlow keyboard, with a mic key next to the space bar.
              </figcaption>
            </figure>
          </>
        )}

        <WaitlistForm platform={p.name} />
        <Link href="/download" className="m-link inline-flex min-h-11 items-center text-sm text-ink">
          All apps
        </Link>
      </div>
    </PublicPage>
  );
}
