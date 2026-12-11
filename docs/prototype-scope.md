# WhisperFlow prototype scope

Md Misbahul Islam · 11 December 2026

## 1. Purpose

- A clickable WhisperFlow prototype that runs only in the browser and is deployed on Vercel. There is no backend: data stays in localStorage, audio comes from sample clips and payments are fake.
- It proves that our edge works from the user's point of view: Faithful Mode (clean-up that never changes meaning, with a 'What AI changed' view), Prompt Mode for AI tools, and privacy you can see.
- It is built with an AI coding tool in steps and deployed to Vercel after each step, so the live link always works.

## 2. How to log in

| Email | Password | Account | Use it to see |
|---|---|---|---|
| `demo@whisperflow.app` | `WhisperFlow2026!` | Free user | Weekly word meter, warnings and the limit, the trial and upgrade, checkout and billing. |
| `pro@whisperflow.app` | `WhisperFlow2026!` | Pro user who owns a team | Team admin: invites, roles, shared dictionary, members table and totals-only usage. |

Both accounts share one password. Each account keeps its own data in the browser. 'Reset demo data' in Judge tools brings both back to the starting state.

**Judge tools drawer.** Judge tools is a small drawer in the app shell. Without it, judges cannot reach the time-based and failure states.

| Button | What it shows |
|---|---|
| Jump to day 14 of the trial | The trial-end choice: pick a plan or drop to Free, with nothing deleted. |
| Go offline | Dictate offline, see 'offline, will retry', go back online and watch the entry retry into History. |
| Fail the next renewal | The failed-payment grace banner: Pro is kept while the card is retried. |
| Add 250 words | Each click adds 250 words. From the starting 1,200 of 2,000 words: 2nd click (1,700) shows the 80% warning, 3rd click (1,950) shows the 95% warning, 4th click (2,200) hits the limit and the soft landing. |
| Reset demo data | Brings both accounts back to the starting state. |

## 3. The numbers

| Bucket | Features | Share of 122 |
|---|---|---|
| Core (8 flows, must ship) | 65 | 53% |
| Stretch, working (10 batches) | 40 | 33% |
| Stretch, placeholder page only (batch K) | 4 | 3% |
| Not built | 13 | 11% |
| **Total** | **122** | **100%** |

```
Core (8 flows, must ship)                  ████████████████████████████████  65
Stretch, working (10 batches)              ████████████████████              40
Stretch, placeholder page only (batch K)   ██                                4
Not built                                  ██████                            13
```

- If only core ships, 65 of 122 features work.
- If everything ships, 105 features work, plus 4 placeholder pages.

## 4. Ground rules

| Rule | What it means |
|---|---|
| **Simulated** | The output is canned: a sample clip and its transcript, a fake system step (such as a permission tick) or a fake transaction. |
| **Real** | The logic actually runs in the browser: state, rules, search, diffs, maths and localStorage. |
| **Clips are canned** | Every sample clip has a raw transcript plus Light and Standard clean-ups, written in advance. 'Record' plays a clip, so judges see the same result every time. |
| **One real audio feature** | The microphone level bar in onboarding uses the real mic. If the browser blocks the mic, it falls back to a fake bar. |
| **Deploy after every step** | Deploy to Vercel after each step of the build order, so the live link always works. |
| **Core before stretch** | All 8 core flows ship first in a thin version (55 features). Then the 10 core features marked † are finished. Then stretch batches are added one by one, in the build order, only after core is deployed. If something has to be cut, cut stretch, never core. |
| **Placeholders are counted apart** | Batch K pages say 'Coming soon' and are not counted as working features. |

## 5. The 8 core flows (65 features)

Steps are the build order. Flow numbers are the flow names used in the feature list.

