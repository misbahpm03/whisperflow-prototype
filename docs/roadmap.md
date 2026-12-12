# WhisperFlow roadmap

Md Misbahul Islam, CEO · 12 December 2026 · Week 1 starts Wednesday 16 Dec 2026

**How to read this.** **[Doc]** means it comes straight from our approved docs (feature list, customer profiles, prototype scope). **[Plan]** means it is my planning judgment. Sizes use the feature list midpoints: S = 0.5, M = 1.5, L = 3.5 engineer-weeks. Team: 4 full-stack engineers (E1 to E4) and 1 QA, no designer.

## 1. The answer in one page

| | |
|---|---|
| **What ships when** | MVP Core by week 10 (23 Feb 2027): private beta for about 10 design-partner startups on Mac. MVP Next by week 12 (9 Mar 2027). Paid launch on Mac with Team by week 20 (4 May 2027). Windows public and v1 done by week 28 (29 Jun 2027). Later after that. **[Plan]** |
| **Why this order** | Engineers first, founders and PMs next, second-language professionals after Windows. **[Doc]** |
| **The capacity gap** | The feature list says MVP needs 39 engineer-weeks and the team has about 32. **[Doc]** We split MVP: Core (32) in weeks 1 to 10 and Next (7) in weeks 11 to 12. v1 moves to weeks 13 to 28. **[Plan]** |
| **If we run late** | The smallest v1 P1 items slip first, in the order in section 7. P0 never drops; it moves. **[Doc rule, Plan order]** |

### Why this order

| Step | Why | Source |
|---|---|---|
| **Engineers first** | They are the wedge ("Talk to your agents"), where free tools fail most. So MVP is Mac helper, insertion into terminals and IDEs, Faithful Mode and Prompt Mode. | [Doc] |
| **Trust before growth** | Meaning guard (OUT-02), the diff (OUT-03) and the audio safety buffer (CAP-06) sit in MVP Core because trust is the main churn driver. | [Doc] |
| **Founders next** | Engineers invite teammates, then the founder pays for Team. Team and billing only exist from v1, so v1 is built around them. | [Doc] |
| **Windows, then S3** | The Windows helper ships around month 6, before we target second-language professionals. Mixed-language (CAP-11) and regional pricing (BIL-12) wait in Later. | [Doc] |

## 2. Timeline

| Week | Date (end of week) | Milestone | Source |
|---|---|---|---|
| 3 | 5 Jan 2027 | **QA test sets ready.** QA has the three fixed test sets (fidelity, code phrases, insertion matrix) running on every build. | [Doc] |
| 10 | 23 Feb 2027 | **Private beta opens.** MVP Core done. Free private beta opens to about 10 design-partner startups, Mac only. | [Doc phase, Plan week] |
| 12 | 9 Mar 2027 | **MVP done, Test 2 read.** MVP Next done. All 42 MVP P0 features live. Read validation Test 2. | [Plan] |
| 20 | 4 May 2027 | **Paid launch on Mac + Team.** Billing, limits and Team P0 done. Public paid launch on Mac. Offer Team to design partners (Test 3 starts). Windows beta starts. | [Plan] |
| 25 | 8 Jun 2027 | **Test 3 read.** Test 3 result is in (30 days after the Team offer). | [Plan] |
| 28 | 29 Jun 2027 | **Windows public, v1 done.** Windows helper (PLT-07) public, around month 6.5. All v1 P0 live. S3 targeting can start. | [Plan] |

```
Week       1   5    10 13     20    26 | 29+
MVP Core   ##########                  |
MVP Next             ##                |
v1                     ================|
Later                                  | ====>
```

Each engineer lane, week by week (blocks of features; full lists in section 3):

