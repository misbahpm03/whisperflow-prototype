# WhisperFlow landing page: context

Md Misbahul Islam · 12 December 2026

This file describes the landing page at `/` as it is in the repo (commit `2fd9cad`). It is written so another chat can understand the page without the code. Anything not in the repo or `docs/` is marked "not found" or "unsure".

## 1. Overview

### What the page is for

- The front door of the WhisperFlow clickable prototype, a PM take-home. Every "Try this out" goes to `/login`.
- WhisperFlow is AI voice dictation for developers and PMs. You talk, it writes clean text, or a prompt an AI agent can run.
- The one idea of the page (from `docs/landing-design-brief.md`): your voice goes in messy and comes out clean. Every section shows one real sentence moving from raw speech to clean text, in a real app.

### Who it targets (from `docs/customer-profiles.md`)

| Rank | Segment | Why it matters to the page |
|---|---|---|
| Primary | S1 engineers who prompt AI coding agents (Cursor, Claude Code, Codex) | Prompt Mode section, Cursor mock, code terms |
| Secondary | S2 founders, PMs and eng leads | Slack and Mail mocks, Team plan |
| Context | People at 10 to 200 person tech companies who already pay for AI tools | Tone and examples |

### Main copy lines

- Category line (inside the h1): "Voice dictation for developers and PMs"
- Headline: "Speak. We'll write it."
- Sub-line: "Think out loud. Get clean text, or a prompt your agent can run."
- Tagline: "Your voice. Our writing."
- Primary button everywhere: "Try this out"

### Stack and versions

| Part | Version | Note |
|---|---|---|
| Next.js (App Router) | 15.5.29 | `output: "export"` in `next.config.ts`: a static site in `out/` |
| React | 19.1.0 | |
| TypeScript | ^5 | |
| Tailwind CSS | 4.3.5 | Tokens in CSS, no `tailwind.config` file |
| shadcn/ui | shadcn ^4.24.1, base `@base-ui/react` 1.9.0 | Only Button, Card, Badge are used |
| Framer Motion | 15.0.2 | Animations in React components |
| design-taste kit files | copied unchanged into `public/assets/` | `motion.css`, `motion.js`, `moments.js`, two moments |
| lucide-react | ^1.90.0 | Installed by shadcn, not used |

### Run and deploy

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
npx vercel         # deploy (Vercel detects the static export)
```

- Deploy URL: not found. The page has not been deployed yet.
- Do not run `npm run build` while `npm run dev` is running. Both use `.next/` and the dev server breaks (JS chunks 404).

### Skills used and what they decided

| Skill | Where it lives | Decisions it drove |
|---|---|---|
| design-taste-frontend (tasteskill 2.5.1) | `.agents/skills/design-taste-frontend/` | Page kind "software". One section per screen at 1440x900. One content width. One split line for all two-column sections. Fixed opaque header. Hero entrance by the kit's `motion.js`. Two dealt "moments" from its library: `marquee-row` and `liquid-type`. Nothing animates because you scrolled. One looping animation on the page (the hero transcript) with a pause button. Text contrast 7:1. Static export so its checker can read the built page. The finish gate (`gate.mjs`). |
| unslop | `.agents/skills/unslop/` | Copy rules: no em or en dashes, straight quotes, sentence case headings, no vague words, plain short sentences. |
| frontend-design | `.agents/skills/frontend-design/` | Used in the first build for the overall look. Exact influence: unsure. |

The client brief overrode the skill in three places: the palette (sky, navy, oak-amber), no photos or real logos, and the copy was not rewritten.

## 2. Routes and links

| Route | What it is |
|---|---|
| `/` | The landing page, `src/app/page.tsx` |
| `/login` | Placeholder. Card with "Sign in", a badge "Built in the next step", and "Back to home". `src/app/login/page.tsx` |
| Any other route | Next.js default 404 (`out/404.html`) |

| Link or button | Where | Goes to |
|---|---|---|
| Logo "WhisperFlow" | Header, footer | `/` |
| "How it works" | Header nav, footer | `#how-it-works` (Hold to talk section) |
| "In your apps" | Header nav, footer | `#in-your-apps` |
| "Pricing" | Header nav, footer | `#pricing` |
| "Try this out" (quiet outline style) | Header | `/login` |
| "Try this out" (filled amber) | Hero, closing | `/login` |
| "See it inside Slack & Cursor" | Hero | `#in-your-apps` |
| "Sign in" | Footer | `/login` |
| "Skip to content" | First Tab stop | `#main` |

