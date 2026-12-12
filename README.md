# WhisperFlow prototype

A frontend-only, clickable prototype of WhisperFlow, AI voice dictation for developers and PMs.
Built by Md Misbahul Islam as a PM take-home, from `docs/prototype-scope.md` and `docs/feature-list.md`.

Live URL: https://whisperflow-prototype.vercel.app/

## How to run

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static export into out/
```

Stop `npm run dev` before you run `npm run build`. Both write to `.next/`, and building while dev is running breaks the dev server.

## Demo logins

Both accounts use the password `WhisperFlow2026!`. Each keeps its own data in your browser.

| Email | Account | Use it to see |
|---|---|---|
| `demo@whisperflow.app` | Free user | The weekly word meter, warnings and the limit, the trial and upgrade, checkout and billing. |
| `pro@whisperflow.app` | Pro user who owns a team | Team admin: invites, roles, shared dictionary, members table and totals-only usage. |

## Judge tools

A drawer at the bottom left of the app. It reaches the time-based and failure states.

| Button | What it does |
|---|---|
| Jump to day 14 of the trial | Shows the trial-end choice: pick a plan or drop to Free, with nothing deleted. |
| Go offline | Dictate offline, see "offline, will retry", go back online and watch the entry retry into History. |
| Fail the next renewal | Shows the failed-payment grace banner: Pro is kept while the card is retried. |
| Add 250 words | From 1,200 of 2,000: the 2nd click shows the 80% warning, the 3rd the 95% warning, the 4th the limit. |
| Reset demo data | Brings both accounts back to the starting state. |

The drawer also links to the reviewer guide and the internal support console.

## Where to click

The full guide is in the app at [/guide](http://localhost:3000/guide), also linked from the sign-in page ("New here? See where to click") and from Judge tools.

| Flow | Try in 30 seconds |
|---|---|
| Login and app shell | Sign in as pro@, open Help from an error toast, Tab through the nav. |
| Onboarding | Pick Code prompts, watch the ticks, speak to see the live mic bar. |
| Dictation and Faithful diff | Play the clip with "not" and a number, open What AI changed, toggle Raw. |
| Prompt Mode | Target Code editor, hold Alt+P, accept consent, check the @file tag. |
| History and recovery | Search "invoice", retry the Needs retry entry, go offline and dictate. |
| Settings | Add kubectl with "cube cuttle", dictate again, add a never-listen app. |
| Billing | As demo@, check out with the decline card, then success, cancel, reactivate. |
| Usage meter and team admin | Add 250 words up to the limit; as pro@ invite a teammate, change a role. |
| Stretch flows | Privacy center, smart output, integrations, Bangla clip, tax, policies, status, outbox. |
| Placeholders | Get the apps: Mac, Windows, Chrome and iPhone pages marked Coming soon. |

## What works

| Bucket | In the scope | In this build |
|---|---|---|
| Core (8 flows) | 65 | 65 |
| Stretch, working | 40 | 34 |
| Stretch, placeholder pages | 4 | 4 pages, not counted as working |
| Not built by design | 13 | 13 |
| **Total** | **122** | 99 working, 4 placeholders, 19 not built |

The 6 stretch features short are step 13, Command Mode extras (CMD-04 to CMD-08 and INS-07), which was not built. Voice commands that post to chat or create a ticket do work. Every ID with its step and status: [docs/build-progress.md](docs/build-progress.md).

## What is simulated and what is real

- **Simulated:** the output is canned. Record plays a sample clip with a raw transcript and Light and Standard clean-ups written in advance, so you see the same result every time. System steps (permission ticks, the IDE extension install) and transactions (test-mode checkout, renewals, refunds, emails) are fake. No money moves and nothing is sent.
- **Real:** the logic runs in your browser: state, rules, search, diffs, maths and localStorage.
- **One real audio feature:** the microphone level bar in onboarding uses your real mic. If the browser blocks it, a sample bar is shown instead.

## Not built

These need a real server, native code or infrastructure.

| ID | Feature | Why |
|---|---|---|
| CAP-05 | Fast cloud transcription | Needs a speech-to-text API and a server. |
| CAP-13 | Offline local model | Needs an on-device speech model. |
| BIL-09 | Plans and entitlements service | A server source of truth fed by payment webhooks. |
| LIM-05 | Server-side enforcement | Needs a server; words are counted in the browser. |
| ADM-04 | Product analytics (no content) | Needs a hosted analytics tool; nothing to click. |
| HIS-07 | Sync history across devices | Needs an encrypted sync server and a second device. |
| SET-06 | Settings follow your account | Needs account sync on a server. |
| PLT-03 | Safe auto-update | A native desktop updater. |
| PLT-05 | Crash and error reporting | Needs a reporting service; invisible to users. |
| PLT-06 | Resource budget | A native performance target; nothing to show in a browser. |
| INT-01 | JetBrains extension | A native IDE plugin. |
| INT-04 | MCP server for dictations | Needs a running server for AI tools to call. |
| PRV-10 | SSO and SCIM | Needs a real identity provider. |

## Stack

Next.js 15 (App Router, static export), React 19, TypeScript, Tailwind CSS v4, shadcn components on Base UI, zustand (saved to localStorage), Framer Motion, sonner for toasts. No backend.

## 5 bets

1. Engineers who prompt AI coding agents come first; founders and PMs follow.
2. Trust is the product: a meaning guard, and users see what AI changed.
3. Prompt Mode turns a spoken ramble into a structured prompt.
4. Mac first, with a web app and a thin desktop helper; Windows around month 6.
5. Private by default: no training without opt-in, nothing kept in the cloud.
