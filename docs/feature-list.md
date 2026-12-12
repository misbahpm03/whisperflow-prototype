# WhisperFlow: Full Feature List

Md Misbahul Islam · 11 December 2026

**122 features in 18 epics.** Every feature traces back to a user need, a complaint, a competitor gap or an ICP job from our research. **95 are research-backed [R]** and **27 are product judgement [J]**. Plans and prices are hypotheses to test.

## How to read this

| Field | Meaning |
|---|---|
| **Who** | **E** engineers prompting AI agents (S1, primary) · **F** founders, PMs, eng leads (S2) · **L** second-language professionals (S3) · **A** team admin or payer · **All** every user · **Int** our own team |
| **Priority** | **P0** launch-blocking: the phase fails without it · **P1** important, planned · **P2** later bet |
| **Phase** | **MVP** weeks 1–10: free private beta with about 10 design-partner startups, web app + Mac helper · **v1** weeks 11–26: public paid launch, Team plan, Windows helper around month 6 · **Later** after month 6 |
| **Size** | **S** up to 1 engineer-week · **M** 1–2 weeks · **L** 3–4 weeks. Assumes we buy, not build: hosted auth, Stripe-hosted checkout, a speech-to-text API and an LLM API |
| **Why** | **[R]** research-backed (reviews, docs, press, competitor products) · **[J]** product judgement |
| **Proto** | **yes** = working in the prototype (real logic, or simulated with canned data) · **placeholder** = a 'coming soon' page only · **no** = documented, not built |

> **Note on sizes:** S/M/L are planning midpoints: S = 0.5, M = 1.5, L = 3.5 engineer-weeks. The engineers re-size every P0 in week 1.

## Platform decision: one web app, two small native pieces

WhisperFlow is one web application (one codebase) for every platform. Go-to-market order stays as in Deliverable 1: Mac first, Windows around month 6, before we target second-language professionals. A browser tab cannot catch a global hotkey or type into other apps, so the web app ships with a thin Mac desktop helper and a VS Code / Cursor extension that reuse the same code.

| What a web app **cannot** do | How we cover it | Features |
|---|---|---|
| Hear a hotkey when the browser is not focused | Desktop helper (web app in a small native shell, menu bar) | PLT-02, PLT-07 |
| Type text into other apps (Slack, Cursor, terminal, Mail) | Desktop helper; later a browser extension for web-only users | INS-01 to INS-07, PLT-08 |
| Read IDE context (open file, symbols) | VS Code / Cursor extension | CMD-02, CMD-03 |
| Detect password fields, Secure Input, blocked apps | Desktop helper (Mac Accessibility API) | INS-05, ONB-03, PRV-04 |
| Keep audio safe if the network drops | Helper stores audio on the device; web app uses browser storage | CAP-06 |

Without the helper, users can still dictate in the web app and copy the text (CAP-12) or upload an audio file (CAP-14). Account, history view, settings, billing and team admin are plain web.

## Summary

| Epic | Features | P0 | P1 | P2 | In MVP | Proto yes | Engineer-weeks |
|---|---|---|---|---|---|---|---|
| PLT Platform and delivery | 9 | 6 | 2 | 1 | 5 | 2 | 15.5 |
| ONB Onboarding | 7 | 6 | 1 | 0 | 4 | 7 | 5.5 |
| CAP Core voice capture | 14 | 9 | 4 | 1 | 7 | 12 | 18 |
| INS Text insertion and recovery | 7 | 5 | 2 | 0 | 5 | 6 | 6.5 |
| OUT Output and editing (Faithful Mode) | 8 | 5 | 3 | 0 | 3 | 8 | 10 |
| CMD Commands and actions (Prompt Mode, Command Mode) | 8 | 3 | 5 | 0 | 2 | 2 | 14 |
| HIS History | 7 | 4 | 2 | 1 | 4 | 6 | 7.5 |
| DIC Dictionary and snippets | 3 | 1 | 2 | 0 | 1 | 3 | 3.5 |
| SET Settings | 6 | 3 | 3 | 0 | 2 | 5 | 5 |
| BIL Billing and plans | 12 | 8 | 3 | 1 | 0 | 11 | 9 |
| LIM Usage limits | 6 | 5 | 1 | 0 | 0 | 5 | 4 |
| TEM Team and sharing | 5 | 4 | 1 | 0 | 0 | 5 | 4.5 |
| PRV Privacy and security | 10 | 7 | 2 | 1 | 5 | 9 | 8 |
| INT Integrations | 4 | 0 | 0 | 4 | 0 | 2 | 6 |
| NOT Notifications | 4 | 2 | 2 | 0 | 1 | 4 | 2 |
| ACC Accessibility | 3 | 0 | 2 | 1 | 0 | 3 | 3.5 |
| ADM Admin and analytics | 5 | 1 | 3 | 1 | 1 | 4 | 5.5 |
| SUP Support | 4 | 3 | 1 | 0 | 2 | 4 | 2 |
| **Total** | **122** | **72** | **39** | **11** | **42** | **99** | **130** |

## Honest capacity check: is this too big for 4 engineers + 1 QA?

**Yes, the full list is too big, by design.** All 122 features add up to about 130 engineer-weeks, close to a year of work for 4 engineers. The list is the full map; the phases are what we commit to.

> There is no designer on the team, so the UI uses a ready-made component kit.

| Phase | Work planned | Capacity | Verdict |
|---|---|---|---|
| MVP (weeks 1–10) | 42 P0 features, about **39 engineer-weeks** | 4 engineers × 10 weeks = 40, minus 20% for bugs, reviews and QA fixes = **about 32** | **About 2 weeks over (7 engineer-weeks across 4 engineers).** Either the beta opens in week 12, or the last P0 polish moves into the first v1 sprint. 7 P0 items (auto-retry, code-aware output, clean-up levels, toggle mode, mic test, app behaviour settings, diagnostics) already moved from MVP to v1 to get here. |
| v1 (weeks 11–26) | 30 P0 + 30 P1, about **53 engineer-weeks** | 4 × 16 weeks = 64, minus 20% = **about 51** | **About half a week over (2 engineer-weeks across 4 engineers).** P0 is protected; the smallest P1 items slip first. 9 P1 features (about 13.5 engineer-weeks) are already pushed to Later. |
| Later | 9 P1 + 11 P2, about 38 engineer-weeks | After month 6 | Re-plan with real usage data. |

**QA is the real bottleneck.** One QA person cannot hand-test every app × every Mac version × every mode, so QA owns three fixed test sets run on every build (see the P0 plan below). Engineers own unit tests.

## Features by epic

