"use client";

import Link from "next/link";
import { toast } from "sonner";
import { findGuide, type HelpSlug } from "@/lib/mock/help";

// NOT-01: short notices. An error carries a "How to fix" link to its help guide (SUP-01).

type Opts = { description?: React.ReactNode; action?: { label: string; onClick: () => void }; duration?: number };

export const notify = {
  success: (message: string, o: Opts = {}) => toast.success(message, { description: o.description, action: o.action, duration: o.duration }),
  info: (message: string, o: Opts = {}) => toast.info(message, { description: o.description, action: o.action, duration: o.duration }),
  error: (message: string, help: HelpSlug, o: Opts = {}) => {
    const guide = findGuide(help);
    return toast.error(message, {
      duration: 10000,
      description: (
        <span className="flex flex-col gap-1">
          {o.description && <span>{o.description}</span>}
          <Link href={`/help/${help}`} className="font-medium text-ink underline decoration-amber underline-offset-4">
            How to fix{guide ? `: ${guide.title.toLowerCase()}` : ""}
          </Link>
        </span>
      ),
    });
  },
};