| Lane | MVP Core (weeks 1 to 10) | MVP Next (weeks 11 to 12) | v1 (weeks 13 to 28) |
|---|---|---|---|
| **Engineer 1: desktop helper and insertion** | Mac helper (wk 2 to 5): PLT-02; Hotkey + insert (wk 6 to 10): CAP-01, INS-01, INS-02 | Next (wk 11 to 12): PLT-03, CAP-04, SET-02 | P0 carry-overs (wk 13 to 16): CAP-02, ONB-04, SET-03, SUP-02, CAP-07; Windows helper (wk 16 to 19): PLT-07; P1 items (wk 20 to 25): SET-06, PLT-06, INS-06, CMD-04, ACC-02, CAP-08 |
| **Engineer 2: speech pipeline, Faithful Mode, then limits** | Speech + meaning guard (wk 1 to 5): CAP-05, OUT-01, OUT-02; Diff (wk 5 to 6): OUT-03; Safety (wk 7 to 9): SET-01, INS-05, PLT-05, INS-03 | Next (wk 11 to 12): PLT-04, CAP-09, PRV-04, SUP-03 | Output (wk 13 to 14): OUT-04, OUT-07; Usage limits (wk 15 to 18): LIM-01, LIM-02, LIM-03, LIM-04, LIM-05; P1 items (wk 18 to 25): SET-04, OUT-05, OUT-06, SET-05, CAP-10, CAP-14, LIM-06, NOT-03, HIS-02, NOT-04, ADM-02 |
| **Engineer 3: Prompt Mode, IDE extension, then Team** | Privacy, dict (wk 1 to 3): PRV-01, DIC-01, PRV-02, ONB-01; Prompt Mode + IDE ext (wk 5 to 10): CMD-01, CMD-02, PRV-06 | Setup (wk 11 to 12): ONB-03, ONB-06 | Tags (wk 13 to 14): CMD-03; Team (wk 14 to 18): TEM-01, TEM-02, TEM-03, TEM-04; Command Mode (wk 18 to 22): CMD-05, CMD-06; P0 + P1 (wk 22 to 26): ONB-02, DIC-03, ADM-01, TEM-05 |
| **Engineer 4: web app and history, then billing** | Web (wk 1 to 2): PLT-01; Storage + History (wk 2 to 5): PRV-05, CAP-06, HIS-01; Recovery, first run (wk 6 to 9): HIS-03, HIS-04, HIS-06, INS-04, CAP-03, NOT-01, ONB-05 | Next (wk 11 to 12): SUP-01, ADM-04, CAP-12 | Billing (wk 13 to 17): BIL-09, BIL-01, BIL-02, BIL-03, NOT-02, BIL-05, BIL-04, BIL-06; Seats, data (wk 18 to 20): BIL-10, PRV-03, PRV-07; P1 items (wk 20 to 26): BIL-07, BIL-08, BIL-11, PRV-08, PRV-09, ACC-01, ADM-05, SUP-04 |
| **QA (1 person)** | Build 3 test sets (wk 1 to 3) ; Run sets every build + exploratory (wk 4 to 10) | Beta triage (wk 11 to 12) | Billing test cards, limits, Team (wk 13 to 20) ; Windows: full suite + elevated apps (wk 21 to 26) ; Release regression (wk 27 to 28) |

Lane plan, block weeks and QA weeks are **[Plan]**. QA's three test sets in weeks 1 to 3 are **[Doc]**. Each lane carries about 8 engineer-weeks per 10 weeks; the rest is the 20% for bugs, reviews and QA fixes **[Doc]**. v1 work ends by week 26; weeks 26 to 28 are buffer and release. **[Plan]**

## 3. Phases

| Phase | Weeks | Goal | Key features | Features / eng-weeks | Who | ICP served | Exit check |
|---|---|---|---|---|---|---|---|
| **MVP Core** | Week 1 to 10 | Engineers can dictate and prompt AI tools in any Mac app, and trust the result. | PLT-01, PLT-02, CAP-01, CAP-05, CAP-06, INS-01, INS-02, OUT-01, OUT-02, OUT-03, CMD-01, CMD-02, HIS-01, DIC-01, PRV-01, PRV-02 | 30 / 32 | E1 to E4 (4 lanes). QA builds and runs the three test sets. | S1 engineers who prompt AI agents, on Mac (Stage 1, months 0 to 4) | Private beta opens to about 10 design-partner startups. Gate: Core passes the three QA test sets. [Doc (beta size, test sets)] |
| **MVP Next** | Week 11 to 12 | Finish the other 12 MVP P0 features while the beta runs. | PLT-03, CAP-04, SET-02, PLT-04, CAP-09, PRV-04, SUP-03, ONB-03, ONB-06, SUP-01, ADM-04, CAP-12 | 12 / 7 | E1 to E4. QA triages beta bugs. | S1 engineers in the beta | Test 2: meaning flips are a top-3 churn reason, and trust goes up 1 point on a 5-point scale with the diff (10 users). [Doc (Test 2)] |
| **v1** | Week 13 to 28 | Paid launch, Team plan and Windows, so founders can buy for their team. | BIL-09, BIL-02, BIL-03, BIL-10, LIM-01, LIM-05, TEM-01, TEM-02, TEM-04, CMD-03, CMD-06, OUT-07, CAP-07, PLT-07 | 60 / 53 | E1 Windows, E2 output and limits, E3 Prompt Mode and Team, E4 billing and web. QA owns billing and Windows test runs. | S2 founders, PMs and eng leads in the same companies (Stage 2, months 3 to 8). Windows at the end opens S3. | Test 3: 3 or more of 10 design-partner startups buy 3+ seats within 30 days of the Team offer. [Doc (Test 3)] |
| **Later** | Week 29+ | Serve second-language professionals, then adjacent groups. Re-plan with real usage data. | CAP-11, BIL-12, HIS-07, PLT-08, PLT-09, CMD-07, PRV-10 | 20 / 38 | Re-planned after week 28 | S3 second-language professionals, who need Windows (Stage 3, months 6 to 12). S4 to S7 at month 12+. | Test 4: 5% or more click to checkout on the BD/IN fake-door pricing page, and 3+ agencies ask for a pilot. [Doc (Test 4)] |