### PLT: Platform and delivery

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| PLT-01 | **Web app core** | One web codebase (React/Next.js) for account, onboarding, history, settings, billing and team admin. Works in Chrome, Safari, Edge. Edge: session expired mid-task keeps unsaved settings. | All | P0 | MVP | M | None | [J] CEO decision: the MVP is a web application, one codebase for every platform. | Login, refresh and back button on every page in 3 browsers; session expiry. | yes |
| PLT-02 | **Desktop helper for Mac** | A small Mac app that wraps the same web code and adds what a browser cannot do: a system-wide hotkey and typing into other apps. Lives in the menu bar. Edge: two copies running; Mac asleep mid-recording. | E, F | P0 | MVP | L | PLT-01 | [R] A browser tab cannot hear a hotkey or paste into Slack, Cursor or a terminal. Any-app dictation is table stakes (top G2 praise). | Hotkey works in 10 common apps; sleep/wake; quit and relaunch; duplicate launch blocked. | placeholder |
| PLT-03 | **Safe auto-update** | Desktop helper updates itself in the background using a standard updater, keeps permissions, and rolls back if the new version fails to start. Edge: update during a recording waits. | All | P0 | MVP | S | PLT-02 | [R] Wispr has a help article for permissions lost after updates. | Update with recording active; failed update rolls back; permissions still granted after update. | no |
| PLT-04 | **Network status and degraded mode** | Detects offline or slow network. Recording still works; audio is kept and sent when back online. Shows a clear 'offline, will retry' state. Edge: captive Wi-Fi. | All | P0 | MVP | S | CAP-06 | [R] Outages with no offline fallback, and lost notes, are churn reasons. | Pull network mid-dictation; captive portal; reconnect sends queued audio once. | yes |
| PLT-05 | **Crash and error reporting** | Sends crash and error reports with no dictated text or audio. User can turn it off. Edge: crash during insert must not lose the dictation. | Int | P0 | MVP | S | PLT-02 | [R] Lost dictations and crashes are the top Superwhisper complaints. | Forced crash produces a report with no content; opt-out stops reports. | no |
| PLT-06 | **Resource budget** | Desktop helper stays under about 250 MB RAM idle and near-zero CPU when not recording. Edge: long sessions do not leak memory. | All | P1 | v1 | S | PLT-02 | [R] Product Hunt reviewers complain Wispr uses about 800 MB RAM. | 8-hour soak test; RAM and CPU under budget on an 8 GB Mac. | no |
| PLT-07 | **Desktop helper for Windows** | Same helper on Windows: global hotkey, insertion, admin-elevated apps handled. Edge: target app running as Administrator. | L, F | P0 | v1 | L | PLT-02 | [R] Deliverable 1 timing: Windows around month 6, before we target S3. Many S3 users are on Windows. | Same test suite as Mac plus elevated-app and remote-desktop cases. | placeholder |
| PLT-08 | **Browser extension** | Chrome extension that inserts dictation into web text fields (Gmail, Slack web, Linear, ChatGPT, Claude) without the desktop helper. Edge: rich-text editors, iframes. | F | P1 | Later | M | PLT-01 | [J] Lets web-only users (often founders on Chromebooks or locked-down laptops) start without installing a desktop app. | Insert into 10 top web editors; rich text keeps formatting; iframes. | placeholder |
| PLT-09 | **iPhone companion keyboard** | A keyboard on iPhone using the same account, dictionary and history. | All | P2 | Later | L | PLT-01, DIC-01 | [R] Mobile is a companion, not the market (Deliverable 1). Wispr mobile reviews are weak. | Keyboard install, full-access prompt, dictation into Messages. | placeholder |

### ONB: Onboarding

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| ONB-01 | **Sign up and sign in** | Email magic link or Google sign-in. No password to forget. Edge: link opened on another device; expired link; same email via Google and email. | All | P0 | MVP | S | PLT-01 | [R] Fast setup is the #2 praise for Wispr on G2 (90 mentions). | Expired link, reused link, account merge by email. | yes |
| ONB-02 | **One-question role picker** | Ask 'What do you mostly write?' (code prompts, messages and email, both). Sets default mode and cleanup level. Skippable. | E, F | P0 | v1 | S | SET-04 | [R] Wispr asks a product choice in setup; our two ICPs need different defaults. | Each answer sets the right defaults; skip uses safe defaults. | yes |
| ONB-03 | **Permission wizard and hotkey check** | Step-by-step for microphone and Mac Accessibility with live green ticks and deep links to System Settings, then press the hotkey to test it. Warns if another app or macOS Secure Input (often a password manager) blocks it. Re-runnable later as a health check. Edge: user denies; permission revoked after an OS update. | All | P0 | MVP | M | PLT-02, SET-01 | [R] Permission, Secure Input and hotkey-clash problems are a whole section of Wispr's help centre; Superwhisper users report hotkey clashes. | Deny, grant, revoke while running; health check finds each case. | yes |
| ONB-04 | **Microphone pick and level test** | Choose a mic and see a live level bar. Warns if the level is too low or the mic is muted. Edge: Bluetooth headset switching to low-quality mode. | All | P0 | v1 | S | CAP-01 | [R] 'Silent or unavailable microphone' is a common Wispr support article. | Muted mic, AirPods, external USB mic, unplug during test. | yes |
| ONB-05 | **Guided first dictation** | A practice box with a sample sentence that includes a 'not' and a number. Shows the result and the Faithful diff. Target: first good dictation under 2 minutes from install. | All | P0 | MVP | S | OUT-03 | [R] Protect a 2-minute time-to-value; Superwhisper setup takes 15–30 min and users call it overwhelming. | Time from install to first dictation; diff shows correctly. | yes |
| ONB-06 | **Install IDE extension step** | Optional step for engineers: one click to install the VS Code / Cursor extension that powers Prompt Mode context. | E | P0 | MVP | S | CMD-02 | [J] Engineers are the wedge; Prompt Mode needs IDE context first (Deliverable 1). | Extension detected after install; skip works. | yes |
| ONB-07 | **Seed your dictionary** | Paste a list of terms, or let the IDE extension suggest names from the open project (with consent). Edge: 1,000+ terms; duplicates. | E | P1 | Later | M | DIC-01, CMD-02 | [R] Technical terms are the #3 G2 complaint (13 mentions). | Import 1,000 terms; duplicates merged; consent required. | yes |

