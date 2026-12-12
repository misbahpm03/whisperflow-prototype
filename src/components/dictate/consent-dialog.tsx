"use client";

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
import { basename } from "@/lib/file-match";
import { SELECTION } from "@/lib/mock/workspace";

// PRV-06: before Prompt Mode first reads editor context, ask once and show exactly what is sent.
export function ConsentDialog({ open, onChoice }: { open: boolean; onChoice: (allow: boolean) => void }) {
  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onChoice(false)}>
      <AlertDialogContent className="bg-surface p-6 sm:max-w-lg">
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle className="font-serif text-2xl text-ink">Prompt Mode wants to read your editor</AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            It adds context so your agent knows where you are. It reads only while you hold the Prompt hotkey.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-sky p-4">
            <p className="font-semibold text-ink">What is sent</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-ink">
              <li>
                The open file&apos;s name: <span className="font-mono text-[13px]">{basename(SELECTION.file)}</span>
              </li>
              <li>
                The selected lines: {SELECTION.startLine} to {SELECTION.endLine}
              </li>
              <li>Nearby symbol names: {SELECTION.nearby.join(", ")}</li>
            </ul>
          </div>
          <div className="rounded-xl bg-sky p-4">
            <p className="font-semibold text-ink">Never sent</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-ink">
              <li>Other files</li>
              <li>Full file contents</li>
              <li>Anything outside the selection</li>
            </ul>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Not now still works: your prompt just has no editor context.</p>
        <AlertDialogFooter className="gap-3">
          <AlertDialogCancel variant="quiet" size="lg" onClick={() => onChoice(false)}>
            Not now
          </AlertDialogCancel>
          <AlertDialogAction size="lg" onClick={() => onChoice(true)}>
            Allow
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