- In-page anchors glide smoothly by a small script (`src/components/kit-scripts.tsx`). Page scrolling itself is `auto`.
- Dead links: none found. `/login` is a placeholder page, not a dead link.
- The header nav links are hidden under 768px wide. There is no mobile menu.

## 3. Design system

### Where the tokens live

- All colors, spacing, section box, helper classes: `src/app/globals.css`.
- Fonts: `src/app/layout.tsx` (next/font/google).
- Button, Card, Badge styles: `src/components/ui/`.

### Colors

| Token | Hex | Role |
|---|---|---|
| `--wf-sky` | `#EAF2FA` | Page background. Never pure white. |
| `--wf-surface` | `#F5F9FD` | Cards, Prompt Mode and Privacy grounds |
| `--wf-ink` | `#14233B` | Text. Also the navy ground of Hold to talk and Pricing |
| `--wf-muted` | `#3F4F65` | Secondary text (darkened to reach 7:1 on sky) |
| `--wf-amber` | `#A3581B` | Oak-amber accent: buttons, cursor, pen strokes, wave lines |
| `--wf-amber-soft` | `#F0C98A` | Highlight behind changed words, accent on navy |
| `--wf-success` | `#256A42` | "Meaning preserved", guarded-word underlines |
| `--wf-error` | `#B3261E` | The red "Listening" dot |
| `--wf-line` | `#14233B1A` | Hairlines |
| `--primary-foreground`, `--action-ink` | `#FFF8EF` | Text on amber buttons |
| `--muted` (shadcn) | `#DDE8F3` | Toggle and tab track background |
| Hard-coded | `#1F3352` | Slack sidebar, billing toggle track on navy |
| Hard-coded | `#E3ECF6`, `#E9F0F8` | Window title bars, card header strips, code chips |
| Hard-coded on navy | `#D3DEEB`, `#AEBFD2` | Body and small text on the navy sections |
| Hard-coded | `#D8ECDF` | "Meaning preserved" badge on navy |

- Light mode only. No purple, no gradients.
- shadcn variables are mapped onto these tokens. The kit's names (`--bg`, `--ink`, `--action`, `--line`, `--line-strong`) are mapped too.

### Fonts

| Use | Font | CSS variable |
|---|---|---|
| Headlines, section headings, plan names, prices | Fraunces (opsz, SOFT axes) | `--font-fraunces` |
| Body, UI | Plus Jakarta Sans | `--font-jakarta` |
| Raw speech, eyebrows, labels, emails, code | JetBrains Mono | `--font-jetbrains` |

- Rule: raw speech is set in mono, and clean text is set in sans. The change shows in the type itself.
- All three load with `display: swap`.
- Section headings use one class, `.wf-h2`: clamp(36px, 4.4vw, 60px), line-height 1.02.
- Eyebrows use `.wf-eyebrow`: 12px mono, uppercase, 0.06em tracking.
- Hero h1: clamp(48px, 7.6vw, 104px), line-height 0.98.

### Layout, spacing, radius, shadows

