# WhisperFlow system architecture

Md Misbahul Islam, CEO · 12 December 2026

Built only from our approved feature list, roadmap, customer profiles and prototype scope. Mac first, Windows around week 28, engineers first. Team: 4 full-stack engineers and 1 QA, no designer.

**How to read this.** **[Doc]** means it comes from our approved docs. **[Plan]** means it is my design choice, with the reason given. Phases: MVP is weeks 1 to 12, v1 is weeks 13 to 28, Later is after week 28 (roadmap).

## 1. How WhisperFlow fits together

![System context](architecture/system-context.svg)

Colour code: navy = MVP, orange = v1, grey dashed = Later. The orange dashed line is the privacy boundary: audio and text are stored only inside it.

### Five design decisions

1. **One backend, not microservices** [Plan]. One Node / TypeScript service on AWS ECS Fargate, split into modules (relay, guard, auth, billing, limits, teams, sync, email, support). Why: 4 engineers, one deploy, one language shared with the web app, helper and extension, and no calls between services to break.
2. **Buy everything that is not our edge** [Doc + Plan]. Cognito, RDS Postgres, Stripe, SES, Sentry, PostHog, Deepgram and Claude on Bedrock are managed. Why: there is no DevOps person, and the feature list sizes assume we buy, not build. We only build Faithful Mode, Prompt Mode and the helper.
3. **Audio and text never rest in the cloud** [Doc]. They pass through the backend in memory and are dropped. History and audio live encrypted on the device; providers are on zero-retention, no-training terms (PRV-01, PRV-02, PRV-05). Why: privacy is a P0 promise.
4. **Meaning guard on the server, after the LLM** [Plan]. The model cleans up, then our rule check compares negations, numbers, dates, money and names, and falls back to the raw text if any changed. Why: one place to test against the 300-sentence set, and fixes ship without a helper update.
5. **Entitlements decide, the server enforces** [Doc]. One plans table fed by Stripe webhooks is the only truth for what a user can do; limits are checked on the server before each dictation (BIL-09, LIM-05). Why: stale webhooks and edited apps are the classic billing bugs.

### Traceability check

- **122 of 122 features have a home**, each in exactly one component (section 4). No feature is left without one.
- **Components with no feature (gaps):**
  - **Cloud operations.** Uptime alerts, backups, secrets and logs on AWS. Real work with no feature or size.
  - **Release pipeline and code signing.** Sign and notarize the Mac helper, publish the IDE extension. PLT-03 covers updates only.
  - **Speech and LLM cost tracking.** The roadmap says cost per word decides if Free is affordable; no feature measures it.
- **Tension:** CAP-14 wants an interrupted upload to resume, but nothing may rest in the cloud. So the browser resends from its last sent chunk [Plan].

## 2. The dictation flow, step by step

One hold-to-talk dictation on the Mac helper, from key press to text in the app. Prompt Mode follows the same path, with IDE context added at step 4 and the prompt step at step 9.

![Dictation flow](architecture/dictation-flow.svg)

| Step | From | To | What happens | Feature IDs |
|---|---|---|---|---|
| 1 | User | Mac helper | Holds the hotkey | CAP-01 |
| 2 | Mac helper | Backend (one service) | Not a never-listen app, so ask to start: plan and limit OK? | PRV-04, LIM-05 (v1) |
| 3 | Mac helper | On-device store | Saves encrypted audio while recording | CAP-06 |
| 4 | Mac helper | Backend (one service) | Streams audio over a secure WebSocket | CAP-05 |
| 5 | Backend (one service) | Deepgram | Relays audio with dictionary hints | DIC-01 |
| 6 | User | Mac helper | Releases the hotkey: the clock starts | CAP-05 |
| 7 | Deepgram | Backend (one service) | Final transcript | CAP-05 |
| 8 | Backend (one service) | Backend (one service) | Drops silence and known junk text | CAP-09 |
| 9 | Backend (one service) | Claude on Bedrock | Raw text in, cleaned text out | OUT-01 |
| 10 | Backend (one service) | Backend (one service) | Meaning guard: changed? use raw | OUT-02 |
| 11 | Backend (one service) | Mac helper | Raw + clean + receipt; counts words; keeps nothing | PRV-02, LIM-01 (v1) |
| 12 | Mac helper | Target app | Password field? block. No field? to History. Else insert once | INS-05, INS-04, INS-01 |
| 13 | Mac helper | On-device store | Saves history entry; audio kept 7 days | HIS-01, CAP-06 |