Phase goals, week ranges and the Core/Next split are **[Plan]**. ICP stages, feature counts, sizes and exit checks are **[Doc]**.

### Full feature list per phase and lane

**MVP Core** (30 features, 32 engineer-weeks)

- **E1** (8 eng-wk): PLT-02 Desktop helper for Mac, CAP-01 Hold-to-talk hotkey, INS-01 Insert at cursor, INS-02 Typing fallback and terminal paste
- **E2** (8 eng-wk): CAP-05 Fast cloud transcription, OUT-01 Clean-up that keeps your words, OUT-02 Meaning guard, OUT-03 'What AI changed' view and raw toggle, SET-01 Hotkeys, INS-05 Never type into password fields, PLT-05 Crash and error reporting, INS-03 Paste last dictation hotkey
- **E3** (7.5 eng-wk): PRV-01 No training by default, DIC-01 Personal dictionary, PRV-02 Nothing kept in the cloud, ONB-01 Sign up and sign in, CMD-01 Prompt Mode, CMD-02 IDE extension for context, PRV-06 Context consent
- **E4** (8.5 eng-wk): PLT-01 Web app core, PRV-05 Encrypted on-device storage, CAP-06 Local audio safety buffer, HIS-01 History list, HIS-03 Copy or re-insert, HIS-04 Retry and reprocess, HIS-06 Delete entries, INS-04 Nowhere to paste? Keep it, CAP-03 Small movable overlay, NOT-01 In-app toasts, ONB-05 Guided first dictation

**MVP Next** (12 features, 7 engineer-weeks)

- **E1** (1.5 eng-wk): PLT-03 Safe auto-update, CAP-04 Cancel recording, SET-02 Microphone
- **E2** (2 eng-wk): PLT-04 Network status and degraded mode, CAP-09 No hallucinated text, PRV-04 Never-listen app list, SUP-03 'Meaning changed' report
- **E3** (2 eng-wk): ONB-03 Permission wizard and hotkey check, ONB-06 Install IDE extension step
- **E4** (1.5 eng-wk): SUP-01 Help guides and contact, ADM-04 Product analytics (no content), CAP-12 Dictate in the browser

**v1** (60 features, 53 engineer-weeks)