### CAP: Core voice capture

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| CAP-01 | **Hold-to-talk hotkey** | Hold the hotkey to record, release to finish, in any app via the desktop helper. A short pre-roll buffer keeps the first word. Edge: taps under 0.3 s ignored; hotkey pressed while the last dictation is processing queues. | All | P0 | MVP | M | PLT-02 | [R] Any-app dictation is the core job; 'missing first words' is a Wispr troubleshooting article. | Short taps, long holds, rapid repeat, switching apps mid-recording. | yes |
| CAP-02 | **Hands-free toggle mode** | Double-tap to start, tap to stop. Auto-stops after 30 s of silence. Edge: user forgets it is on; screen locks. | All | P0 | v1 | S | CAP-01 | [R] Long prompts are 10+ lines; holding a key for minutes is tiring. Apple stops after 30 s silence. | Silence auto-stop; lock screen stops and saves. | yes |
| CAP-03 | **Small movable overlay** | A small pill shows recording, processing and done, with a level meter and timer. Draggable; remembers position. Edge: full-screen apps; multiple monitors. | All | P0 | MVP | S | CAP-01 | [R] Wispr's bar covered Gmail's Send button and was made movable; Superwhisper overlay called intrusive (19 votes). | Drag and restore position across monitors and full-screen. | yes |
| CAP-04 | **Cancel recording** | Press Esc while recording or processing to throw it away. Nothing is inserted, and once limits exist (v1) it is not counted. | All | P0 | MVP | S | CAP-01 | [J] Basic control; avoids accidental pastes. | Cancel at each state; word count unchanged. | yes |
| CAP-05 | **Fast cloud transcription** | Stream audio to a bought speech-to-text API and return text fast. Target: text ready within 1.5 s of release for a 30 s dictation (p50). A backup provider is added in v1. Edge: provider down, so audio is kept and retried. | All | P0 | MVP | M | None | [R] Slow transcription is the #2 G2 complaint for Wispr (14 mentions). | Latency p50/p95 on a fixed audio set; failover to backup provider. | no |
| CAP-06 | **Local audio safety buffer** | Audio is saved encrypted on the device until the text is inserted, so nothing is lost on crash or network failure. Kept for 7 days by default. | All | P0 | MVP | M | PRV-05 | [R] 'Never lose a word': lost notes and outages drive churn. | Kill app mid-processing; audio recovers on relaunch. | yes |
| CAP-07 | **Automatic retry queue** | Failed transcriptions retry in the background with backoff, then show in History as 'needs retry'. Edge: retry succeeds after user moved on, so text goes to History, not the current app. | All | P0 | v1 | M | CAP-06, HIS-04 | [R] Wispr lets users retry failed transcriptions; users report lost dictations. | Network fail then recover; late success does not paste into the wrong app. | yes |
| CAP-08 | **Long dictations without cut-off** | Dictations up to 20 minutes are split into chunks and joined. Never silently truncated. Edge: chunk fails, so retry only that chunk. MVP caps a dictation at 5 minutes with a warning at 4:30. | E, F | P1 | v1 | M | CAP-05 | [R] Superwhisper users report recordings cut short to the first few seconds. | 20-min recording; middle-chunk failure recovered. | yes |
| CAP-09 | **No hallucinated text** | Empty or noise-only audio inserts nothing. Known speech-model 'hallucinations' (e.g. 'Thanks for watching') are filtered. | All | P0 | MVP | S | CAP-05 | [R] Superwhisper has a troubleshooting page for hallucinated text. | Silent, noise, music clips insert nothing. | yes |
| CAP-10 | **Language check** | MVP outputs English. If the speech is mostly another language, show a notice instead of inserting a bad result. | L | P1 | v1 | S | CAP-05 | [R] Wrong-language transcription is a Wispr troubleshooting topic; multilingual gaps are a G2 complaint (11). | Bangla clip shows notice; English with a few non-English words still inserts. | yes |
| CAP-11 | **Mixed-language in, English out** | Speak Bangla, Hindi or a mix with English; get polished English. Shows the original next to the English. Edge: names and numbers must not change. | L | P1 | Later | L | CAP-05, OUT-02 | [R] S3 job: 'think in Bangla, send correct English'. Gboard already code-switches free on Android. | Mixed clips; names and numbers preserved; original shown. | yes |
| CAP-12 | **Dictate in the browser** | A dictation box inside the web app with a Copy button, for users without the desktop helper (or before they install it). | All | P0 | MVP | S | PLT-01 | [J] CEO decision: web-first. Also the safe fallback when insertion fails. | Record in Chrome and Safari; copy works; mic permission prompt. | yes |
| CAP-13 | **Offline local model** | When offline, a small on-device model transcribes so dictation still works (lower quality, clearly labelled). | All | P2 | Later | L | PLT-02 | [R] Local, private processing is the most-praised trait on Reddit (49 people); outages hurt. | Airplane mode produces text; label shown. | no |
| CAP-14 | **Transcribe an audio file** | Upload an audio file (MP3, M4A, WAV, up to 30 min) in the web app and get the transcript with Faithful clean-up and a Copy button. Edge: unsupported format, silent file, upload drops mid-way. | All | P1 | v1 | S | CAP-05, PLT-01 | [R] Users already record voice memos; Otter and Superwhisper both accept file imports. Reuses the same speech pipeline. | Each format; 30-min file; silent file; interrupted upload resumes or fails clearly. | yes |

### INS: Text insertion and recovery

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| INS-01 | **Insert at cursor** | Insert the final text once (never raw first, then swapped) where the cursor is, then restore the old clipboard (setting: keep or restore). Edge: clipboard held an image or file. | All | P0 | MVP | M | PLT-02 | [R] Superwhisper pastes raw text then replaces it and overwrites the clipboard (12 votes); Wispr restores it. | Clipboard text, image and file all restored after insert. | yes |
| INS-02 | **Typing fallback and terminal paste** | If an app blocks paste, type the text as keystrokes. Use the right paste shortcut in terminals and IDEs, so prompts reach Claude Code or Codex in a terminal as one message. Edge: long text; remote desktop. | E | P0 | MVP | M | INS-01 | [R] Paste fails in terminals and some IDEs (Wispr article); Superwhisper offers keypress typing and agent connections for Claude Code and Codex. | Terminal, iTerm, VS Code terminal, remote desktop, a paste-blocking field. | yes |
| INS-03 | **Paste last dictation hotkey** | A second hotkey re-inserts the last dictation anywhere. Edge: works even after the usage cap is hit. | All | P0 | MVP | S | INS-01 | [R] Wispr's main fix for failed pastes is 'Paste last transcript'. | Works after failure, after cap, after restart. | yes |
| INS-04 | **Nowhere to paste? Keep it** | If no text field is focused, the text goes to History with a 'Copy' toast instead of being lost. | All | P0 | MVP | S | HIS-01 | [R] 'Select a textbox first' failures are common in Wispr's help centre. | Dictate on desktop with no field; toast and History entry appear. | yes |
| INS-05 | **Never type into password fields** | Detect secure fields and block insertion; show a toast. | All | P0 | MVP | S | PLT-02 | [J] Trust: a dictation landing in a password box is a privacy scare. | Password fields in browser and native apps are blocked. | yes |
| INS-06 | **Hold a key to auto-send** | Hold Shift while finishing to press Enter right after insertion (send the prompt or message). | E, F | P1 | v1 | S | INS-01 | [R] Superwhisper offers it; engineers send prompts straight to agents. | Enter fires once after insert, not before. | yes |
| INS-07 | **Undo last insertion** | One shortcut removes exactly the text just inserted. | All | P1 | Later | M | INS-01 | [R] One-tap undo of the AI edit is in Deliverable 1's top insights. | Undo in 10 apps; does not remove user's own typing. | no |