| Step | Flow | Feature IDs | What the judge can click | Mock data used | Simulated or real | Size |
|---|---|---|---|---|---|---|
| 1 | **1. Login and app shell** | PLT-01, ONB-01, NOT-01, SUP-01, ACC-01 (5) | Sign in with a demo account, or use the magic-link option to see 'check your inbox' and click the demo link. Land in the app. Use the left nav, toasts and the help guides linked from errors, send a contact form, and use the whole app by keyboard. | 2 fixed accounts (Free user; Pro user who owns a team), 4 short help guides, toast texts | Simulated: ONB-01 (fixed credentials and magic link), SUP-01 send. Real: shell, nav, toasts, keyboard and focus order, Judge tools | S |
| 2 | **3. Dictation, Faithful diff and edit** | CAP-01, CAP-02†, CAP-03, CAP-04, CAP-09, CAP-12, CAP-14, INS-01, INS-03, INS-04, OUT-01, OUT-02, OUT-03, OUT-04, SUP-03† (15) | Pick a target app (chat, email, code editor, AI chat), hold the hotkey or press Record, watch the overlay, see text inserted in the panel. Open 'What AI changed' to see raw vs cleaned with changes highlighted, toggle raw, edit and re-insert. Press Esc to cancel. Upload an audio file. Play the silent clip and nothing gets inserted. With no field focused, the text goes to History. | 7 clips (chat message, email, a sentence with 'not', numbers, date and money, code-ish message, silent clip, short one) each with raw, Light and Standard text; 4 mock target apps; 1 file-upload mapping | Simulated: CAP-09, CAP-12, CAP-14, INS-01, OUT-01, OUT-02, OUT-04 (canned text). Real: in-page hold and toggle hotkey with taps under 0.3 s ignored, draggable overlay that remembers its spot, Esc cancel, OUT-03 diff computed live, INS-03, INS-04, SUP-03 report saved | L |
| 3 | **5. History and recovery** | HIS-01, HIS-02, HIS-03, HIS-04†, HIS-06, CAP-07, PLT-04 (7) | Browse history, newest first, with app, time, words and mode. Search by words, app or date. Copy or re-insert. Use 'Go offline' to dictate, see 'offline, will retry', go back online, and watch the entry retry and land in History. Retry the seeded failed entry, re-run an entry as raw, clean or prompt, and delete one, several or all. | ~25 seed entries over 2 weeks: 1 'needs retry' and 1 'not inserted' (drives the banner) | Simulated: CAP-07 (a retry succeeds after a delay), HIS-04 (picks another canned version). Real: list, search, copy, delete, offline detection plus demo toggle | M |
| 4 | **4. Prompt Mode** | CMD-01, CMD-02, CMD-03, OUT-07, PRV-06 (5) | In the mock code editor, hold the Prompt hotkey. The first time, a consent card shows exactly what gets sent. Then a context chip appears (open file and selection), a ramble becomes a structured prompt (goal, context, constraints, steps) with @file tags and code terms in backticks, and you preview, edit and insert it. | 3 rambling clips with prompt outputs; a fake workspace of ~15 files (two with similar names, to show the 'pick the open one' rule); open file and selection for the context chip | Simulated: CMD-01, CMD-02, OUT-07 (canned). Real: CMD-03 matching of spoken names against the file list, PRV-06 consent shown once and saved | M |
| 5 | **7. Billing with mock transactions** | BIL-01, BIL-02, BIL-03, BIL-04†, BIL-05, BIL-06, BIL-08, BIL-10† (8) | Compare plans (monthly or annual), see the trial countdown, jump to day 14, check out with a test card: success, decline, or a 3-D Secure challenge. Fail the next renewal and see the grace banner. Cancel with a one-question survey, then reactivate. Refund the first payment. Open the billing portal with invoices and tax ID. Add team seats with prorated pricing. | Prices: Free 2,000 words a week, Pro $15 a month or $12 a month billed annually, Team $18 a seat (all hypotheses); 3 test card numbers; 3 seed invoices; 4 exit survey reasons | Simulated: BIL-02, BIL-04, BIL-05 (fake checkout, portal and renewal). Real: plan state machine, trial countdown, cancel and reactivate, refund rule (within 14 days), seat proration maths | L |
| 6 | **6. Settings** | SET-01, SET-02, SET-03, SET-04†, DIC-01, DIC-03†, PRV-01, PRV-03, PRV-04 (9) | Rebind hotkeys with a clash warning, pick a mic and simulate a disconnect, toggle sounds and overlay, set per-app rules, add dictionary words with a 'sounds like' hint and see them fixed in the next dictation, use snippet cues, check 'no training' (off by default), view a data receipt, add an app to the never-listen list and see recording blocked there. | Default hotkeys; mic list; 10 seed dictionary terms (e.g. kubectl, iOS); 3 snippets; default never-listen apps (password manager, banking); provider and region strings for receipts | Simulated: PRV-03 (canned receipt), SET-02 disconnect. Real: everything else, including dictionary and snippet replacement applied to the canned output | M |
| 7 | **2. Onboarding** | ONB-02, ONB-03, ONB-04, ONB-05, ONB-06† (5) | Answer 'What do you mostly write?' (sets the default mode and clean-up level), go through the permission steps with green ticks, test the mic on a live level bar, do the guided first dictation with its Faithful diff, and skip or 'install' the IDE extension. | Practice clip with a 'not' and a number; permission step texts | Simulated: ONB-03, ONB-05, ONB-06. Real: ONB-02 sets defaults, ONB-04 live mic level (fake bar if mic denied) | M |
| 8 | **8. Usage meter and team admin** | LIM-01, LIM-02, LIM-03, LIM-04, TEM-01, TEM-02, TEM-03, TEM-04†, TEM-05†, ADM-01, ADM-02 (11) | As the Free user, watch the weekly meter fill, see the 80% and 95% warnings, hit the limit: the current dictation still finishes, then you see the reset time and upgrade option, and paste-last still works. As the owner, create a team, invite by email or link, change roles, add shared terms, remove a member, and see totals-only usage and the members table. | Free user at 1,200 of 2,000 words; team of 6 with roles, seat status and last active; 5 shared terms; weekly team totals | Simulated: invite email (accepted with a demo button). Real: word counting from History, Monday reset in local time, warnings shown once each, soft landing, team roles and permissions, totals | L |

