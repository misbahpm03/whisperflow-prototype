import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

/** The page a later build step fills in: its h1, what it will hold, and the step and feature IDs. */
export function LaterStep({
  title,
  step,
  flow,
  features,
  children,
}: {
  title: string;
  step: number;
  flow: string;
  features: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-4xl text-ink">{title}</h1>
      <Card className="mt-8 gap-3 px-6 py-6 sm:px-8">
        <Badge variant="amber" className="h-6 px-2.5">
          Built in a later step
        </Badge>
        <p className="leading-relaxed text-ink">{children}</p>
        <p className="font-mono text-xs text-muted-foreground">
          Step {step}: {flow} · {features}
        </p>
      </Card>
    </div>
  );
}
