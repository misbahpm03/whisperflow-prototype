import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { WaveLine } from "@/components/wave-line";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-clip px-4">
      <WaveLine className="absolute top-1/2 left-0 h-48 -translate-y-1/2" />
      <Card className="relative w-full max-w-sm items-center gap-4 px-8 py-10 text-center">
        <Logo />
        <h1 className="font-serif text-3xl text-ink">Sign in</h1>
        <Badge variant="amber" className="h-6 px-2.5">Built in the next step</Badge>
        <Link href="/" className="mt-2 text-sm text-muted-foreground underline decoration-amber/60 underline-offset-4 hover:text-ink">
          Back to home
        </Link>
      </Card>
    </main>
  );
}