† = finished after the thin version of all 8 core flows ships: CAP-02, SUP-03, HIS-04, BIL-04, BIL-10, SET-04, DIC-03, ONB-06, TEM-04, TEM-05.

## 6. Stretch batches A to J (40 features) and placeholder batch K (4)

Added one by one, in step order, only after core is deployed.

| Step | Flow | Feature IDs | What the judge can click | Mock data used | Simulated or real | Size |
|---|---|---|---|---|---|---|
| 9 | **D. Privacy center** | PRV-02, PRV-05, PRV-07, PRV-08, PRV-09, CAP-06 (6) | Open one privacy page with every switch, read 'nothing kept in the cloud', see 'audio kept on this device for 7 days', export history as Markdown or CSV, go through delete account, sign out other devices, sign out with a warning that wipes local data. | 3 seed devices | Simulated: PRV-02, PRV-09, CAP-06, account deletion. Real: export download, local wipe on sign-out | M |
| 10 | **B. Smart output, insertion and reliability** | OUT-05, OUT-06, OUT-08, INS-02, INS-05, INS-06, CAP-08 (7) | Clip with 'new line, bullet' gets formatted. 'Tuesday, no wait, Thursday' becomes Thursday and the diff shows it. Tone per app. A terminal target gets 'typed as keystrokes'. A password field blocks insertion. Hold Shift to auto-send in the chat app. A long clip shows the 4:30 warning. | 4 extra clips with outputs; a terminal target; a password field in the mock panel | Simulated: OUT-05, OUT-06, OUT-08, CAP-08. Real: INS-02 routing, INS-05 block, INS-06 send | M |
| 11 | **A. Prompt and Command Mode extras** | CMD-04, CMD-05, CMD-06, CMD-07, CMD-08, INS-07 (6) | Turn the IDE extension off and see the prompt use only app name and selection. Pick and edit prompt templates. Select text, say 'make it friendlier', and see it replaced, then undo. Reply by voice to a message. See a confirm card before anything is sent. Undo the last insertion. | 3 command clips with before and after; 4 templates; 1 message to reply to | Simulated: CMD-06, CMD-07 outputs. Real: CMD-04 toggle, templates, confirm card, undo | M |
| 12 | **H. Integrations** | INT-02, INT-03 (2) | Say 'post this to #eng' or 'turn this into a ticket', review the confirm card, and see the result in a mock channel or a mock ticket. | Mock channel and ticket views | Simulated: both. Real: confirm card (from batch A) | S |
| 13 | **C. Personalization and language** | DIC-02, SET-05, HIS-05, CAP-10, CAP-11, ONB-07 (6) | Fix a word in History and get 'Add to dictionary?'. Switch US or UK spelling. Play a clip from History. A Bangla clip with translation off shows a notice. A Bangla or Hindi-English mix becomes English, with the original shown beside it. Paste a list of terms and see duplicates removed. | 2 mixed-language clips with original and English (canned); US and UK variants | Simulated: CAP-10, CAP-11, SET-05 text. Real: DIC-02 prompt, audio playback, ONB-07 paste and dedupe | M |
| 14 | **F. Plan changes** | BIL-07, BIL-11, BIL-12, LIM-06 (4) | Upgrade now with a prorated preview, or downgrade at period end. Pick a country to see the tax line and VAT reverse-charge. See the regional price (about $6). Read the Pro fair-use note. | Tax rates for 4 countries; regional country list | Simulated: tax rates. Real: proration and plan-change maths | M |
| 15 | **J. Admin extras** | ADM-03, ADM-05 (2) | As admin, lock training off, set max history retention and block apps for everyone, and see member settings locked. Open the internal support console, look up a user, extend a trial, issue a refund. | 5 seed users for the console | Simulated: console data. Real: policies that lock member settings | M |
| 16 | **I. Accessibility extras** | ACC-02, ACC-03 (2) | Overlay states are announced to screen readers. Turn on a larger overlay and reduced motion. A clip with 'scratch that' removes the last sentence, and 'stop' ends hands-free mode. | 1 clip with 'scratch that' | Simulated: ACC-03. Real: ACC-02 | S |
| 17 | **E. Support and status** | SUP-02, SUP-04 (2) | Preview the diagnostics bundle (no text or audio) and send it. Read the changelog and status page, and toggle a provider outage to see the 'audio kept, will retry' banner. | 5 changelog entries, status components | Simulated: both | S |
| 18 | **G. Notifications** | NOT-02, NOT-03, NOT-04 (3) | Open a mock outbox with the welcome, trial-ending, payment-failed, receipt and plan-changed emails, plus the day-11 trial summary. Turn email and toast types on or off (billing stays on). | 6 email templates; summary numbers computed from History | Simulated: emails. Real: toggles, summary numbers | S |
| 19 | **K. Platform placeholders** | PLT-02, PLT-07, PLT-08, PLT-09 (4) | Mac helper download page with a menu-bar mock, Windows waitlist, Chrome extension page, iPhone waitlist. Each is clearly labelled 'Coming soon'. | Waitlist form | Placeholder (not counted as working) | S |