**Latency path (steps 6 to 12).** Final transcript after release 0.4 s + Clean-up and meaning guard 0.8 s + Return and insert 0.3 s = 1.5 s. Target from CAP-05: text ready within 1.5 s of release for a 30 s dictation (p50) [Doc]. The split is our budget to test in week 1 [Plan].

### Failure paths

|  | Failure | Where | What happens |
|---|---|---|---|
| A | Offline, or the speech provider is down | Steps 4 to 7 | Audio is already safe on the device (CAP-06). The overlay says "offline, will retry" (PLT-04). MVP: retry from History (HIS-04). v1: automatic retry queue with backoff (CAP-07), backup speech vendor (CAP-05), outage banner (SUP-04). A late result goes to History, never into the app the user has moved to. Later: offline local model (CAP-13). |
| B | The LLM is slow or down | Step 9 | After a time-out, return the raw transcript, labelled raw; the user can reprocess it later from History (HIS-04) [Plan]. |
| C | The meaning guard trips | Step 10 | Use the raw text (OUT-02). The "What AI changed" view shows why (OUT-03). |
| D | Weekly limit reached (v1) | Step 2 | The current dictation always finishes and inserts. The next one shows the reset time and an upgrade option. History and paste-last still work (LIM-04, INS-03). |
| E | Silence, or nowhere to paste | Steps 8, 12 | Silence inserts nothing (CAP-09). No text field: the text goes to History with a Copy toast (INS-04). |
|  | Payment failed | not in this flow | Pro is kept for 7 days while Stripe retries the card (BIL-05). See section 3. |

## 3. Data and privacy map, and the plans and limits flow

### What is stored where, for how long, and who can see it

| Data | Where it lives | How long | Who can see it | Feature IDs |
|---|---|---|---|---|
| Audio | Device only, encrypted. In flight: helper to backend to Deepgram, memory only | 7 days by default, or until deleted; wiped at sign-out | The user | CAP-06, PRV-02, PRV-05 |
| Dictated text and history | Device only, encrypted. In flight: backend and Bedrock, memory only | Until the user deletes it; wiped at sign-out | The user | HIS-01, HIS-06, PRV-05 |
| IDE and screen context | Sent only while the hotkey is held, after consent; never stored | Not kept | The user (shown before sending) | CMD-02, PRV-06 |
| Personal dictionary, snippets, settings | Device in MVP; account copy in Postgres from v1 | Until deleted | The user | DIC-01, DIC-03, SET-06 |
| Account (email, sign-in, devices) | Cognito and Postgres | Until account deletion; gone within 30 days after | The user; our support console | ONB-01, PRV-07, PRV-09 |
| Plan, trial, subscription state | Postgres (entitlements); card data only at Stripe | Life of the account; invoices as tax law needs [Plan] | The user; team owner and admins; support | BIL-09, BIL-02 |
| Weekly word counts | Postgres, counts only | Life of the account [Plan] | The user; support | LIM-01, LIM-05 |
| Team, roles, shared terms, totals | Postgres | Until the team is deleted [Plan] | Owner and admins see totals, never text | TEM-03, TEM-04, ADM-01 |
| Errors, diagnostics, reports, events | Sentry, PostHog, Postgres; no text or audio | Vendor default retention [Plan] | Our team | PLT-05, SUP-02, SUP-03, ADM-04 |

### Privacy boundary: what never leaves the device or the user's control

- Audio and dictated text are never stored in the cloud, and never used for training unless the user opts in (PRV-01, PRV-02).
- History, audio files and the encryption key never leave the device (PRV-05). Cross-device sync is Later and end-to-end encrypted (HIS-07).
- Password fields: the helper never types into them (INS-05). Never-listen apps: no recording, context or insertion (PRV-04).
- Server logs, error reports and analytics carry no dictated text (PRV-02, PLT-05, ADM-04).

### Plans, billing and limits

![Plans and limits flow](architecture/plans-and-limits.svg)

The entitlements table (BIL-09) is the one source of truth for what a user can do. Stripe webhooks feed it; the voice relay, team seats and the apps read it. Limits are checked on the server before each dictation (LIM-05).

