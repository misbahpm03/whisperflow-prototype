"use client";

import { useRouter } from "next/navigation";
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
import { useAppStore } from "@/lib/store";

// PRV-05: signing out wipes this account's history, saved audio and reports from the device.
export function SignOutDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const wipeAndSignOut = useAppStore((s) => s.wipeAndSignOut);
  const setFlash = useAppStore((s) => s.setFlash);
  const router = useRouter();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-surface p-6 sm:max-w-md">
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle className="font-serif text-2xl text-ink">Sign out?</AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            Signing out deletes your history and saved audio from this device. Your account, plan and team stay on our server. In this
            demo, signing in again starts from fresh demo data.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3">
          <AlertDialogCancel variant="quiet" size="lg">
            Stay signed in
          </AlertDialogCancel>
          <AlertDialogAction
            size="lg"
            onClick={() => {
              onOpenChange(false);
              setFlash("Signed out. Your history and saved audio were deleted from this device.");
              wipeAndSignOut();
              router.replace("/login");
            }}
          >
            Sign out and delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