- **E1** (13 eng-wk): CAP-02 Hands-free toggle mode, ONB-04 Microphone pick and level test, SET-03 App behaviour, SUP-02 Send diagnostics, CAP-07 Automatic retry queue, PLT-07 Desktop helper for Windows, SET-06 Settings follow your account, PLT-06 Resource budget, INS-06 Hold a key to auto-send, CMD-04 Fallback context without the extension, ACC-02 Screen reader and display options, CAP-08 Long dictations without cut-off
- **E2** (13 eng-wk): OUT-04 Clean-up levels, OUT-07 Code-aware output, LIM-01 Weekly word counter, LIM-02 Live usage meter, LIM-03 Early warnings, LIM-04 Soft landing at the limit, LIM-05 Server-side enforcement, SET-04 Per-app rules, OUT-05 Spoken formatting, OUT-06 Self-corrections, SET-05 English spelling, CAP-10 Language check, CAP-14 Transcribe an audio file, LIM-06 Fair use on paid plans, NOT-03 Trial and weekly value summary, HIS-02 Search history, NOT-04 Notification settings, ADM-02 Members and seats table
- **E3** (13.5 eng-wk): CMD-03 Voice file tagging, TEM-01 Create a team, TEM-02 Invite teammates, TEM-03 Roles, TEM-04 Shared team dictionary and snippets, ONB-02 One-question role picker, CMD-05 Prompt templates, CMD-06 Command Mode on selected text, DIC-03 Snippets, ADM-01 Team usage dashboard, TEM-05 Leaving a team
- **E4** (13.5 eng-wk): BIL-09 Plans and entitlements service, BIL-01 Plans page, BIL-02 Checkout, BIL-03 14-day Pro trial, no card, NOT-02 Account emails, BIL-05 Failed payment grace, BIL-04 Manage billing, BIL-06 Cancel and come back, BIL-10 Team seat billing and team trial, PRV-03 Data receipt, PRV-07 Delete or export my data, BIL-07 Upgrade and downgrade, BIL-08 Refund in first 14 days, BIL-11 Sales tax and VAT, PRV-08 Privacy panel, PRV-09 Signed-in devices, ACC-01 Accessible web app, ADM-05 Internal support console, SUP-04 Changelog, status page and outage banner

**Later** (20 features: 9 P1 + 11 P2, 38 engineer-weeks, re-plan after week 28 **[Doc]**): PLT-08 Browser extension, PLT-09 iPhone companion keyboard, ONB-07 Seed your dictionary, CAP-11 Mixed-language in, English out, CAP-13 Offline local model, INS-07 Undo last insertion, OUT-08 Per-app tone, CMD-07 Reply by voice, CMD-08 Confirm before anything is sent, HIS-05 Play audio, HIS-07 Sync history across devices, DIC-02 Learn from my fixes, BIL-12 Regional pricing, PRV-10 SSO and SCIM, INT-01 JetBrains extension, INT-02 Send to Slack, INT-03 Create a Linear ticket, INT-04 MCP server for dictations, ACC-03 Voice stop and correct, ADM-03 Team privacy policies

### Lane changes from the feature list streams **[Plan]**

The feature list groups MVP P0 into 4 streams. To fit the weeks and keep the critical path moving, these items changed owner:

| ID | Feature | From | To | Why |
|---|---|---|---|---|
| CAP-06 | Local audio safety buffer | E2 | E4 | sits with on-device storage (PRV-05) and History (HIS-01) |
| DIC-01 | Personal dictionary | E2 | E3 | feeds Prompt Mode; fills Engineer 3 before Prompt Mode can start |
| PRV-01 | No training by default | E2 | E3 | has no dependency; fills week 1 |
| PRV-02 | Nothing kept in the cloud | E2 | E3 | frees Engineer 2 for the Faithful chain |
| ONB-01 | Sign up and sign in | E4 | E3 | needs only the web app core; fills Engineer 3 early |
| SET-01 | Hotkeys | E3 | E2 | Engineer 3 is busy on the IDE extension in weeks 7 to 10 |
| INS-05 | Never type into password fields | E1 | E2 | Engineer 1 is full with the helper chain |
| PLT-05 | Crash and error reporting | E3 | E2 | same reason as SET-01 |
| INS-03 | Paste last dictation hotkey | E4 | E2 | balances lanes |
| SET-02 | Microphone | E3 | E1 | MVP Next, helper side |
| PRV-04 | Never-listen app list | E3 | E2 | MVP Next, privacy work sits with Engineer 2 |
| SUP-03 | 'Meaning changed' report | E3 | E2 | MVP Next, belongs with the meaning guard |

## 4. Capacity vs work

| Phase | Weeks | Needed (eng-weeks) | Available (eng-weeks) | Gap | Source |
|---|---|---|---|---|---|
| MVP as one block (feature list) | Weeks 1 to 10 | 39 | 32 | 7 over | [Doc] |
| MVP Core | Weeks 1 to 10 | 32 | 32 | fits | [Plan] |
| MVP Next | Weeks 11 to 12 | 7 | 6.4 | 0.6 over | [Plan] |
| v1 | Weeks 13 to 28 | 53 | 51.2 | 1.8 over | [Doc numbers, Plan weeks] |
| Later | After week 28 | 38 | not planned | n/a | [Doc] |

Available = 4 engineers × weeks, minus 20% for bugs, reviews and QA fixes **[Doc method]**. The feature list rounds v1 to about 51.