| Rule | Value |
|---|---|
| Content width (`.wrap`) | min(100% - 32px, 1216px); from 640px: min(100% - 96px, 1216px). At 1440 the margins are 112px. |
| Splits (`.split`) | From 768px: a 12-column grid, 24px gap, first child columns 1 to 6, second child columns 7 to 12. All splits share this line. |
| Section box (`.screen`) | At least one screen tall (`100svh`), grows on short windows. Padding top 120px, bottom 72px (phone: 96px and 48px). Header 72px. |
| Phone two-screen sections (`.g2m`) | Under 640px: In your apps, Prompt Mode and Faithful Mode are two phone screens each. The second group (`.g2m-b`) starts on the second screen. |
| Radius | `--radius` 14px. Cards are `rounded-2xl`. Buttons, tabs, toggles are fully round pills. |
| Shadows | Cards: `0 24px 48px -28px #14233b40`. Primary button: a soft amber drop shadow. App window: `0 30px 60px -30px #14233b59`. |
| Breakpoints | Tailwind defaults: sm 640, md 768, lg 1024. Also `max-height: 800px` for the Hold to talk button. |

### Motion rules

- Sources: the kit's motion layer (`public/assets/motion/`) and Framer Motion.
- Easing tokens: `--ease` cubic-bezier(.2,.8,.2,1) for UI. `--ease-enter` cubic-bezier(.22,1,.36,1) for settling.
- Hover and press on `.btn` buttons come from the kit: a 1px step up on hover, a press down with scale .985.
- The hero enters once on load (the kit's `motion.js`, about 1.1 s). The h1 rises as one block (`data-enter-whole`).
- Nothing animates because you scrolled. Demos rest in their finished state and play on click or press.
- One looping animation on the page: the hero transcript, with a pause button.
- Two library moments: `marquee-row` (In your apps) and `liquid-type` (Privacy).
- Reduced motion: every demo shows its finished state. A global CSS rule cuts animations and transitions to 0.01ms. The kit and the moments honor it too.
- Custom hook `src/hooks/use-reduced-motion.ts` returns false until mounted, so server and client HTML match.

## 4. Section by section

### 4.1 Header (fixed)

- File: `src/app/page.tsx`.
- Fixed, opaque sky background, one hairline under it. Holds the skip link, the logo, the nav (768px and up), and a quiet outline "Try this out".

### 4.2 Hero

- Purpose: say what it is and show the speed contrast between the slow headline and the fast transcript.
- Files: `src/app/page.tsx`, `src/components/hero-headline.tsx`, `src/components/hero-transcript.tsx`, `src/components/typewriter.tsx`, `src/components/wave-line.tsx`.
- Layout: split. Left: category line, h1, sub-line. Right: transcript card. Below, centered: static amber wave lines, the tagline, two buttons.

| Copy | Text |
|---|---|
| Category line (part of h1) | Voice dictation for developers and PMs |
| h1 | Speak. We'll write it. |
| Sub-line | Think out loud. Get clean text, or a prompt your agent can run. |
| Card labels | "Listening" or "Faithful clean-up", "#eng · Slack", "raw transcript" or "2 fillers removed · 1 capital fixed", badge "Meaning preserved" |
| Tagline | Your voice. Our writing. |
| Buttons | Try this out · See it inside Slack & Cursor |

Animation and interaction:

- Headline: types at 80ms a letter with a blinking amber cursor (1 s blink). When done, an amber pen stroke draws under "write it." (700ms, CSS background).
- Transcript loop, phases: listening 900ms, then streaming, then strike 900ms, then clean 600ms, then settled 3,400ms, then it repeats.
- Streaming types at 20ms a letter, four times faster than the headline. It types "Um, can we ship the off", pauses 260ms, deletes "off" (70ms a letter), types "auth fix before,", pauses 420ms, then types " uh, 3 pm today?".
- Raw text is mono. In the strike phase "Um," and "uh," turn amber with a line through. Then they shrink away and the text switches to sans.
- "can" becomes "Can" and "before," becomes "before". Both get the light amber highlight.
- Hovering a highlighted word in the settled card shows "said: ..." with the raw word.
- 42 waveform bars move only while listening and streaming. They rest flat during the pauses.
- A round pause button (bottom right) stops the loop.
- Reduced motion: the full headline, the pen stroke, the cleaned sentence and the badge, all still.
- Without script: the server renders the full headline and the finished card.

### 4.3 Hold to talk (`#how-it-works`)

- Purpose: the signature section. Messy input everywhere, one clean line out.
- File: `src/components/landing/hold-to-talk.tsx`.
- Ground: navy. Layout: split heading row, then a word field, then the button below the field.

| Copy | Text |
|---|---|
| h2 | Hold to talk. Let go to write. |
| Body | Hold the button and talk. Everything you say lands here, ums and all. Let go, and WhisperFlow keeps your words in your order and drops the rest. |
| Label | Demo animation, not a speed test |
| Noise words, kept | let's move, the release, to thursday, and tell, support, before noon |
| Noise words, fillers (12) | okay so, so, um, uh, um, let's, uh, you know, like,, so, I mean, um, yeah, the, the |
| Clean line | Let's move the release to Thursday and tell support before noon. |
| Under the line | 12 fillers and repeats removed · badge "Meaning preserved" |
| Button | Hold to talk / while held: Listening, let go to write |
| Hint (640px and up, hidden under 800px tall) | Keyboard: focus it and hold Space |

Animation and interaction:

- Rest: the noise lies still and faint (fillers at 0.45 opacity).
- Press and hold (mouse, touch, or Space or Enter): the button sinks to scale .94, a ripple spreads from the press point (700ms), and a ring pulses. The words brighten and bob gently. The four wave squiggles flow.
- Release: fillers blur out (450ms). The six kept pieces fly into one line (Framer shared layout, spring). An amber pen stroke draws under the line (700ms after 550ms). The count and the badge fade in.
- Press again to bring the noise back.
- No autoplay on scroll.
- Phone (under 640px): its own word positions, smaller type, wave squiggles hidden.
- Reduced motion: shows the clean line until pressed. An `aria-live` region announces "Listening." and the clean text.

### 4.4 Lands in your app (`#in-your-apps`)

- Purpose: show the clean line inserted where the cursor is, in real-looking apps.
- Files: `src/components/landing/lands-in-app.tsx`, `src/components/app-window.tsx`, marquee markup in `src/app/page.tsx`.
- Layout: split. Left: text and a "Your clean line" card. Right: Slack / Cursor / Mail tabs over an app window. Bottom row: the marquee.

| Copy | Text |
|---|---|
| Eyebrow | Lands in your app |
| h2 | It lands where your cursor is. |
| Body | WhisperFlow puts the final text at your cursor, once. It never pastes raw text first and swaps it later. / No text field in focus? The text goes to History, so you can still copy it. Per-app tone is off by default, so every app gets the same words. |
| Card | Your clean line: Can we ship the auth fix before 3 pm today? |
| Window status | Inserting / Inserted at the cursor |
| Slack mock | Workspace "Tinroof", channels # eng, # design, # support. Messages from "Mehnaz R." (2:41 PM: The auth fix is in review. It needs one more approval.) and "Rafi S." (2:44 PM: Approved. Good to merge from my side.). Composer placeholder "Message #eng". |
| Cursor mock | Path "src / auth / auth.service.ts", 5 lines of TypeScript (lines 40 to 44, `refreshToken`). Chat panel with "Agent: tests pass on the refresh branch." Input placeholder "Ask the agent". |
| Mail mock | To: Mehnaz R. Subject: Auth fix. Body: "Hi Mehnaz," [inserted line] "Thanks, Sam". |
| Marquee label | The same voice in |
| Marquee words | Slack, Cursor, Claude Code, Codex, VS Code, Terminal, Linear, Mail, Claude, Gmail |

Animation and interaction:

- Rest: Slack already shows the inserted line.
- Clicking a tab, or using the arrow keys on the tabs, plays the insert. An amber pill flies from the card into that app's text field (700ms). The caret blinks in the empty field for 520ms. The line types at 20ms a letter.
- Marquee (kit moment `marquee-row`, speed 32px/s, gap 56px): the row slides in a loop, pauses on hover, and has a pause button. On a phone and under reduced motion it is a still, wrapped row.
- Phone: two screens. Text first, then the tabs and window.

### 4.5 Prompt Mode (`#prompt-mode`)

- Purpose: a spoken ramble becomes a structured prompt.
- File: `src/components/landing/prompt-mode.tsx`. Ground: surface.
- Layout: split. Left: text and "What you said". Right: the prompt preview card and a note.

| Copy | Text |
|---|---|
| Eyebrow | Prompt Mode |
| h2 | Ramble at your agent. It gets a clear prompt. |
| Body | Hold the Prompt Mode hotkey in Cursor or any AI tool and talk the way you think. WhisperFlow sorts it into goal, context, constraints and steps. It adds nothing you did not say. |
| What you said | okay so, um, in the auth service file the token refresh is broken, it logs people out after like five minutes, uh, don't touch the session table, and add a test for it, yeah. |
| Card rows | Goal: Fix the token refresh that logs people out after five minutes. · Context: @auth.service.ts, open file, lines 40 to 44 selected · Constraints: Don't change the `session` table. · Steps: 1. Fix the token refresh in @auth.service.ts 2. Add a test for it. |
| Card controls | "Prompt preview" label, "Replay" button |
| Note | "Auth service file" becomes @auth.service.ts, matched to a real file in your project. The first time, Prompt Mode asks before it reads your editor and shows exactly what it sends. |

Animation and interaction:

- Rest: the card is fully built.
- Replay: the rows appear one by one, 900ms apart after a 600ms start (fade and rise 350ms). The source words in the ramble light up amber as each row appears.
- Hovering or tabbing to a row lights up the words it came from.
- Reduced motion: Replay shows all rows at once.

### 4.6 See exactly what changed (`#faithful-mode`)

- Purpose: Faithful Mode and the meaning guard.
- File: `src/components/landing/what-changed.tsx`.
- Layout: split. Left: text. Right: the "What AI changed" card and a "Meaning guard" panel.

| Copy | Text |
|---|---|
| Eyebrow | Faithful Mode |
| h2 | See exactly what changed. |
| Body | Faithful Mode removes the ums and fixes punctuation. It keeps your words and their order. One click shows the raw words next to the clean ones, so you never have to guess. |
| Guard note | The meaning guard covers every "not" and "never", and every number, date, amount and name. If clean-up changes one, WhisperFlow keeps your original. |
| Raw sentence | So, um, we can't ship on Friday. The the fix needs, uh, two more days and about $400. |
| Cleaned sentence | We can't ship on Friday. The fix needs two more days and about $400. |
| Card legend | 2 fillers removed, 2 words changed · 4 guarded, never changed |
| Meaning guard panel | can't (a not), Friday (a date), two more days (a number), $400 (an amount) |

Animation and interaction:

- A Raw / Cleaned toggle (default Cleaned).
- Raw: mono text. Removed parts show with an amber highlight and a line through. They grow in and out (350ms).
- Cleaned: sans text. The changed words "We" and "The" are highlighted. Hovering or focusing one shows "said: we" or "said: The the".
- Guarded words have a dotted green underline in both views.
- The counts come from the token data in the file. They are not hard-coded.

### 4.7 Privacy (`#privacy`)

- Purpose: privacy you can see, as one big statement.
- File: `src/app/page.tsx`. Ground: surface.

| Copy | Text |
|---|---|
| Eyebrow | Privacy |
| h2 (very large, 56px to 168px; 68px on a phone) | Nothing kept in the cloud. |
| Two lines | We never train on your words unless you opt in. · Your history stays on your device. |

- A full-width amber line sits between the heading and the two lines.
- Kit moment `liquid-type` (strength 0.9): with a mouse, the headline ripples like water where the pointer moves, then settles within about a second. No effect on touch screens, on phones, or under reduced motion.

### 4.8 Pricing (`#pricing`)

- File: `src/components/landing/pricing.tsx`. Ground: navy.
- Layout: eyebrow row with a Monthly / Annual toggle (default Annual), the h2, then three plan rows like a price list.

| Plan | Text | Price (annual) | Price (monthly) |
|---|---|---|---|
| Free | 2,000 words a week, with a live meter. A dictation in progress always finishes, even at the limit. | $0 | $0 |
| Pro | No weekly word limit. Try it free for 14 days, no card needed. | $12 a month, billed annually | $15 a month |
| Team | A shared team dictionary and snippets. Admins see usage totals, never anyone's text. New teams get 14 days free. | $18 per seat a month, billed annually | same (no monthly Team price in docs) |

- h2: "Prices in plain numbers."
- Note: "These prices are hypotheses we are still testing. In this prototype, checkout uses test cards and no money moves."
- The Free row has a weekly word meter with ticks at 80% and 95%, labeled "0", "80%", "2,000". It rests at 12% and fills to 100% when the row is hovered or focused (900ms). It does not fill on scroll, because the skill bans that.

### 4.9 Closing and footer

- File: `src/app/page.tsx` (`footer.closing`).
- Layout: split. Left: big heading and button. Right: demo accounts card. Bottom row: logo, links, credit.

| Copy | Text |
|---|---|
| h2 | Try it with a demo account. |
| Button | Try this out |
| Card intro | The next page has two demo accounts: a Free user, and a Pro user who owns a team. |
| Account 1 | demo@whisperflow.app. Free user. The weekly word meter, the trial and upgrade, checkout and billing. |
| Account 2 | pro@whisperflow.app. Pro user who owns a team. Team admin: invites, roles, the shared dictionary and usage totals. |
| Links | How it works · In your apps · Pricing · Sign in |
| Credit | Prototype by Md Misbahul Islam, December 2026. Frontend only. |

- The password is not shown on the landing page. It is in `docs/prototype-scope.md` §2.

## 5. Components and files

| Component | File | What it does | Used in |
|---|---|---|---|
| Home (page) | `src/app/page.tsx` | Header, hero, privacy, closing, marquee markup, section order | `/` |
| RootLayout | `src/app/layout.tsx` | Fonts, metadata, page-type metas, kit CSS link and head script | All routes |
| Login page | `src/app/login/page.tsx` | Placeholder sign-in card | `/login` |
| Design tokens | `src/app/globals.css` | Colors, section box, `.wrap`, `.split`, `.wf-h2`, focus, pen stroke, hover tooltip | All |
| HeroHeadline | `src/components/hero-headline.tsx` | Typed h1 and pen stroke | Hero |
| HeroTranscript | `src/components/hero-transcript.tsx` | Waveform, streaming text, clean-up loop, pause button | Hero |
| Typewriter, useTyped, Cursor | `src/components/typewriter.tsx` | Typing hook, amber blinking cursor | Hero, Lands in your app |
| WaveLine | `src/components/wave-line.tsx` | Thin amber sine lines, can drift (26 to 44 s loops) | Hero (static), `/login` (drifting) |
| AppWindow | `src/components/app-window.tsx` | Neutral window frame with title and toolbar slot | Lands in your app |
| Logo | `src/components/logo.tsx` | Four-bar amber mark and serif "WhisperFlow", links to `/` | Header, footer, `/login` |
| HoldToTalk | `src/components/landing/hold-to-talk.tsx` | The hold-to-talk demo | `#how-it-works` |
| LandsInApp | `src/components/landing/lands-in-app.tsx` | Tabs, Slack/Cursor/Mail mocks, pill travel, typing | `#in-your-apps` |
| PromptMode | `src/components/landing/prompt-mode.tsx` | Ramble and prompt card, Replay, hover links | `#prompt-mode` |
| WhatChanged | `src/components/landing/what-changed.tsx` | Raw / Cleaned diff, meaning guard panel | `#faithful-mode` |
| Pricing | `src/components/landing/pricing.tsx` | Plans, billing toggle, word meter | `#pricing` |
| Button | `src/components/ui/button.tsx` | Variants: default (amber pill, kit `.btn .btn--primary`), quiet (outline), link (`.m-link` underline), plus shadcn leftovers | Everywhere |
| Card | `src/components/ui/card.tsx` | Rounded surface card | Hero, Prompt Mode, Faithful Mode, `/login` |
| Badge | `src/components/ui/badge.tsx` | Variants incl. `success` and `amber` | Hero, Hold to talk, `/login` |
| KitScripts | `src/components/kit-scripts.tsx` | Loads kit `motion.js` and `moments.js` after hydration; smooth anchor clicks | Layout |
| MotionProvider | `src/components/motion-provider.tsx` | Framer `MotionConfig reducedMotion="user"` | Layout |
| useReducedMotion | `src/hooks/use-reduced-motion.ts` | Hydration-safe reduced-motion flag | Most animated parts |
| Kit motion layer | `public/assets/motion/` | Hover, press, hero entrance | All |
| Kit moments | `public/assets/moments/` (`marquee-row`, `liquid-type`) | The two library moments | In your apps, Privacy |

## 6. Content sources

| Content on the page | Source |
|---|---|
| Audience: developers and PMs, engineers prompting agents first | `docs/customer-profiles.md` §1, §2 |
| Free 2,000 words a week, 14-day Pro trial no card, Pro $15 a month or $12 annual, Team $18 a seat billed annually | `docs/customer-profiles.md` §4 and `docs/prototype-scope.md` flow 5. Both say prices are hypotheses. |
| "A dictation in progress always finishes, even at the limit" | `docs/feature-list.md` LIM-04 |
| "No weekly word limit" (Pro) | `docs/feature-list.md` LIM-06 (Pro unlimited with fair use) |
| Live meter, 80% and 95% warnings | LIM-02, LIM-03 |
| Team: shared dictionary and snippets, totals only, 14 days free | TEM-04, ADM-01, BIL-10 |
| Insert once at the cursor, never paste raw then swap | INS-01 |
| No text field: goes to History | INS-04 |
| Per-app tone off by default | OUT-08 |
| Removes ums, keeps words and order | OUT-01 |
| Meaning guard: not, never, numbers, dates, amounts, names | OUT-02 |
| Raw next to clean, "What AI changed" | OUT-03 |
| Prompt Mode: goal, context, constraints, steps; adds nothing unsaid | CMD-01 |
| Open file and selection as context | CMD-02 |
| "auth service file" becomes @auth.service.ts | CMD-03 |
| Asks before reading the editor, shows what it sends | PRV-06 |
| Never trains unless you opt in | PRV-01 |
| Nothing kept in the cloud | PRV-02 |
| History stays on your device | HIS-01, PRV-05 |
| App names in the marquee | `docs/customer-profiles.md`, INS-02, PLT-08 |
| Demo accounts and what each shows | `docs/prototype-scope.md` §2 |
| Hold-to-talk hotkey concept | CAP-01 (no default key is named in docs, so the page names none) |

Demo or marketing copy, not a measured claim:

- "Speak. We'll write it.", "Your voice. Our writing.", "Hold to talk. Let go to write.", "Ramble at your agent. It gets a clear prompt.", "Prices in plain numbers.", "Try it with a demo account."
- All example sentences, people, workspace and code in the mocks are invented demo content ("Tinroof", "Mehnaz R.", "Rafi S.", "Sam", `refreshToken`).
- The hold-to-talk section says "Demo animation, not a speed test". No speed figure is claimed anywhere.
- The transcript's mishearing of "auth" as "off" is a demo touch, not a measured behavior.

## 7. Status

### Done

- All sections above, wired to `/login`, at desktop and phone widths.
- The design-taste finish gate result: **GATE: PASS** (last run on the build of commit `2fd9cad`).
- Five waivers in `.taste-skill/waivers.json`, the most the gate allows:
  1. copy-headings: headings are the client's approved copy.
  2. copy-two-fragment: "X. Y." headlines are the client's choice.
  3. container-edges: "Your voice. Our writing." is centered by the brief.
  4. row-lines: the marquee clips items at its edges by design.
  5. bleed-one-side: the marquee's copied row runs to the edge, kit markup.
- About 26 non-blocking warnings remain (examples: nav labels, button styles, section gaps). Not fixed.
- History: the first audit found 54 fails at 1440 and 16 at 390.

### Partly done or skipped

- `/login` is a placeholder. The real login is the next step.
- No mobile nav menu. The nav links are hidden under 768px. The footer still links to each section.
- The word meter fills on hover or focus, not on scroll, because the skill bans scroll-triggered motion.
- Pointer-reactive waveform: skipped. The skill allows one pointer effect a page, and `liquid-type` uses it.
- Regional Pro (about $6, BIL-12): not shown. It is a Later feature.
- Two-column splits are even 50/50 halves. The checker requires one shared split line.
- Not deployed. No live URL.
- `lucide-react` is installed but unused.

### Known issues

- Building while the dev server runs breaks the dev server. Restart dev after a build.
- `/login` uses a drifting `WaveLine` (an endless loop). The skill's motion rules were not applied to `/login`.
- On short windows (under about 740px tall) sections grow past one screen. This is on purpose, to avoid clipping.
- Checked widths: 1440, 1280, 1024, 768, 390. Tablet widths like 820 were not checked in full.

### Accessibility and performance

- Focus: every link, button and tab has a 2px amber ring, 2px offset (light amber on navy). The skip link is the first Tab stop.
- Contrast: body text is `#3F4F65` on sky, at least 7:1. Small green text is `#256A42`, at least 4.5:1.
- Keyboard:
  - Hold to talk works with Space or Enter held down.
  - The app tabs use the arrow keys.
  - Prompt rows and the changed words in the Faithful diff are focusable.
- Screen readers:
  - The h1 has a plain-text copy for screen readers.
  - Animated text is `aria-hidden` with an `sr-only` copy.
  - Hold to talk and the Faithful diff use `aria-live`.
- Reduced motion: every demo shows its finished state. The kit's moments go still.
- Without script: the server HTML shows the full headline, the finished cards and the clean Slack line.
- Performance: no WebGL. No photos or image files on the page. Fonts load with `display: swap`. First load JS for `/` is about 187 kB (from the last build). No layout shift from typing, because untyped letters keep their space.

## 8. How to change things

| To change | Edit |
|---|---|
| Hero copy, tagline, privacy lines, closing copy, nav labels, marquee words | `src/app/page.tsx` |
| Headline text | `LEAD` and `MARK` in `src/components/hero-headline.tsx` |
| Headline typing speed (80ms) | `useTyped(TEXT, 80)` in `src/components/hero-headline.tsx` |
| Transcript speed (20ms), pauses, the "off" correction, loop timings | `STREAM_MS`, `STREAM`, `NEXT` in `src/components/hero-transcript.tsx` |
| Transcript sentence and highlights | `TOKENS` in `src/components/hero-transcript.tsx` |
| Hold-to-talk words, positions, clean line | `FRAGMENTS` and `LINE` in `src/components/landing/hold-to-talk.tsx` |
| App mocks and their line | `LINE`, `SlackMock`, `CursorMock`, `MailMock` in `src/components/landing/lands-in-app.tsx` |
| Prompt Mode ramble and card | `RAMBLE` and `ROWS` in `src/components/landing/prompt-mode.tsx` |
| Faithful diff sentence and guard list | `TOKENS` and `GUARDED` in `src/components/landing/what-changed.tsx` |
| Plans and prices | `PLANS` in `src/components/landing/pricing.tsx` (keep them matching `docs/customer-profiles.md` §4) |
| Colors | `:root` in `src/app/globals.css` (the `--wf-*` tokens) |
| Fonts | `src/app/layout.tsx` |
| CTA link target | Every `href="/login"` in `src/app/page.tsx` (header, hero, closing, footer) |
| The kit's motion or moments | Do not edit `public/assets/`. The design gate fails if the kit files change. |
| Re-check the design | `npm run build`, then `node .agents/skills/design-taste-frontend/scripts/gate.mjs --start out/index.html --root out --kind software`, then `node .agents/skills/design-taste-frontend/scripts/gate.mjs out/index.html` |
