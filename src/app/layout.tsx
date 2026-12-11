import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { KitScripts } from "@/components/kit-scripts";
import { MotionProvider } from "@/components/motion-provider";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const description =
  "AI voice dictation for developers and PMs. Think out loud. Get clean text, or a prompt your agent can run.";

export const metadata: Metadata = {
  title: "WhisperFlow: Speak. We'll write it.",
  description,
  openGraph: { title: "WhisperFlow: Speak. We'll write it.", description, type: "website" },
  twitter: { card: "summary", title: "WhisperFlow: Speak. We'll write it.", description },
  other: { "page-type": "software", "site-kind": "software" },
};

export const viewport: Viewport = { themeColor: "#eaf2fa" };

// the kit's head lines: hold the hero's words for the entrance, and mark moments as scripted
const HEAD = `document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-type="software" data-motion="" suppressHydrationWarning>
      <head>
        {/* the kit's motion layer, a plain file so the gate can check it is unedited */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        <script dangerouslySetInnerHTML={{ __html: HEAD }} />
      </head>
      <body className={`${fraunces.variable} ${jakarta.variable} ${jetbrains.variable}`}>
        <MotionProvider>{children}</MotionProvider>
        <KitScripts />
      </body>
    </html>
  );
}