**How the MVP gap is resolved [Plan]:** MVP Core holds the 30 P0 features engineers need to test the wedge. The other 12 (7 engineer-weeks) move to MVP Next, chosen because nothing in Core depends on them and a 10-team beta can live without them for 2 weeks:

- PLT-03 Safe auto-update
- CAP-04 Cancel recording
- SET-02 Microphone
- PLT-04 Network status and degraded mode
- CAP-09 No hallucinated text
- PRV-04 Never-listen app list
- SUP-03 'Meaning changed' report
- ONB-03 Permission wizard and hotkey check
- ONB-06 Install IDE extension step
- SUP-01 Help guides and contact
- ADM-04 Product analytics (no content)
- CAP-12 Dictate in the browser

The total slip is shown, not hidden: MVP Next is 0.6 over and v1 is about 1.8 over, about 2.4 engineer-weeks in all. Cuts 1 to 5 in section 7 cover it.

## 5. Critical path and dependencies

Dependency IDs are exactly as in the feature list. Weeks come from scheduling every feature after its dependencies **[Plan]**.

| Chain | Path | Note |
|---|---|---|
| **MVP critical path (zero slack)** | CAP-05 (ends wk 2) > OUT-01 (ends wk 3) > OUT-02 (ends wk 5) > CMD-01 (ends wk 6) > CMD-02 (ends wk 10) > PRV-06 (ends wk 10) | Ends at the end of week 10. Any slip here moves Prompt Mode context consent into MVP Next. |
| **MVP helper chain (half a week of slack)** | PLT-01 (ends wk 2) > PLT-02 (ends wk 5) > CAP-01 (ends wk 7) > INS-01 (ends wk 8) > INS-02 (ends wk 10) | Without it nothing types into other apps. Engineer 1 waits 1.5 weeks for PLT-01 and uses it for the week 1 re-sizing. |
| **v1 path to the exit check** | BIL-09 (ends wk 14) > TEM-01 (ends wk 14) > TEM-02 (ends wk 16) > BIL-10 (ends wk 19) | Team seat billing must be live by week 20 so Test 3 (30 days) is read before week 28. |
| **v1 Windows path** | PLT-02 (ends wk 5) > PLT-07 (ends wk 19) | Built by week 19, then about 8 weeks of QA on Windows before the public release in week 28. |

**Cross-phase dependencies that set the order [Doc]:** PLT-07 needs PLT-02. CAP-07 needs CAP-06 and HIS-04. OUT-07 and TEM-04 need DIC-01. CMD-03 needs CMD-02. CMD-06 needs OUT-02 and INS-01. Every billing, limit and email feature needs BIL-09. HIS-07 (Later) needs PLT-07.

**Two loops in the feature list [Doc]:** CAP-06 > PRV-05 > HIS-01 > CAP-06; TEM-01 > BIL-10 > TEM-02 > TEM-01. Kept as they are; each loop is built as one block (PRV-05 first, TEM-01 first).

## 6. Where QA sits, and risks per phase

| Phase | QA focus |
|---|---|
| MVP Core | Build the fidelity set (300 sentences), code-phrase set (100) and insertion matrix (15 apps) in weeks 1 to 3, then run them on every build. Exploratory tests of permissions, updates and network loss. **[Doc]** |
| MVP Next | Beta bug triage for the 10 design partners. **[Doc]** Test PLT-03 updates and ONB-03 permissions as they land. **[Plan]** |
| v1 | Billing test cards (success, decline, 3-D Secure, closed tab), limits and Team in weeks 13 to 20. Then the Windows suite plus elevated-app and remote-desktop cases until week 26. Release regression in weeks 27 to 28. **[Doc tests, Plan weeks]** |
| Later | Re-plan with real usage data. **[Doc]** |

Source refers to where the risk comes from. The responses are my planning judgment unless they quote a doc.