### OUT: Output and editing (Faithful Mode)

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| OUT-01 | **Clean-up that keeps your words** | Remove 'um', fix punctuation and capitals, keep the speaker's words and order. | All | P0 | MVP | M | CAP-05 | [R] Clean dictation is table stakes; OS tools now do it free. | Golden set of 200 clips: fillers removed, words kept. | yes |
| OUT-02 | **Meaning guard** | Negations (not, never, don't), numbers, dates, money and names can never be changed by AI clean-up. If the model changes one, we keep the original. Edge: user says 'no wait, Thursday' (handled by OUT-06). | All | P0 | MVP | M | OUT-01 | [R] Users report AI dropping 'not' and 'never'; Wispr's Auto Cleanup changed words unasked. | Adversarial set of 300 sentences: 0 negation or number changes. | yes |
| OUT-03 | **'What AI changed' view and raw toggle** | One click shows raw words next to the cleaned text with changes highlighted, and lets the user switch to the raw version and re-insert it. | All | P0 | MVP | M | OUT-01 | [R] Users can't see what changed; some Reddit users want literal dictation; trust is the main churn driver. | Diff matches actual changes; opens from overlay and History. | yes |
| OUT-04 | **Clean-up levels** | Off, Light, Standard. Default depends on role picker. Can be set per app (SET-04). | All | P0 | v1 | S | OUT-01 | [R] Wispr has 4 levels; aggressive clean-up was the top complaint in its survey. | Each level on the same clip gives the expected output. | yes |
| OUT-05 | **Spoken formatting** | Say 'new line', 'new paragraph', 'bullet', 'number one' to format. Edge: the word 'bullet' in normal speech. | All | P1 | v1 | S | OUT-01 | [R] Apple Dictation supports these; users expect them. | Command words vs normal use of the same word. | yes |
| OUT-06 | **Self-corrections** | 'Meet Tuesday, no wait, Thursday' becomes 'Meet Thursday', and the diff shows it. | F | P1 | v1 | M | OUT-02 | [J] Natural speech has corrections; must still pass the meaning guard. | Correction phrases applied and shown in diff. | yes |
| OUT-07 | **Code-aware output** | Recognise code terms: say 'user service dot ts', 'camel case get user', 'snake case'. Wrap identifiers in backticks in prompt and chat contexts. | E | P0 | v1 | M | DIC-01 | [R] OS dictation can't spell kubectl or write @file tags; engineers are the wedge. | Golden set of 100 code phrases. | yes |
| OUT-08 | **Per-app tone** | Optional tone per app type: casual for Slack, polished for email. Off by default. | F | P1 | Later | M | OUT-04, SET-04 | [R] Wispr Styles; but only English and desktop. Must still pass meaning guard. | Same clip in Slack vs Mail; meaning guard holds. | yes |

### CMD: Commands and actions (Prompt Mode, Command Mode)

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| CMD-01 | **Prompt Mode** | A separate hotkey turns a spoken brain-dump into a clear prompt (goal, context, constraints, steps) and inserts it into any AI tool. Optional preview with Edit/Insert. Edge: short dictation stays short; never adds requirements the user didn't say. | E | P0 | MVP | M | CAP-05, OUT-02 | [R] Deliverable 1 wedge: 'Talk to your agents'. Rambling dictation makes a poor prompt; each coding tool's own voice mode is locked to that tool. | 20 sample rambles: structure added, no invented requirements. | yes |
| CMD-02 | **IDE extension for context** | VS Code and Cursor extension shares the open file name, selection and nearby symbols with Prompt Mode, only while the hotkey is held. | E | P0 | MVP | L | CMD-01 | [R] Deliverable 1 decision: IDE extension first for context. Wispr already tags files in Cursor. | Context only sent during hotkey; works with no folder open. | yes |
| CMD-03 | **Voice file tagging** | Say 'in the auth service file' and get @auth.service.ts, matched to real files in the workspace. Edge: two files match, so pick the open one or ask. | E | P0 | v1 | M | CMD-02 | [R] Wispr has file tagging in Cursor; OS dictation can't do it. | Ambiguous names; files not in workspace are not invented. | yes |
| CMD-04 | **Fallback context without the extension** | When no IDE extension is present, use Mac Accessibility to read the app name and selected text only. | E, F | P1 | v1 | M | CMD-01, PLT-02 | [R] Deliverable 1 decision: accessibility APIs as the fallback. | Context in apps without extension; nothing read when permission denied. | no |
| CMD-05 | **Prompt templates** | Built-in templates: bug report, refactor request, code review, PR description. Users can edit them. | E | P1 | v1 | S | CMD-01 | [J] Engineers repeat the same prompt shapes; speeds the habit. | Each template produces its sections. | no |
| CMD-06 | **Command Mode on selected text** | Select text, hold the command hotkey, say what to do ('shorten', 'make friendlier', 'translate to English'). The result replaces the selection; Cmd+Z in the app restores the original. | F, L | P1 | v1 | L | OUT-02, INS-01 | [R] Deliverable 1 'Next'. Wispr's version is experimental and off by default. | 20 commands on 5 apps; Cmd+Z restores original. | no |
| CMD-07 | **Reply by voice** | Select a message, say 'reply saying Thursday works', get a draft reply in place. Never sends by itself. | F | P1 | Later | M | CMD-06 | [R] Founders' job: clear inbox debt. Voice to action is the open lane. | Draft inserted, never sent automatically. | no |
| CMD-08 | **Confirm before anything is sent** | Any action that leaves the user's screen (post to Slack, create a ticket) shows a confirm card first. | F | P1 | Later | S | CMD-07 | [J] Trust: actions must never surprise users. | No action fires without confirm. | no |

### HIS: History

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| HIS-01 | **History list** | All dictations, newest first, with app, time, words and mode, stored on the device. A banner flags any dictation that didn't insert. Edge: 10,000 entries load fast. | All | P0 | MVP | M | CAP-06 | [R] History is the recovery screen for lost text. | 10k entries scroll smoothly; new entry appears instantly. | yes |
| HIS-02 | **Search history** | Search by words, app or date. | All | P1 | v1 | S | HIS-01 | [R] Superwhisper lets users search past dictations. | Search finds words in raw and clean text. | yes |
| HIS-03 | **Copy or re-insert** | Copy any entry, or insert it at the current cursor. | All | P0 | MVP | S | HIS-01 | [R] Wispr's main recovery path. | Copy and insert from History. | yes |
| HIS-04 | **Retry and reprocess** | Retry a failed entry, or re-run any entry with a different mode (raw, clean, prompt) while the audio is kept. | All | P0 | MVP | S | CAP-06 | [R] Wispr retries failed entries within 14 days; Superwhisper reprocesses. | Retry after network fail; reprocess as prompt; expired audio shows reason. | yes |
| HIS-05 | **Play audio** | Listen to the recording while it is still kept. | All | P1 | Later | S | CAP-06 | [R] Wispr supports playback on iOS; helps check a doubtful word. | Playback; expired audio button hidden. | yes |
| HIS-06 | **Delete entries** | Delete one, several or all. Deletes text and audio from the device right away. | All | P0 | MVP | S | HIS-01 | [R] Privacy control; Wispr has delete-history articles. | Deleted items gone from disk and search. | yes |
| HIS-07 | **Sync history across devices** | Opt-in, end-to-end encrypted sync of text history between a user's devices. | All | P2 | Later | L | PLT-07, PRV-05 | [J] Needed once Windows and mobile exist; must keep the private default. | Two devices sync; server cannot read content. | no |

### DIC: Dictionary and snippets

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| DIC-01 | **Personal dictionary** | Add words, names and code terms, with an optional 'sounds like' hint (e.g. 'cube cuttle' = kubectl). Edge: case-sensitive terms like iOS. | All | P0 | MVP | S | CAP-05 | [R] Technical terms are a top-3 G2 complaint; misheard identifiers are an S1 churn risk; dictionary is MVP Core. | 100 terms recognised in test clips; case kept. | yes |
| DIC-02 | **Learn from my fixes** | When the user corrects a word in History, offer 'Add to dictionary?'. | All | P1 | Later | M | DIC-01 | [R] Wispr's dictionary learns from corrections. | Correction prompts once; not for one-off typos. | yes |
| DIC-03 | **Snippets** | Say a short cue ('my calendar link') to insert saved text. | F | P1 | v1 | M | DIC-01 | [R] Wispr and Superwhisper both offer snippets/replacements. | Cue inside a sentence vs alone; no accidental expansion. | yes |

### SET: Settings

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| SET-01 | **Hotkeys** | Change the dictation, Prompt Mode, command and paste-last hotkeys. Warns about clashes. | All | P0 | MVP | S | PLT-02 | [R] Hotkey clashes are a common complaint. | Clash warning; each hotkey saved. | yes |
| SET-02 | **Microphone** | Pick a mic; if it disconnects, fall back to the system default and tell the user. | All | P0 | MVP | S | CAP-01 | [R] Silent mic is a top support issue. | Unplug mic mid-session. | yes |
| SET-03 | **App behaviour** | Start/stop sounds, overlay on or off, launch at login, show in menu bar or Dock. | All | P0 | v1 | S | CAP-03 | [J] Open-office users want silent use; a daily habit needs the app always running. | Each toggle works. | yes |
| SET-04 | **Per-app rules** | For a chosen app: default mode, clean-up level, or turn dictation off. | E, F | P1 | v1 | M | OUT-04 | [R] Wispr lets clean-up vary by context; Deliverable 1: per-app cleanup level. | Rules apply when switching apps. | yes |
| SET-05 | **English spelling** | US or UK spelling and date format. | L | P1 | v1 | S | OUT-01 | [J] S3 users write to UK, US and AU clients. | Colour/color; date order. | yes |
| SET-06 | **Settings follow your account** | Settings, dictionary and snippets sync through the account (not history). | All | P1 | v1 | M | PLT-01 | [J] Needed for Windows at month 6 and for teams. | Change on one device appears on another. | no |

### BIL: Billing and plans

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| BIL-01 | **Plans page** | Free, Pro and Team with prices and the free limit published in plain numbers. All prices are hypotheses to test. | All | P0 | v1 | S | PLT-01 | [R] Wispr's free cap is unpublished after 4 changes; predictability is a feature. | Page matches entitlements in code. | yes |
| BIL-02 | **Checkout** | Stripe-hosted checkout, monthly or annual. Edge: card needs 3-D Secure; payment succeeds but tab closes. | All | P0 | v1 | S | BIL-09 | [J] Standard SaaS need. | Test cards: success, decline, 3-D Secure, closed tab. | yes |
| BIL-03 | **14-day Pro trial, no card** | New users get Pro for 14 days with no card, one trial per person. At the end they pick a plan or drop to Free: nothing deleted, and a dictation in progress always finishes. | All | P0 | v1 | S | BIL-09 | [R] Wispr offers no-card trials; viral Reddit post 'worked in trial, stopped after purchase'; repeat trials are a known abuse case. | Second account with same identity gets no new trial. | yes |
| BIL-04 | **Manage billing** | Update card, see invoices, add company and tax ID (Stripe portal). | All | P0 | v1 | S | BIL-02 | [R] Wispr has billing, invoice and tax articles. | Card update, invoice PDF, tax ID shown. | yes |
| BIL-05 | **Failed payment grace** | Stripe retries the card for 7 days; the user keeps Pro meanwhile and gets emails. Then they move to Free with data kept. | All | P0 | v1 | S | BIL-09, NOT-02 | [R] Most churn is involuntary (failed cards); grace periods are best practice. | Decline, retry success, retry fail to Free. | yes |
| BIL-06 | **Cancel and come back** | Cancel any time; Pro lasts until period end. One-question exit survey. Reactivate in one click. | All | P0 | v1 | S | BIL-04 | [R] Cancelling should end at period end; churn reasons feed the roadmap. | Cancel, reactivate before end, end of period to Free. | yes |
| BIL-07 | **Upgrade and downgrade** | Upgrade takes effect now (prorated). Downgrade at period end. | All | P1 | v1 | S | BIL-02 | [R] Billing best practice; avoids surprise charges. | Proration amounts match Stripe preview. | yes |
| BIL-08 | **Refund in first 14 days** | Self-serve refund of the first payment within 14 days, no questions. | All | P1 | v1 | S | BIL-04 | [J] Trust after purchase; complaints about support after paying. | Refund once; access ends; no second refund. | yes |
| BIL-09 | **Plans and entitlements service** | One server source of truth for what each user can do, synced from Stripe webhooks (handles duplicates and out-of-order events). | Int | P0 | v1 | M | PLT-01 | [R] Out-of-order webhooks and stale 'is subscribed' flags are classic billing bugs. | Replay duplicate and out-of-order webhooks; state correct. | no |
| BIL-10 | **Team seat billing and team trial** | Admin pays per seat; seats added mid-term are prorated; invites billed only once accepted. New teams get 14 days free, then 3 days' grace to add billing. | A | P0 | v1 | M | BIL-09, TEM-02 | [R] Wispr bills seats on accept, prorates, and gives a 14-day team trial with 3-day grace. | Add/remove seats mid-term; invoice lines correct. | yes |
| BIL-11 | **Sales tax and VAT** | Charge the right tax per country using Stripe Tax; reverse-charge for valid business VAT numbers. | All | P1 | v1 | S | BIL-02 | [R] Tax must be computed per invoice. | EU business, EU consumer, US, Bangladesh. | yes |
| BIL-12 | **Regional pricing** | Lower Pro price (about $6) for selected countries, with local payment options where possible. | L | P2 | Later | M | BIL-09 | [R] Deliverable 1 Regional Pro for S3; price is the top Reddit topic. | Country detection; VPN abuse check. | yes |

### LIM: Usage limits

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| LIM-01 | **Weekly word counter** | Count words inserted on Free. Reset every Monday 00:00 in the user's time zone. Cancelled or failed dictations don't count. | All | P0 | v1 | S | BIL-09 | [R] A published, simple limit (Deliverable 1: 2,000 words a week, a hypothesis). | Reset across time zones; cancel not counted. | yes |
| LIM-02 | **Live usage meter** | Shows words used and left this week in the web app and the menu bar. | All | P0 | v1 | S | LIM-01 | [R] Visible meter in Deliverable 1 Core; Wispr's cap is opaque. | Meter matches server count. | yes |
| LIM-03 | **Early warnings** | Notice at 80% and 95% of the weekly limit, once each. | All | P0 | v1 | S | LIM-02, NOT-01 | [J] Warn before the wall, not at it. | Each warning shows once per week. | yes |
| LIM-04 | **Soft landing at the limit** | The current dictation always finishes and inserts. The next one shows the reset time and an upgrade option. History and paste-last still work. | All | P0 | v1 | S | LIM-01 | [R] Otter stops at the cap; a dictation cut mid-sentence feels like data loss. | Cap reached mid-dictation; next blocked; history usable. | yes |
| LIM-05 | **Server-side enforcement** | Limits are checked on the server, not only in the app. Words used offline are counted once back online. Blocks clock changes and many free accounts on one device. | Int | P0 | v1 | M | BIL-09 | [J] Free tiers attract abuse; repeat trials are a known edge case. | Clock change; reinstall; new account same device. | no |
| LIM-06 | **Fair use on paid plans** | Pro is unlimited, with an internal alert at extreme use (e.g. 200k words a week) for review, never a hard block. | All | P1 | v1 | S | LIM-05 | [J] Protects speech-to-text costs without surprising honest users. | Alert fires; no block. | yes |

### TEM: Team and sharing

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| TEM-01 | **Create a team** | A Pro user creates a team, names it and becomes owner. | A | P0 | v1 | S | BIL-10 | [R] Deliverable 1: engineers adopt, founders buy Team. Team is 'Next'. | Create, rename, one owner only. | yes |
| TEM-02 | **Invite teammates** | Invite by email or link; optional auto-join for a verified company domain. Edge: invitee already on another team; invite expires after 14 days. | A | P0 | v1 | M | TEM-01 | [R] Wispr supports invites and domain join. | Existing user, new user, expired link, other-team user. | yes |
| TEM-03 | **Roles** | Owner, admin, member. Only owner and admins manage billing and members. | A | P0 | v1 | S | TEM-01 | [R] Wispr: only admins can pay; members are sent to admins. | Member cannot see billing. | yes |
| TEM-04 | **Shared team dictionary and snippets** | Members add shared terms (product names, repo terms) and snippets; everyone gets them. Admin can restrict who adds. | E, F | P0 | v1 | M | DIC-01, TEM-01 | [R] Deliverable 1: a shared repo dictionary is what makes the founder pay for Team; Wispr lets admins restrict snippet sharing. | Term added by one member works for all; conflicting terms. | yes |
| TEM-05 | **Leaving a team** | Removed or leaving members go back to Free, or their own Pro if they had one. Their history stays with them (it's on their device). | All | P1 | v1 | S | TEM-03 | [R] Wispr restores personal plans on leaving. | Remove member with and without personal Pro. | yes |

### PRV: Privacy and security

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| PRV-01 | **No training by default** | We never train on user audio or text unless the user opts in. | All | P0 | MVP | S | None | [R] Wispr trains by default on Free and Pro; privacy is the top Product Hunt complaint. | Default off on new accounts; opt-in recorded. | yes |
| PRV-02 | **Nothing kept in the cloud** | Audio and text are processed and deleted; speech and AI providers on zero-retention terms. | All | P0 | MVP | S | CAP-05 | [R] Cloud-only processing is a top privacy complaint. | Provider contracts checked; server logs have no content. | yes |
| PRV-03 | **Data receipt** | Each dictation shows where it went (which provider, region) and what was kept. | All | P0 | v1 | S | PRV-02, HIS-01 | [J] Deliverable 1: plain-language data receipt per dictation. | Receipt matches real routing. | yes |
| PRV-04 | **Never-listen app list** | A list of apps where WhisperFlow will not record, read context or insert (e.g. password managers, banking). | All | P0 | MVP | S | PLT-02 | [R] Deliverable 1 top insights: app blocklist; trust. | Hotkey does nothing in a blocked app. | yes |
| PRV-05 | **Encrypted on-device storage** | History and audio on the device are encrypted, and deleted when the user signs out (with a warning). | All | P0 | MVP | S | HIS-01 | [J] Local history must still be safe on a shared or lost laptop. | Files unreadable outside the app; sign-out wipes. | yes |
| PRV-06 | **Context consent** | Before Prompt Mode first reads IDE or screen context, ask once and show exactly what is sent. | E | P0 | MVP | S | CMD-02 | [R] Past screenshot and context controversies; trust. | No context sent before consent. | yes |
| PRV-07 | **Delete or export my data** | Self-serve account deletion (server data gone within 30 days) and a download of history as Markdown or CSV. | All | P0 | v1 | S | PLT-01 | [R] GDPR rights; Superwhisper and Wispr both document deletion; data ownership. | All server records removed within 30 days. | yes |
| PRV-08 | **Privacy panel** | One page showing what is stored where, with all privacy switches in one place. | All | P1 | v1 | S | PRV-01..07 | [R] Deliverable 1 'Next': privacy panel. | Every switch on the page works. | yes |
| PRV-09 | **Signed-in devices** | See and sign out other devices. | All | P1 | v1 | S | PLT-01 | [J] Basic account security. | Remote sign-out ends the session. | yes |
| PRV-10 | **SSO and SCIM** | Company sign-in (Google Workspace, Okta) and automatic user provisioning. | A | P2 | Later | L | TEM-03 | [R] Needed for larger companies; Deliverable 1 defers enterprise. | SAML login; SCIM add and remove. | no |

### INT: Integrations

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| INT-01 | **JetBrains extension** | Prompt Mode context for IntelliJ, PyCharm, WebStorm. | E | P2 | Later | M | CMD-02 | [J] Many engineers use JetBrains; VS Code/Cursor first. | Context shared from JetBrains. | no |
| INT-02 | **Send to Slack** | 'Post this to #eng' sends via Slack, after a confirm card. | F | P2 | Later | M | CMD-08 | [R] Voice to action: actions into Slack (Deliverable 1). | Confirm, post, permission errors. | yes |
| INT-03 | **Create a Linear ticket** | 'Turn this into a Linear ticket' fills title and description, after a confirm card. | E, F | P2 | Later | M | CMD-08 | [R] Founders turn decisions into tickets; Deliverable 1 example. | Ticket fields correct; confirm required. | yes |
| INT-04 | **MCP server for dictations** | Lets AI tools (Claude, Cursor) read a user's recent dictations when the user allows it. | E | P2 | Later | M | HIS-01 | [R] Wispr's MCP covers meeting notes, not dictations. | Only allowed entries readable. | no |

### NOT: Notifications

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| NOT-01 | **In-app toasts** | Short notices: inserted, saved to History, failed and retrying, limit warnings. Never cover the active text field. | All | P0 | MVP | S | CAP-03 | [J] Users need to know when text didn't land. | Each toast appears; position avoids focused field. | yes |
| NOT-02 | **Account emails** | Welcome, trial ends in 3 days, payment failed, receipt, plan changed. | All | P0 | v1 | S | BIL-09 | [R] Standard billing need; failed-payment emails cut involuntary churn. | Each email sends once with correct data. | yes |
| NOT-03 | **Trial and weekly value summary** | Day 11 of the trial: words dictated, minutes saved, prompts sent, then the plan choice. After that, the same numbers in a weekly email. | All | P1 | v1 | S | LIM-01 | [R] Wispr shows an end-of-trial value summary; Deliverable 1: show minutes saved each week to beat 'good enough' free tools. | Numbers match History. | yes |
| NOT-04 | **Notification settings** | Turn each email and toast type on or off (billing emails stay on). | All | P1 | v1 | S | NOT-01, NOT-02 | [R] Wispr has notification preferences. | Opt-out respected. | yes |

### ACC: Accessibility

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| ACC-01 | **Accessible web app** | Web app meets WCAG 2.2 AA: keyboard-only use, focus order, contrast, labels. MVP ships keyboard-navigable basics; the full audit is v1. | All | P1 | v1 | M | PLT-01 | [J] Basic quality bar; later segments include hands-limited users. | Automated axe scan plus manual keyboard pass. | yes |
| ACC-02 | **Screen reader and display options** | Overlay states are announced (recording, done, failed); options for a larger overlay and reduced motion. | All | P1 | v1 | S | CAP-03 | [J] Blind and low-vision users dictate a lot. | VoiceOver announces each state. | yes |
| ACC-03 | **Voice stop and correct** | Say 'stop' to end hands-free mode; say 'scratch that' to remove the last sentence. | All | P2 | Later | M | CAP-02 | [R] Hands-limited users (S5) need hands-free control; full voice control is Later. | Commands recognised; not triggered by normal speech. | yes |

### ADM: Admin and analytics

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| ADM-01 | **Team usage dashboard** | Admins see totals: words, active users, top apps, minutes saved. Never anyone's dictated text. CSV export later. | A | P1 | v1 | M | TEM-03 | [R] Wispr's admin page shows aggregate words, users and apps; content privacy is our edge. | Totals correct; no content in any API response. | yes |
| ADM-02 | **Members and seats table** | List of members, role, seat status, last active. | A | P1 | v1 | S | TEM-03 | [R] Admins need to see who uses their seats. | Table matches billing seats. | yes |
| ADM-03 | **Team privacy policies** | Admin can lock training off, set max history retention and add blocked apps for everyone. | A | P2 | Later | M | PRV-04, TEM-03 | [R] Wispr lets orgs disable features; companies need policies. | Policy overrides member settings. | yes |
| ADM-04 | **Product analytics (no content)** | Event tracking (hosted tool) for activation, retention, fidelity reports and funnel, with zero dictated text. | Int | P0 | MVP | S | PLT-01 | [J] We must measure the Deliverable 1 bets (activation, Team conversion). | Event list reviewed; no content fields. | no |
| ADM-05 | **Internal support console** | Our team can look up a user's plan, usage and errors, extend a trial or issue a refund. No access to content. | Int | P1 | v1 | M | BIL-09 | [R] A 5-person team needs fast support; weak support is a recurring complaint. | Role-limited access; every action logged. | yes |

### SUP: Support

| ID | Feature | What it does (with edge cases) | Who | Pri | Phase | Size | Depends on | Why it exists | What QA tests | Proto |
|---|---|---|---|---|---|---|---|---|---|---|
| SUP-01 | **Help guides and contact** | Short fix-it guides (pasting fails, mic silent, permissions, hotkey blocked) linked from each error, plus a contact form that attaches plan and diagnostics. | All | P0 | MVP | S | NOT-01 | [R] These are Wispr's top troubleshooting topics; weak support is a repeated complaint. | Every error toast links to the right guide. | yes |
| SUP-02 | **Send diagnostics** | One click sends app logs and settings (no text or audio unless the user attaches one). | All | P0 | v1 | S | PLT-05 | [R] Superwhisper and Wispr both rely on logs for support. | Report has no content by default. | yes |
| SUP-03 | **'Meaning changed' report** | Thumbs-down on any dictation with reasons: meaning changed, wrong word, wrong format. Feeds our fidelity metric. | All | P0 | MVP | S | HIS-01 | [J] Fidelity is the product; we must measure meaning flips. | Report saved without content unless user shares it. | yes |
| SUP-04 | **Changelog, status page and outage banner** | Public changelog and status page; if our speech provider is down, the app shows a banner saying audio is kept and will retry. | All | P1 | v1 | S | None | [R] Outages and silent changes hurt trust. | Page updates on incident. | yes |

## P0 plan for the 4 + 1 team

### MVP P0 by engineer stream (weeks 1–10, private beta)

**Engineer 1: Desktop helper and insertion** (about 9.5 engineer-weeks): PLT-02 Desktop helper for Mac, PLT-03 Safe auto-update, CAP-01 Hold-to-talk hotkey, CAP-04 Cancel recording, INS-01 Insert at cursor, INS-02 Typing fallback and terminal paste, INS-05 Never type into password fields.

**Engineer 2: Speech pipeline and Faithful Mode** (about 10 engineer-weeks): CAP-05 Fast cloud transcription, CAP-06 Local audio safety buffer, CAP-09 No hallucinated text, PLT-04 Network status and degraded mode, OUT-01 Clean-up that keeps your words, OUT-02 Meaning guard, OUT-03 'What AI changed' view and raw toggle, DIC-01 Personal dictionary, PRV-01 No training by default, PRV-02 Nothing kept in the cloud.

**Engineer 3: Prompt Mode, IDE extension and setup** (about 10 engineer-weeks): CMD-01 Prompt Mode, CMD-02 IDE extension for context, ONB-03 Permission wizard and hotkey check, ONB-06 Install IDE extension step, SET-01 Hotkeys, SET-02 Microphone, PLT-05 Crash and error reporting, PRV-04 Never-listen app list, PRV-06 Context consent, SUP-03 'Meaning changed' report.

**Engineer 4: Web app, account and history** (about 9.5 engineer-weeks): PLT-01 Web app core, ONB-01 Sign up and sign in, ONB-05 Guided first dictation, CAP-03 Small movable overlay, CAP-12 Dictate in the browser, INS-03 Paste last dictation hotkey, INS-04 Nowhere to paste? Keep it, HIS-01 History list, HIS-03 Copy or re-insert, HIS-04 Retry and reprocess, HIS-06 Delete entries, PRV-05 Encrypted on-device storage, NOT-01 In-app toasts, SUP-01 Help guides and contact, ADM-04 Product analytics (no content).

QA (1 person): builds three fixed test sets in weeks 1–3 and runs them on every build: a fidelity set (300 sentences with negations, numbers and names), a code-phrase set (100 phrases) and an insertion matrix (the 15 apps our ICP uses most). Plus exploratory tests of permissions, updates and network loss, and beta bug triage.

### v1 P0 (weeks 11–26, paid launch, Team, Windows)

PLT-07 Desktop helper for Windows, ONB-02 One-question role picker, ONB-04 Microphone pick and level test, CAP-02 Hands-free toggle mode, CAP-07 Automatic retry queue, OUT-04 Clean-up levels, OUT-07 Code-aware output, CMD-03 Voice file tagging, SET-03 App behaviour, BIL-01 Plans page, BIL-02 Checkout, BIL-03 14-day Pro trial, no card, BIL-04 Manage billing, BIL-05 Failed payment grace, BIL-06 Cancel and come back, BIL-09 Plans and entitlements service, BIL-10 Team seat billing and team trial, LIM-01 Weekly word counter, LIM-02 Live usage meter, LIM-03 Early warnings, LIM-04 Soft landing at the limit, LIM-05 Server-side enforcement, TEM-01 Create a team, TEM-02 Invite teammates, TEM-03 Roles, TEM-04 Shared team dictionary and snippets, PRV-03 Data receipt, PRV-07 Delete or export my data, NOT-02 Account emails, SUP-02 Send diagnostics.

## Prototype scope

The prototype is a frontend-only Vercel app with mock data (kept in the browser) and a mock target-app panel that shows where text gets inserted. There is no backend. **99 of 122 features work** (real logic, or simulated with canned data), **4 are placeholder pages** ('coming soon': PLT-02, PLT-07, PLT-08, PLT-09) and **13 are not built**, because they need a real server, native code or infrastructure:

| ID | Feature | Why it is not built |
|---|---|---|
| PLT-03 | Safe auto-update | A native desktop updater. |
| PLT-05 | Crash and error reporting | Needs a reporting service and is invisible to users. |
| PLT-06 | Resource budget | A native performance target with nothing to show in a browser. |
| CAP-05 | Fast cloud transcription | Needs a real speech-to-text API and a server. The prototype uses canned clips. |
| CAP-13 | Offline local model | Needs an on-device speech model. |
| HIS-07 | Sync history across devices | Needs an encrypted sync server and a second device. |
| SET-06 | Settings follow your account | Needs account sync on a server. |
| BIL-09 | Plans and entitlements service | A server source of truth fed by Stripe webhooks. The prototype keeps plan state in the browser. |
| LIM-05 | Server-side enforcement | Needs a server. The prototype counts words in the browser. |
| PRV-10 | SSO and SCIM | Needs a real identity provider. |
| INT-01 | JetBrains extension | A native IDE plugin. |
| INT-04 | MCP server for dictations | Needs a running server for AI tools to call. |
| ADM-04 | Product analytics (no content) | Needs a hosted analytics tool and has nothing for a user to click. |

The 8 core flows (login, onboarding, dictation with Faithful diff and edit, Prompt Mode, history and recovery, settings, billing with mock transactions, usage meter and team admin) ship first. Stretch batches are then added one at a time, in order. The full flow-by-flow table is in [docs/prototype-scope.md](prototype-scope.md).

CMD-04 to CMD-08 and INS-07 were planned for the prototype but not built, so 19 features in all are not built.

## Deliberately not building

| What | Why not |
|---|---|
| Meeting recording and notes | [R] Otter, Granola and Wispr Notetaker are spending heavily here. We capture what you say to your computer, not what others say in meetings. |
| Android app | [R] Gboard already gives free AI dictation with code-switching on Android. Mobile is a companion, and iPhone comes first (PLT-09). |
| Full hands-free computer control | [R] Apple Voice Control, Windows Voice Access and Talon are free; it is a separate product. We ship only 'stop' and 'scratch that' later (ACC-03). |
| Healthcare and legal compliance packs | [R] Needs BAAs, EHR integrations and SOC 2 first; the wrong use of a 5-person team (Deliverable 1). |
| Free-form AI rewriting | [R] Conflicts with Faithful Mode; aggressive rewriting is the top complaint. Tone stays optional and guarded (OUT-08). |
| Lifetime licence | [J] Users like pay-once pricing, but cloud speech and AI cost money per word. Revisit only with the local model (CAP-13). |
| Our own speech model | [J] Buying a speech API is faster and good enough; our edge is fidelity, Prompt Mode and trust, not the model. |
| Admin access to dictated text | [J] Admins see totals only. Reading teammates' dictations would break our privacy promise. |
| Cloud history by default | [R] History stays on the device; sync is opt-in and encrypted, later (HIS-07). |
| Referrals, SOC 2 audit, SSO before month 6 | [J] Not needed to prove the wedge; SSO and SOC 2 come with larger customers (PRV-10). |

## What I'm unsure about

- **Web app plus helper.** The plan is one web codebase plus a thin desktop helper and an IDE extension. A pure web MVP would save about 4 engineer-weeks but break Prompt Mode in Cursor and the terminal.
- **MVP timing.** MVP P0 work is about 39 engineer-weeks against about 32 available. Week 12 is more honest than week 10.
- **Meaning guard quality.** OUT-02 is sized M, assuming a rules check (negations, numbers, names) on top of the model. If the model breaks meaning more often than rules catch, it becomes L.
- **Speech provider and cost.** The 1.5 s latency target and zero-retention terms depend on the vendor. Cost per word decides whether the 2,000-word free plan is affordable.
- **Free limit and prices.** 2,000 words a week, Pro $15 ($12 annual) and Team $18 per seat are hypotheses from Deliverable 1, not tested.
- **History vs never-lose-a-word.** If a user turns history off, retry is impossible. We say so clearly rather than keep hidden copies.
- **Evidence gaps.** Reddit was reached only second-hand through competitor blogs, and Wispr's Trustpilot page has been removed.

## Sources

- Wispr Flow help centre index: https://docs.wisprflow.ai/llms.txt (accessed 10 Dec 2026)
- Wispr Flow, Fix text not pasting after dictation: https://docs.wisprflow.ai/articles/7971211038-fix-text-not-pasting-after-dictation
- Wispr Flow, Team plans, trials and seat billing: https://docs.wisprflow.ai/articles/2458545840-faqs-for-flow-pro-team-and-flow-enterprise-plans
- Wispr Flow, Team Insights admin usage page: https://docs.wisprflow.ai/articles/5936327641-team-insights-measuring-the-impact-of-wispr-flow-rollout-admin-usage-page
- Wispr Flow pricing and features: https://wisprflow.ai/pricing
- Superwhisper docs and advanced settings: https://superwhisper.com/docs/llms.txt · https://superwhisper.com/docs/get-started/settings-advanced
- Voibe, Superwhisper review (competitor, updated 12 Oct 2026): https://www.getvoibe.com/resources/superwhisper-review.md
- MetaWhisp, Best Mac dictation app according to Reddit (competitor, 22 Oct 2026): https://metawhisp.com/blog/best-mac-dictation-app-reddit/
- DictaFlow, The Wispr Flow trust gap (competitor, 21 Feb 2026): https://dictaflow.io/blog/wispr-flow-trust-gap-viral-reddit-psa-2026.html
- Digital Trends, Wispr Flow asked its haters what was wrong: https://www.digitaltrends.com/computing/wispr-flow-asked-its-haters-what-was-wrong-and-more-than-700-people-answered/
- tl;dv, Otter pricing (limits checked 11 Nov 2026): https://tldv.io/blog/otter-pricing/
- Apple, Dictate messages and documents on Mac: https://support.apple.com/guide/mac-help/mh40584
- Subscription billing edge cases: https://dev.to/iurii_rogulia/subscription-billing-the-edge-cases-stripe-docs-skip-30lp
- G2 Wispr Flow reviews: https://www.g2.com/products/wispr-flow/reviews · Product Hunt: https://www.producthunt.com/products/wisprflow/reviews
- Deliverable 1, Customer Profiles and Targeting (ICP ranking, MVP tiers, platform timing)
