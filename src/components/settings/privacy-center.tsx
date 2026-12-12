"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignOutDialog } from "@/components/app/sign-out-dialog";
import { field, Panel } from "@/components/settings/parts";
import { PrivacyPanel } from "@/components/settings/privacy-panel";
import { Locked } from "@/components/settings/parts";
import { effectiveSettings } from "@/lib/policy";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { now, useNow } from "@/lib/clock";
import { exportName, toCsv, toMarkdown } from "@/lib/export";
import { PROVIDERS } from "@/lib/mock/settings";
import { targetLabel } from "@/lib/mock/targets";
import { notify } from "@/lib/notify";
import { audioKept } from "@/lib/rerun";
import { useAccount, useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// Privacy center (stretch D, build step 11): PRV-08 one page, PRV-02, CAP-06, PRV-05, PRV-07, PRV-09.
// The switches are the same store fields as the Settings tabs, so there is one source of truth.

const STORED: [string, string][] = [
  ["Text of your dictations", "This device"],
  ["Audio", "This device, for the days you choose below"],
  ["Settings and dictionary", "This device"],
  ["Account and plan", "Our server"],
  ["Your words in the cloud", "Never"],
];

const Simulated = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-3 inline-block rounded-full bg-[#f6e3c6] px-3 py-1 text-xs font-semibold text-ink">{children}</p>
);

function save(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PrivacyCenter() {
  const account = useAccount();
  const clock = useNow();
  const updateSettings = useAppStore((s) => s.updateSettings);
  const patchAccount = useAppStore((s) => s.patchAccount);
  const [signOut, setSignOut] = useState(false);
  const id = useId();
  if (!account) return null;

  // ADM-03: a team history cap also caps how long audio is kept
  const { settings: eff, locks } = effectiveSettings(account);
  const days = eff.audioDays;
  const withAudio = account.history.filter((h) => audioKept(h.at, clock, days, account.audioClearedAt)).length;
  const rows = account.history.map((h) => ({ at: h.at, app: h.app, mode: h.mode, words: h.words, final: h.final }));
  const others = account.devices.filter((d) => !d.current);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/settings#privacy" className="m-link text-sm text-ink">
          Back to Settings
        </Link>
        <h1 className="mt-3 font-serif text-4xl text-ink">Privacy center</h1>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">Every privacy switch and fact in one place. Changes here are the same settings as on the Settings tabs.</p>
      </div>

      {/* PRV-08 */}
      <section aria-labelledby="where-title" className="overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
        <h2 id="where-title" className="px-5 pt-5 font-serif text-2xl text-ink sm:px-6">
          What is stored where
        </h2>
        <table className="mt-3 w-full text-sm">
          <caption className="sr-only">What is stored where</caption>
          <thead className="border-y border-line bg-sky/60">
            <tr>
              <th scope="col" className="px-5 py-2 text-left font-medium text-ink sm:px-6">
                What
              </th>
              <th scope="col" className="px-5 py-2 text-left font-medium text-ink sm:px-6">
                Where
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {STORED.map(([what, where]) => (
              <tr key={what}>
                <th scope="row" className="px-5 py-3 text-left font-normal text-ink sm:px-6">
                  {what}
                </th>
                <td className={cn("px-5 py-3 text-ink sm:px-6", where === "Never" && "font-semibold")}>{where}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* PRV-02 */}
      <Panel title="Nothing kept in the cloud." intro="Your audio and text are processed, then deleted. Our speech and language providers work on zero-retention terms.">
        <ul className="divide-y divide-line">
          {[
            ["Speech to text", PROVIDERS.speech],
            ["Clean-up and prompts", PROVIDERS.cleanup],
          ].map(([label, prov]) => {
            const p = prov as (typeof PROVIDERS)["speech"];
            return (
              <li key={label as string} className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm">
                <span className="font-medium text-ink">{label as string}</span>
                <span className="text-muted-foreground">
                  {p.name}. Region: {p.region}
                </span>
              </li>
            );
          })}
        </ul>
        <Simulated>Simulated: a policy, not something the browser can prove.</Simulated>
      </Panel>

      {/* PRV-01, PRV-04, PRV-06: the same controls as the Settings Privacy tab */}
      <PrivacyPanel />

      <Panel title="Data receipts" intro="Every result on Dictate and every History entry has a Data receipt: where it went, what was kept, and whether it was used for training.">
        <div className="flex flex-wrap gap-4 text-sm">
          <Link href="/history" className="m-link text-ink">
            Open History
          </Link>
          <Link href="/dictate" className="m-link text-ink">
            Open Dictate
          </Link>
        </div>
      </Panel>

      {/* CAP-06 */}
      <Panel title="Audio safety buffer" intro="Audio is kept on this device for 7 days by default, so nothing is lost if something fails.">
        {locks.retentionDays > 0 && (
          <Locked label="History and audio retention" value={`At most ${locks.retentionDays} days`} team={locks.teamName} />
        )}
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor={`${id}-days`} className="block text-sm font-medium text-ink">
              Keep audio for
            </label>
            <select
              id={`${id}-days`}
              value={account.settings.audioDays}
              onChange={(e) => {
                const v = Number(e.target.value) as 1 | 7 | 30;
                updateSettings(() => ({ audioDays: v }));
                notify.success("Saved", { description: `Audio is kept for ${v} ${v === 1 ? "day" : "days"}.` });
              }}
              className={cn(field, "mt-1.5 w-44")}
            >
              <option value={1}>1 day</option>
              <option value={7} disabled={locks.retentionDays > 0 && locks.retentionDays < 7}>
                7 days
              </option>
              <option value={30} disabled={locks.retentionDays > 0 && locks.retentionDays < 30}>
                30 days{locks.retentionDays > 0 && locks.retentionDays < 30 ? " (above your team's limit)" : ""}
              </option>
            </select>
          </div>
          <Button
            type="button"
            variant="quiet"
            className="h-12 px-5"
            disabled={withAudio === 0}
            onClick={() => {
              patchAccount(() => ({ audioClearedAt: now().toISOString() }));
              notify.success("All saved audio deleted", { description: "The text stays in History. Re-run needs audio, so it's off for those entries." });
            }}
          >
            Delete all saved audio now
          </Button>
        </div>
        <p role="status" className="mt-3 text-sm text-ink">
          {withAudio} of {account.history.length} History entries still have audio.
        </p>
      </Panel>

      {/* PRV-05 */}
      <Panel title="Encrypted on this device" intro="History and audio are encrypted on this device. Signing out deletes them from it.">
        <Simulated>Simulated in this prototype: the browser stores them as plain local data.</Simulated>
        <div className="mt-4">
          <Button type="button" variant="quiet" className="h-11 px-5" onClick={() => setSignOut(true)}>
            Sign out
          </Button>
        </div>
        <SignOutDialog open={signOut} onOpenChange={setSignOut} />
      </Panel>

      {/* PRV-07 */}
      <Panel title="Export or delete your data" intro="Download your history, or delete your account.">
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            className="h-11 px-5"
            disabled={rows.length === 0}
            onClick={() => {
              save(exportName("md", now()), toMarkdown(rows, targetLabel), "text/markdown");
              notify.success("History exported", { description: `${rows.length} entries as Markdown.` });
            }}
          >
            Export history as Markdown<span className="sr-only">, {rows.length} entries with date, app, mode, words and text</span>
          </Button>
          <Button
            type="button"
            variant="quiet"
            className="h-11 px-5"
            disabled={rows.length === 0}
            onClick={() => {
              save(exportName("csv", now()), toCsv(rows, targetLabel), "text/csv");
              notify.success("History exported", { description: `${rows.length} entries as CSV.` });
            }}
          >
            Export history as CSV<span className="sr-only">, {rows.length} entries with date, app, mode, words and text</span>
          </Button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Each file has the date, app, mode, word count and final text of every entry.</p>
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="font-semibold text-ink">Delete my account</h3>
          <p className="mt-1 text-sm text-muted-foreground">Removes your account. Data on our server goes within 30 days, and data on this device goes now.</p>
          <DeleteAccount />
        </div>
      </Panel>

      {/* PRV-09 */}
      <Devices others={others.length} />
    </div>
  );
}

function DeleteAccount() {
  const wipeAndSignOut = useAppStore((s) => s.wipeAndSignOut);
  const setFlash = useAppStore((s) => s.setFlash);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState(false);
  const id = useId();

  return (
    <>
      <Button
        type="button"
        variant="quiet"
        className="mt-3 h-11 border-[#8f1c15]/50 px-5 text-[#8f1c15]"
        onClick={() => {
          setTyped("");
          setError(false);
          setOpen(true);
        }}
      >
        Delete my account
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-serif text-2xl text-ink">Delete your account?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Data on our server is deleted within 30 days. History, audio and settings on this device are deleted now. Because this is a demo,
              the account comes back with its starting data the next time you sign in.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (typed.trim() !== "DELETE") return setError(true);
              setOpen(false);
              setFlash("Your account was deleted. Data on our server goes within 30 days.");
              wipeAndSignOut();
              router.replace("/login");
            }}
          >
            <label htmlFor={id} className="text-sm font-medium text-ink">
              Type DELETE to confirm
            </label>
            <input
              id={id}
              value={typed}
              onChange={(e) => {
                setTyped(e.target.value);
                setError(false);
              }}
              autoComplete="off"
              aria-invalid={error}
              aria-describedby={error ? `${id}-e` : undefined}
              className={cn(field, "mt-1.5")}
            />
            {error && (
              <p id={`${id}-e`} role="alert" className="mt-1 text-sm font-medium text-[#8f1c15]">
                Type DELETE in capitals to confirm.
              </p>
            )}
            <AlertDialogFooter className="mt-5 gap-3">
              <AlertDialogCancel variant="quiet" size="lg">
                Keep my account
              </AlertDialogCancel>
              <Button type="submit" size="lg" className="bg-[#8f1c15]">
                Delete account
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Devices({ others }: { others: number }) {
  const account = useAccount()!;
  const clock = useNow();
  const patchAccount = useAppStore((s) => s.patchAccount);
  const [all, setAll] = useState(false);
  const ago = (iso: string) => {
    const h = (clock.getTime() - new Date(iso).getTime()) / 36e5;
    if (h < 1) return "Active now";
    if (h < 24) return `${Math.floor(h)} hours ago`;
    return `${Math.floor(h / 24)} ${Math.floor(h / 24) === 1 ? "day" : "days"} ago`;
  };

  return (
    <Panel title="Signed-in devices" intro="Sign out anywhere you don't use WhisperFlow any more. This device signs out from the account menu.">
      <ul className="divide-y divide-line">
        {account.devices.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="font-medium text-ink">
                {d.name}
                {d.current && <span className="ml-2 rounded-full bg-success/15 px-2 py-0.5 text-xs font-semibold text-success">This device</span>}
              </p>
              <p className="text-sm text-muted-foreground">
                {d.kind} · {d.city} · {ago(d.lastActive)}
              </p>
            </div>
            {!d.current && (
              <Button
                type="button"
                variant="quiet"
                className="h-11 px-4"
                aria-label={`Sign out ${d.name}`}
                onClick={() => {
                  patchAccount((a) => ({ devices: a.devices.filter((x) => x.id !== d.id) }));
                  notify.success(`Signed out ${d.name}`, { description: "It needs your password to sign in again." });
                }}
              >
                Sign out
              </Button>
            )}
          </li>
        ))}
      </ul>
      {others > 0 && (
        <Button type="button" variant="quiet" className="mt-3 h-11 px-5" onClick={() => setAll(true)}>
          Sign out all other devices
        </Button>
      )}
      <AlertDialog open={all} onOpenChange={setAll}>
        <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
          <AlertDialogHeader className="text-left">
            <AlertDialogTitle className="font-serif text-2xl text-ink">Sign out {others} other {others === 1 ? "device" : "devices"}?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">They need your password to sign in again. This device stays signed in.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel variant="quiet" size="lg">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              size="lg"
              onClick={() => {
                patchAccount((a) => ({ devices: a.devices.filter((x) => x.current) }));
                setAll(false);
                notify.success("Signed out all other devices");
              }}
            >
              Sign out others
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Panel>
  );
}