| Phase | Risk | What we do | Source of the risk |
|---|---|---|---|
| MVP Core | The Prompt Mode chain uses all 10 weeks with no slack. | Engineer 3 builds the IDE extension shell (CMD-02) against a stub while CMD-01 finishes. If it still slips, PRV-06 moves to MVP Next. | [Plan] |
| MVP Core | Meaning guard (OUT-02) grows from M to L if the model breaks meaning more often than rules catch. | QA fidelity set (300 sentences) from week 3 tells us early. Week 1 re-sizing checks it first. | [Doc] |
| MVP Core | Speech provider: the 1.5 s target and zero-retention terms depend on the vendor. | Pick the vendor in week 1. Backup provider comes in v1. | [Doc] |
| MVP Next | MVP Next is 7 engineer-weeks against about 6.4. | About 0.6 week spills into week 13. Covered by cut 1 below. | [Plan] |
| MVP Next | Beta users start without auto-update (PLT-03) and the permission wizard (ONB-03). | We set up each of the 10 design-partner teams on a call and send builds by hand for 2 weeks. | [Plan] |
| v1 | v1 is 53 engineer-weeks against about 51. | P0 is protected. The smallest P1 items slip first (cut list). | [Doc] |
| v1 | Each AI coding tool now has its own voice mode; engineers may find it good enough. | Test 1 runs in weeks 1 to 4. If it fails, the profiles doc says swap S2 to first, and v1 order is re-planned. | [Doc] |
| v1 | Free limit (2,000 words a week) and prices are untested; cost per word decides if Free is affordable. | Server-side limits (LIM-05) make the cap easy to change after launch. | [Doc] |
| v1 | One QA person cannot hand-test Windows plus billing plus Team. | Windows QA gets its own weeks after billing QA ends. | [Plan] |
| Later | No direct evidence yet that S3 pays for "speak native, write English". | Test 4 before we build CAP-11 or BIL-12. | [Doc] |

## 7. What we cut if we run late

**Rule [Doc]:** P0 is protected; the smallest P1 items slip first. **Order [Plan]:** first what serves a later ICP or is not needed for the v1 exit check.

| Order | ID | Feature | Size | Why it can wait |
|---|---|---|---|---|
| 1 | CAP-14 | Transcribe an audio file | S (0.5) | not part of the core job |
| 2 | SET-05 | English spelling | S (0.5) | serves S3, targeted only after Windows |
| 3 | CAP-10 | Language check | S (0.5) | serves S3 |
| 4 | NOT-04 | Notification settings | S (0.5) | defaults are fine at launch |
| 5 | ACC-02 | Screen reader and display options | S (0.5) | serves S4, a Later segment |
| 6 | PLT-06 | Resource budget | S (0.5) | a target, not a feature users click |
| 7 | INS-06 | Hold a key to auto-send | S (0.5) | engineers can press Enter |
| 8 | NOT-03 | Trial and weekly value summary | S (0.5) | nice for conversion, not needed for Test 3 |
| 9 | SUP-04 | Changelog, status page and outage banner | S (0.5) | post status by email at first |
| 10 | HIS-02 | Search history | S (0.5) | scrolling History still works |
| 11 | ADM-05 | Internal support console | M (1.5) | support works from diagnostics (SUP-02) at first |
| 12 | CAP-08 | Long dictations without cut-off | M (1.5) | MVP already caps a dictation at 5 minutes with a warning |
| 13 | ACC-01 | Accessible web app | M (1.5) | move after launch, before larger customers |

Cuts 1 to 5 (2.5 engineer-weeks) close the known gap: about 1.8 in v1 plus about 0.6 spilled from MVP Next. Cuts 6 and on only if we slip further. Everything cut moves to Later, not deleted.

**If P0 itself is at risk:**

- MVP Next items slip into the first v1 weeks (the feature list allows this). They are P0, so they move, never drop.
- The Windows public date (week 28) moves. Windows is never cut, but S3 targeting waits for it.

**Never drops:**

| What | Why |
|---|---|
| All P0 features | They move, they are never cut (feature list rule). |
| OUT-02, OUT-03 | Meaning guard and the diff: our trust promise. |
| CAP-06, HIS-04 | Never lose a word: audio buffer and retry. |
| PRV-01, PRV-02, INS-05 | Private by default and never typing into password fields. |
| CMD-01, CMD-02 | Prompt Mode and IDE context: the engineer wedge. |
| BIL-09, LIM-05 | Server source of truth for plans and limits. |

## Sources

- docs/feature-list.md: phases, P0 list, sizes, engineer-weeks, dependencies, streams, capacity check, QA test sets.
- docs/customer-profiles.md: ICP order and stages, Mac first, Windows around month 6, validation Tests 1 to 5.
- docs/prototype-scope.md: the prototype shows the 8 core flows; native, server and infrastructure items (for example PLT-03, CAP-05, BIL-09, LIM-05) are not in it and are real build work here.