## 7. Where to click (for the reviewer)

| Flow | Where it is in the app | What to try in 30 seconds |
|---|---|---|
| Login and app shell | Sign-in page; left nav; Help; Judge tools drawer | Sign in as pro@whisperflow.app, open Help from an error toast, then Tab through the nav without a mouse. |
| Onboarding | Runs after first sign-in; re-run from Settings > Health check | Pick 'code prompts', watch the green ticks, speak to see the live mic bar, run the practice dictation. |
| Dictation and Faithful diff | Dictate (home page) with the target-app panel | Play the clip with 'not' and a number, open 'What AI changed', toggle raw, edit, press Esc on the next one. |
| Prompt Mode | Dictate > target 'Code editor' > Prompt hotkey | Accept the consent card, play a ramble, check the @file tag and the context chip, insert. |
| History and recovery | History | Search 'invoice', retry the 'needs retry' entry, use Judge tools > Go offline and dictate once. |
| Settings | Settings (tabs: Hotkeys, Mic, App, Rules, Dictionary, Privacy) | Add 'kubectl' with 'cube cuttle', dictate again, then add an app to the never-listen list and try it. |
| Billing | Account > Plan and billing | As demo@, start checkout with the decline card, then the success card, then cancel and reactivate. |
| Usage meter and team admin | Meter in the top bar; Team page (pro@ account) | Click Judge tools > Add 250 words until you see the 80% and 95% warnings and the limit, then as pro@ invite a teammate and change a role. |
| Stretch: Privacy center | Settings > Privacy center | Export history as CSV, then sign out and read the local-wipe warning. |
| Stretch: Smart output | Dictate | Play 'Tuesday, no wait, Thursday' and see the diff; try inserting into the password field. |
| Stretch: Command Mode, integrations | Dictate > select text in the panel | Say 'make it friendlier', undo, then 'post this to #eng' and confirm. |
| Stretch: Language | Dictate > Bangla clip; History | Play the Bangla-English clip and compare original and English. |
| Stretch: Plans, admin, support, emails | Plan and billing; Team > Policies; Status; Outbox | Change country to see tax, lock training off for the team, toggle an outage banner. |
| Placeholders | Download page | See Mac, Windows, Chrome and iPhone pages marked 'Coming soon'. |

## 8. Not built (13 features)

These are in the feature list but need a real server, native code or infrastructure.

| ID | Feature | Why it is not in the prototype |
|---|---|---|
| CAP-05 | Fast cloud transcription | Needs a real speech-to-text API and a server. The prototype uses canned clips. |
| CAP-13 | Offline local model | Needs an on-device speech model. |
| BIL-09 | Plans and entitlements service | A server source of truth fed by Stripe webhooks. The prototype keeps plan state in the browser. |
| LIM-05 | Server-side enforcement | Needs a server. The prototype counts words in the browser. |
| ADM-04 | Product analytics (no content) | Needs a hosted analytics tool and has nothing for a user to click. |
| HIS-07 | Sync history across devices | Needs an encrypted sync server and a second device. |
| SET-06 | Settings follow your account | Needs account sync on a server. |
| PLT-03 | Safe auto-update | A native desktop updater. |
| PLT-05 | Crash and error reporting | Needs a reporting service and is invisible to users. |
| PLT-06 | Resource budget | A native performance target with nothing to show in a browser. |
| INT-01 | JetBrains extension | A native IDE plugin. |
| INT-04 | MCP server for dictations | Needs a running server for AI tools to call. |
| PRV-10 | SSO and SCIM | Needs a real identity provider. |