### Third-party services: who else touches data, and why we chose them

| Service | Used for | Phase | Why |
|---|---|---|---|
| Deepgram | Speech to text | MVP | [Plan] Built for fast streaming. Terms and speed checked in week 1. |
| Second speech vendor | Backup speech to text | v1 | [Doc] CAP-05 adds a backup provider in v1; picked then. |
| Claude on Amazon Bedrock | Clean-up, Prompt Mode | MVP | [Plan] Stays in our AWS account; terms checked in week 1. |
| Amazon Cognito | Sign-in | MVP | [Plan] Hosted auth on the same cloud, as the sizes assume. |
| Stripe | Checkout, portal, tax | v1 | [Doc] Named in BIL-02, BIL-04, BIL-11. Holds all card data. |
| Amazon SES | Emails | MVP | [Plan] Same AWS account, no new vendor. Sign-in emails in MVP. |
| Sentry | Error reports | MVP | [Plan] One tool for web app, helper and backend; text scrubbed. |
| PostHog | Product events | MVP | [Plan] Hosted funnels and retention (ADM-04); events only. |
| Slack, Linear, company SSO | Actions, sign-in | Later | [Doc] INT-02, INT-03 and PRV-10 are Later. |

## 4. Components: what each does, who owns it, and the main risk

| Component | What it does | Tech / vendor | Phase | Feature IDs it serves | Owner lane | Main risk |
|---|---|---|---|---|---|---|
| Mac desktop helper | Hotkeys, recording, overlay, insertion into any app, password and never-listen checks. | Electron shell on the web code + small Swift module [Plan: one codebase] | MVP, v1, Later | PLT-02, PLT-03, PLT-04, PLT-06, CAP-01, CAP-02, CAP-03, CAP-04, CAP-08, INS-01, INS-02, INS-03, INS-05, INS-06, INS-07, SET-01, SET-02, SET-03, ONB-03, ONB-04, PRV-04, CMD-04, CMD-08, ACC-02, ACC-03 | E1 (+E2, E3, E4) | Mac permissions or Secure Input block hotkey or paste; 250 MB RAM budget. |
| Windows desktop helper | The same helper on Windows, around week 28. | Same Electron shell + small Windows module [Plan: reuses Mac work] | v1 | PLT-07 | E1 | Apps run as Administrator; one QA for Windows, billing and Team. |
| Web app | Account, onboarding, history view, settings, billing, team admin; dictate without the helper. | React / Next.js [Doc] on AWS behind CloudFront [Plan: one cloud] | MVP, v1 | PLT-01, ONB-02, ONB-05, ONB-06, CAP-12, CAP-14, SET-04, SET-05, NOT-01, ACC-01, PRV-08, SUP-01, SUP-04 | E4 (+E2, E3) | History is on the device, so its view runs inside the helper. |
| IDE extension | Sends open file, selection and symbols only while the hotkey is held. | VS Code extension, also runs in Cursor [Plan: one build for both] | MVP, v1, Later | CMD-02, CMD-03, INT-01 | E3 | The Prompt Mode chain uses all 10 MVP weeks, no slack. |
| On-device store | Encrypted history, audio buffer (7 days), retry queue; wiped at sign-out. | Encrypted local database, key in the Keychain [Plan: OS-managed key] | MVP, v1, Later | CAP-06, CAP-07, PRV-05, HIS-01, HIS-02, HIS-03, HIS-04, HIS-05, HIS-06, HIS-07, INS-04 | E4 (+E1, E2) | Lost key means lost history; 10,000 entries must load fast. |
| Voice relay | Takes the audio stream, checks the plan, gets the transcript, drops junk. Keeps nothing. | WebSocket in the backend; Deepgram [Plan: built for fast streaming] | MVP, v1 | CAP-05, CAP-09, CAP-10, PRV-02, PRV-03 | E2 (+E3, E4) | 1.5 s target and zero retention depend on the vendor; week 1. |
| Clean-up and meaning guard | LLM clean-up, then a rule check on negations, numbers, dates, money, names. | Claude on Bedrock [Plan: stays in our AWS] + our rule check [Plan: one tested place] | MVP, v1, Later | OUT-01, OUT-02, OUT-03, OUT-04, OUT-05, OUT-06, OUT-07, OUT-08, CAP-11 | E2 | Grows from M to L if the model breaks meaning more than rules catch. |
| Prompt and Command Mode | Ramble to structured prompt; voice edits on selected text; asks consent first. | Same Claude model on Bedrock [Plan: one LLM vendor] | MVP, v1, Later | CMD-01, CMD-05, CMD-06, CMD-07, PRV-06 | E3 | The model adds requirements the user never said. |
| Auth and accounts | Email-link or Google sign-in, devices, training opt-in, delete or export. | Amazon Cognito [Plan: hosted auth, all on AWS] + users in RDS Postgres | MVP, v1, Later | ONB-01, PRV-01, PRV-07, PRV-09, PRV-10 | E3 (+E4) | Email-link edge cases need custom Cognito work. |
| Plans, entitlements and billing | Single truth for what each user can do, fed by Stripe; trial, grace, seats, tax. | Stripe checkout, portal, Tax [Doc]; entitlements in Postgres [Plan] | v1, Later | BIL-01, BIL-02, BIL-03, BIL-04, BIL-05, BIL-06, BIL-07, BIL-08, BIL-09, BIL-10, BIL-11, BIL-12 | E4 | Duplicate or out-of-order webhooks leave a stale plan. |
| Usage limits | Weekly word counter on the server, 80% and 95% notices, soft landing. | Counters in Postgres, checked by the relay [Plan: one place to enforce] | v1 | LIM-01, LIM-02, LIM-03, LIM-04, LIM-05, LIM-06 | E2 | Free limit untested; cost per word decides if Free pays. |
| Teams and seats | Teams, invites, roles, leaving, members table, totals-only usage, policies. | Tables in Postgres; invite emails via SES [Plan] | v1, Later | TEM-01, TEM-02, TEM-03, TEM-05, ADM-01, ADM-02, ADM-03 | E3 (+E2) | One QA tests billing and Team in the same weeks. |
| Dictionary and settings sync | Dictionary and snippets (device in MVP), synced from v1; shared team terms. | Tables in Postgres; never history [Doc] | MVP, v1, Later | DIC-01, DIC-02, DIC-03, SET-06, TEM-04, ONB-07 | E3 (+E1) | Edits on two devices clash; last write wins [Plan]. |
| Notifications and email | Account emails, weekly value summary, email settings. | Amazon SES [Plan: same AWS account, no new vendor] | v1 | NOT-02, NOT-03, NOT-04 | E2 (+E4) | Payment-failed email lands in spam; grace is missed. |
| Support, diagnostics and analytics | Error reports, diagnostics, meaning reports, events, support console. No content. | Sentry [Plan: web, helper, backend in one]; PostHog [Plan: hosted funnels] | MVP, v1 | PLT-05, SUP-02, SUP-03, ADM-04, ADM-05 | E2 (+E4, E1) | Dictated text slips into a report; QA scans payloads. |
| Later pieces | Browser extension, iPhone keyboard, offline model, local MCP server, Slack, Linear. | Chrome, iOS, on-device model, Slack and Linear APIs [Plan] | Later | PLT-08, PLT-09, CAP-13, INT-04, INT-02, INT-03 | Later | Re-planned after week 28 with real usage data. |

Phase = the phases its features ship in, from the feature list. Owner lane = the roadmap lane that builds most of its features; others in brackets.

### What the prototype fakes vs what is real in the product

| Area | Prototype (browser only, Vercel) | Real product |
|---|---|---|
| Speech | Canned clips; only the mic level bar is real | Deepgram via our voice relay (CAP-05) |
| Clean-up, guard | Prewritten versions; the diff runs for real | Claude on Bedrock + rule check (OUT-01, OUT-02) |
| Insertion | Mock target-app panel | Mac helper types into real apps (INS-01) |
| Storage | Browser localStorage | Encrypted device store + Postgres |
| Sign-in | Two demo accounts, fake magic link | Amazon Cognito (ONB-01) |
| Billing, limits | Fake transactions, counts in the browser | Stripe, entitlements, server limits (BIL-09, LIM-05) |
| Failures | Judge tools: offline, fail renewal, add words | Real network checks, Stripe retries |
| Email, errors, events | Mock outbox; the rest not built | SES, Sentry, PostHog (PLT-05, ADM-04) |

