# WhisperFlow prototype: build progress

Md Misbahul Islam · 12 December 2026

The build order from `docs/prototype-scope.md`: the 8 core flows ship first in a thin version, then the 10 core features marked † are finished in two steps, then the stretch batches in the scope's order, then a final pass. Updated at the end of every step.

The scope numbers the stretch batches 9 to 19. This list numbers them 11 to 21, because steps 9 and 10 here finish the † items.

## Feature count

| Bucket | In the scope | Done in this build |
|---|---|---|
| Core (8 flows) | 65 | 65 |
| Stretch, working | 40 | 34 (step 13's 6 Command Mode extras are not built) |
| Stretch, placeholder pages (batch K) | 4 | 4 pages, not counted as working |
| Not built by design | 13 | 13 |
| **Total** | **122** | 99 working, 4 placeholders, 19 not built |

Every one of the 122 IDs appears once in the table below, in the step that counts it. A † item is counted in the step that finished it (9 or 10).

| Step | Flow | Feature IDs | Status |
|---|---|---|---|
| 1 | Login and app shell | PLT-01, ONB-01, NOT-01, SUP-01, ACC-01 | Done |
| 2 | Dictation, Faithful diff and edit | CAP-01, CAP-03, CAP-04, CAP-09, CAP-12, CAP-14, INS-01, INS-03, INS-04, OUT-01, OUT-02, OUT-03, OUT-04 | Done (CAP-02† and SUP-03† are counted in step 9) |
| 3 | History and recovery | HIS-01, HIS-02, HIS-03, HIS-06, CAP-07, PLT-04 | Done (HIS-04† is counted in step 9) |
| 4 | Prompt Mode | CMD-01, CMD-02, CMD-03, OUT-07, PRV-06 | Done |
| 5 | Billing with mock transactions | BIL-01, BIL-02, BIL-03, BIL-05, BIL-06, BIL-08 | Done (BIL-04† and BIL-10† are counted in step 10) |
| 6 | Settings | SET-01, SET-02, SET-03, DIC-01, PRV-01, PRV-03, PRV-04 | Done (SET-04† and DIC-03† are counted in step 9) |
| 7 | Onboarding | ONB-02, ONB-03, ONB-04, ONB-05 | Done (ONB-06† is counted in step 9) |
| 8 | Usage meter and team admin | LIM-01, LIM-02, LIM-03, LIM-04, TEM-01, TEM-02, TEM-03, ADM-01, ADM-02 | Done (TEM-04† and TEM-05† are counted in step 10) |
| 9 | Finish † items, part 1 | CAP-02, SUP-03, HIS-04, ONB-06, SET-04, DIC-03 | Done |
| 10 | Finish † items, part 2 | BIL-04, BIL-10, TEM-04, TEM-05 | Done |
| 11 | Stretch D: Privacy center | PRV-02, PRV-05, PRV-07, PRV-08, PRV-09, CAP-06 | Done |
| 12 | Stretch B: Smart output, insertion and reliability | OUT-05, OUT-06, OUT-08, INS-02, INS-05, INS-06, CAP-08 | Done |
| 13 | Stretch A: Prompt and Command Mode extras | CMD-04, CMD-05, CMD-06, CMD-07, CMD-08, INS-07 | Not built: this step was skipped. A generic confirm card was added in step 14 for the integrations, but no CMD feature is counted |
| 14 | Stretch H: Integrations | INT-02, INT-03 | Done (built before step 13; see the note) |
| 15 | Stretch C: Personalization and language | DIC-02, SET-05, HIS-05, CAP-10, CAP-11, ONB-07 | Done |
| 16 | Stretch F: Plan changes | BIL-07, BIL-11, BIL-12, LIM-06 | Done |
| 17 | Stretch J: Admin extras | ADM-03, ADM-05 | Done |
| 18 | Stretch I: Accessibility extras | ACC-02, ACC-03 | Done |
| 19 | Stretch E: Support and status | SUP-02, SUP-04 | Done |
| 20 | Stretch G: Notifications | NOT-02, NOT-03, NOT-04 | Done |
| 21 | Placeholder batch K: Platform pages | PLT-02, PLT-07, PLT-08, PLT-09 (placeholder pages, not counted as working) | Done (placeholder pages only, not counted as working features) |
| 22 | Final pass | All flows: keyboard pass, contrast, reduced motion, every Judge tools button, numbers check against the scope | Done |
| Not built | Needs a server, native code or infrastructure (scope section 8) | CAP-05, CAP-13, BIL-09, LIM-05, ADM-04, HIS-07, SET-06, PLT-03, PLT-05, PLT-06, INT-01, INT-04, PRV-10 | Not built, by design |

## Step log

### Step 1: Login and app shell (done)

- `/login`: password sign-in for both demo accounts, clear errors, "Email me a sign-in link" with "Check your inbox" and "Open demo link". The demo accounts card shows both emails, the password and what each account shows.
- App shell under `src/app/(app)/`: fixed top bar (logo, empty slot for the step 8 word meter, account menu with email, plan badge, Sign out), left nav with `aria-current`, Team only for pro@, sign-in guard, focus to the page h1 after a route change, skip link, landmarks.
- Toasts (sonner, bottom right) through `notify.success`, `notify.info`, `notify.error`. Errors carry a "How to fix" link to their help guide.
- `/help`: four guides as static pages (`/help/pasting-fails`, `/help/mic-is-silent`, `/help/permissions`, `/help/hotkey-blocked`) and a contact form that saves to localStorage.
- Judge tools drawer: "Reset demo data" and "Show a sample error" work. The other four buttons say which step brings them.
- State: one zustand store, saved under `wf:v1:<email>` and `wf:v1:session`, with a seed per account.

### Step 2: Dictation, Faithful diff and edit (done)

Done: CAP-01, CAP-03, CAP-04, CAP-09, CAP-12, CAP-14, INS-01, INS-03, INS-04, OUT-01, OUT-02, OUT-03, OUT-04. Left for step 9: CAP-02 (hands-free) and SUP-03 (meaning-changed report).

- `/dictate`: seven canned clips (`src/lib/mock/clips.ts`), four mock target apps plus "In this page" with Copy, a simulated cursor per app and a visible "No text field in focus" state.
- Hold to record: the button (mouse, touch, Space or Enter) or Alt+Space anywhere on the page. Taps under 0.3 s show "Hold a little longer". Processing takes 800 ms. Esc cancels during recording or processing.
- Overlay pill: Recording (timer, level bars), Processing, Done, Cancelled, "Didn't hear anything". Drag it, or focus it and use the arrow keys. Its spot is saved per account.
- Clean-up levels Off, Light, Standard (default Standard), saved per account.
- Meaning guard (`src/lib/guard.ts`): negations, numbers, dates, money and names. The guard clip's Standard output drops the "not" and the guard restores the sentence.
- Silence filter (`src/lib/silence.ts`): empty audio or a known invented line inserts and saves nothing.
- Insert once at the cursor, or save as "not inserted" with a Copy action. Alt+Shift+V pastes the last dictation. Every finished dictation writes a history entry.
- What AI changed: raw and cleaned side by side with a live word diff (`src/lib/diff.ts`), a Raw / Cleaned toggle, edit and Re-insert.
- Transcribe a file: MP3, M4A, WAV map to one canned transcript; other types and files over 30 minutes show an error with a help link.
- Store: clean-up level, hotkeys (Alt+Space, Alt+Shift+V), pill position and history per account.
- `npm run check:logic` runs the guard, silence and diff checks against every clip.

### Step 3: History and recovery (done)

Done: HIS-01, HIS-02, HIS-03, HIS-06, CAP-07, PLT-04. Left for step 9: HIS-04 (re-run an entry as raw, clean or prompt).

- Seed (`src/lib/mock/history.ts`): 25 entries per account over two weeks, in all four mock apps and "In this page". One "needs retry", one "not inserted", two mention an invoice. Reset demo data restores it.
- `/history`: newest first, grouped by day (Today, Yesterday, then dates). Each row shows app, time, words, mode, level and status, the text, and "What AI changed" (the same panel as Dictate, now `src/components/dictate/changes-panel.tsx`). A banner counts entries that didn't reach an app and filters to them. 50 entries at a time with "Show more".
- Search (`src/lib/history-search.ts`): every word must appear in the cleaned or raw text, plus an app filter and a date filter. Matches are highlighted; a result count and a "No matches" state.
- Copy (clipboard) and Insert into the Dictate field that last had the cursor. The Dictate fields and cursor now live in the store. With no field in focus, the step 2 message shows.
- Delete one, several (checkboxes) or all (a confirm dialog). Every delete offers Undo for 5 seconds.
- Offline (`src/lib/online.ts`): navigator.onLine and its events plus the Judge tools "Go offline" switch. A banner in the app shell; dictating saves as "Offline, will retry".
- Retry (`src/components/app/retry-queue.tsx`): back online, queued entries show Retrying and try again after 1 s, 2 s, 4 s; the first try after a reconnect fails, so the backoff shows. A success becomes "Inserted to History" and never goes into the open app. The seeded "needs retry" entry has a Retry button.
- Status changes are read out through an aria-live region. Row actions are named with the entry's time.

### Step 4: Prompt Mode (done)

Done: CMD-01, CMD-02, CMD-03, OUT-07, PRV-06.

- Workspace (`src/lib/mock/workspace.ts`): 15 files, including `src/auth/auth.service.ts` and `src/legacy/auth-service.ts`. The open file is `auth.service.ts` with lines 40 to 44 (`refreshToken`) selected.
- Three prompt clips in `src/lib/mock/clips.ts`: the landing page's token-refresh ramble, one where "the auth service" matches two files, and a short rename that stays one line. The canned prompts hold only what was said, in spoken form.
- Prompt Mode in Code editor and AI chat: hold Alt+P (saved with the other hotkeys) or "Hold for Prompt Mode". Elsewhere a hint offers to switch targets. The pill shows "Prompt" while recording. Reuses Esc cancel, the 0.3 s tap rule, the silence filter and history saving.
- Consent once (PRV-06): a focus-trapped dialog lists what is sent and what never is, with Allow and Not now, saved per account. Not now still works, with no context. Help explains how to change the answer.
- Context chip (CMD-02): "@auth.service.ts, lines 40 to 44" with a popover of the exact payload, read only while the hotkey is held.
- File tagging (`src/lib/file-match.ts`): spoken file phrases match workspace names after normalising dots, dashes, camel case and spaces. One match becomes an @tag; with two, the open file wins and the other is one click away; with none, the words stay.
- Code terms (`src/lib/code-terms.ts`): "camel case get user" to `getUser`, "snake case user id" to `user_id`, "dot ts" to `.ts`, and identifiers and file names in backticks. @tags stay as they are.
- Prompt preview with Goal, Context, Constraints and Steps, Edit, Insert and Copy. Insert puts the prompt once into the editor's agent chat box or the AI chat box and saves History mode "prompt". "What AI changed" shows the ramble with each section's source words lit on hover or focus, and every file tag and code term it made.
- The Code editor target's field is now its agent chat box (it was a commit message box), with the open file and its selection shown above.
- `npm run check:logic` covers file tagging, code terms and the three prompts.

### Step 5: Billing with mock transactions (done)

Done: BIL-01, BIL-02, BIL-03, BIL-05, BIL-06, BIL-08. Left for step 9: BIL-04 (billing portal) and BIL-10 (team seats).

- Demo clock: an offset in days in the store (saved under `wf:v1:clock`) and `now()` in `src/lib/clock.ts`, used by every date check. Reset demo data sets it to 0. New history entries are stamped with the demo clock.
- Plan state machine (`src/lib/billing.ts`), pure functions: startTrial, checkout, failNextRenewal, cancel, reactivate, refund, dropToFree, and resolve for what the clock causes (grace runs out, a cancel takes effect). demo@ starts on Free with the trial unused; pro@ on Pro, billed annually, first paid 20 days ago.
- Plans (BIL-01): the landing page's three plans and copy, now in `src/lib/mock/plans.ts` and shared by both pages, with a Monthly / Annual switch, the current plan marked and the hypotheses note.
- Trial (BIL-03): "Try Pro free for 14 days, no card needed", once per account. A countdown on /billing and a plan badge in the top bar. Judge tools "Jump to day 14 of the trial" moves the clock and opens the trial-end card: choose a plan or continue on Free, with nothing deleted and any dictation in progress finishing.
- Checkout (BIL-02): a test-mode dialog with card number, expiry, CVC and name, real Luhn and expiry checks, inline announced errors, and the three test cards. The decline links to a new "Your card was declined" help guide; the 3-D Secure card opens a "Confirm with your bank" dialog with Approve and Fail.
- Failed payment grace (BIL-05): Judge tools "Fail the next renewal" sets past due with 7 days of grace and a banner on every app page with "Update card". After the grace end the account moves to Free and keeps its data.
- Cancel and come back (BIL-06): a one-question survey (4 reasons and an optional note), then "Pro until <date>" and Reactivate.
- Refund (BIL-08): offered only within 14 days of the first payment, once, with a confirm dialog; otherwise the page says why.
- Payments table with payments, failed renewals and refunds.
- Judge tools also has "Move 1 week ahead" and a readout of the demo clock, so the grace end can be reached.
- `npm run check:logic` covers the state machine and the card checks.

### Step 6: Settings (done)

Done: SET-01, SET-02, SET-03, DIC-01, PRV-01, PRV-03, PRV-04. Left for later: SET-04 (per-app rules, a Rules tab after App) and DIC-03 (snippets, a section under the dictionary).

- /settings has five tabs (Hotkeys, Mic, App, Dictionary, Privacy) on the WAI-ARIA tabs pattern: arrow keys, Home and End, the tab in the URL hash. Every change saves to the store at once with a small "Saved" toast.
- Hotkeys (SET-01): dictation, Prompt Mode, paste-last and a command slot for later. "Change" listens for the next combo and Esc cancels. A clash with another WhisperFlow hotkey or a common system or browser shortcut (Ctrl or Cmd with C, V, X, Z, T, W, Tab and more) is refused with an announced reason. A combo also needs Alt, Ctrl or Cmd. Restore defaults. Dictate uses the new keys at once.
- Mic (SET-02): Built-in microphone (system default), USB headset, Wireless earbuds. "Simulate disconnect" removes the picked mic, falls back to the default and says so in a toast; "Plug mics back in" undoes it. Dictate and the pill show the active mic.
- App (SET-03): start and stop sounds (a soft Web Audio tone on Dictate), the overlay pill (off shows the status next to the record button), launch at login and menu bar (saved for the desktop app).
- Dictionary (DIC-01): 10 seed terms per account, no kubectl. Add with an optional "sounds like", edit, delete, case kept exactly, duplicates refused. On Dictate it runs after clean-up and before the meaning guard; replaced words are marked "From your dictionary" on the result and in the diff. New clip "Command with a tech term" says "cube cuttle".
- Privacy: the training switch, off by default (PRV-01); the never-listen list seeded with Password manager and Banking app (PRV-04), where Dictate disables the record button and hotkeys and nothing is read or inserted (inserting from History too); Reset Prompt Mode consent, with the Help line pointing here.
- Data receipt (PRV-03): on the latest result, the prompt result and every History entry. Where it went (mock providers and regions in `src/lib/mock/settings.ts`), what was kept and whether it was used for training, which follows the switch.
- `npm run check:logic` covers the dictionary and the hotkey rules.

### Step 7: Onboarding (done)

Done: ONB-02, ONB-03, ONB-04, ONB-05. Left for later: ONB-06 (IDE extension step), with a slot after the mic step.

- Each account has `onboardingDone` (false in the seed). Sign-in goes to /welcome until it is true; Finish or Skip setup sets it and goes to /dictate. Settings, App tab, has a Health check card with "Run setup again", which keeps the answers. Reset demo data sets it back to false.
- /welcome is a focused page outside the app shell: logo, "Step N of 4", Back, Next or Finish, and Skip setup on every step. Each step's h1 takes focus and the step is announced.
- Role (ONB-02): "What do you mostly write?" Code prompts sets Code editor, Light and a Prompt Mode tip on Dictate; Messages and email sets Chat and Standard; Both sets Chat, Standard and the tip. Skipping keeps the current defaults.
- Permissions (ONB-03): Microphone and Accessibility, each with Grant (a short fake progress, then a green tick), Deny (an amber state with the permissions help guide; Next still works) and "Open System Settings (mock)". Then a real test of the dictation hotkey from the store, and "Simulate a blocked hotkey" with the Secure Input warning and the hotkey-blocked guide.
- Mic (ONB-04), the one real audio feature: the mock mic list and a live level bar from getUserMedia and an AnalyserNode, role="meter". Quiet for 3 seconds shows "We can barely hear you." If the browser blocks the mic, a sample level moves with "Mic blocked by the browser". Tracks stop and the audio context closes when leaving the step. Reduced motion shows the level as a number.
- First dictation (ONB-05): the guard clip as the sentence to say, Hold to record (button, Space or Enter, or the hotkey) through the real pipeline (level, dictionary, meaning guard), the diff open, a line that "can't" and "$400" were kept, saved to History from "In this page". Finish shows "You're set up" on Dictate.

### Step 8: Usage meter and team admin (done)

Done: LIM-01, LIM-02, LIM-03, LIM-04, TEM-01, TEM-02, TEM-03, ADM-01, ADM-02. Left for the next step: TEM-04 (shared dictionary and snippets) and TEM-05 (leaving or removing), each with its section on /team.

With this step all 8 core flows work in a thin version: login and app shell, onboarding, dictate, history and recovery, Prompt Mode, settings, plan and billing, and the usage meter with team admin.

- Word counter (LIM-01), `src/lib/usage.ts`: this week's words are History entries that delivered text (inserted, not inserted, retried) since Monday 00:00 local time on the demo clock, plus a per-account adjustment that only counts in the week it was made for. demo@ starts at exactly 1,200 of 2,000. Cancelled, silent, failed and still-retrying dictations don't count. The limit applies only to Free; trial, Pro and Team have none.
- Meter (LIM-02): in the top bar ("1,200 of 2,000 words this week", amber bar with ticks at 80% and 95%, "Resets Monday" on hover or focus; "1,200 / 2,000" on phones), "No weekly limit" on paid plans, and a card on /billing for Free. It updates after each dictation.
- Judge tools "Add 250 words": 1,450, 1,700, 1,950, 2,200.
- Warnings (LIM-03): one toast at 80% and one at 95%, saved per week so a reload doesn't repeat them; a new week clears them.
- Soft landing (LIM-04): the dictation that crosses the limit finishes and inserts; the next one on Dictate (dictation, Prompt Mode or file) doesn't record and shows the reset time, Upgrade and Start free trial. Paste-last and History copy and insert still work. Upgrading or starting the trial lifts the block at once.
- Team seed (`src/lib/mock/team.ts`): pro@ owns "Tinroof": owner, 1 admin, 4 members (one invited), 5 shared terms, weekly totals. Team shows in the nav for Pro and trial users and anyone on a team.
- Create a team (TEM-01): a Pro or trial user with no team names one and becomes owner; its totals start from their own week.
- Invite (TEM-02): several emails at once, validated, with a clear message for anyone already on the team; copy the invite link. Invites expire 14 days out and have "Accept as this person (demo)".
- Roles (TEM-03), `src/lib/team.ts`: owner and admins invite and change roles; members see the page read-only with who to ask. Exactly one owner: making someone owner asks to confirm and moves the old owner to admin. "View as member (demo)" switch.
- Usage dashboard (ADM-01): words, active users, minutes saved and top apps, with "Admins see totals, never anyone's text."
- Members and seats (ADM-02): a table with caption and header cells, role selects labelled with each name, sortable by name and last active.
- `npm run check:logic` covers the week, counting, warnings, roles, invites and the single owner.

### Step 9: Finish † items, part 1 (done)

Done: CAP-02, SUP-03, HIS-04, ONB-06, SET-04, DIC-03. The step 9 and 10 rows were regrouped to match: BIL-04, BIL-10, TEM-04 and TEM-05 move to step 10.

- Hands-free (CAP-02): double-tap the dictation hotkey (two taps within 400 ms) or the Hands-free button to start; a tap or the button stops it. The pill shows "Hands-free" and a timer. The clip plays, then silence is counted and it stops after 30 s, or 5 s with "Demo: auto-stop after 5 s". Esc cancels. A first short tap waits 400 ms before "Hold a little longer", so the 0.3 s rule never blocks the double tap. Start and stop are announced.
- "Meaning changed" report (SUP-03): Report on the latest result and on every History entry with audio. A focus-trapped dialog with three reasons, an optional note and an unticked "Attach the raw and cleaned text". Reports are saved, the entry shows "Reported", and Help shows your report count.
- Re-run (HIS-04): each History entry with audio has Re-run as Raw, Clean (today's level, dictionary, snippets and guard) or Prompt (the clip's prompt, or Goal only from the cleaned words). The result shows with the diff; replace the entry's text or keep the old one. Entries older than 7 days say "Audio deleted after 7 days. Text only." and keep Copy, Insert and Delete. Retry on "needs retry" stays. A "cube cuttle" entry from 3 days ago was added to the seed so a new dictionary word shows on re-run.
- IDE extension (ONB-06): a setup step after the mic for code prompts or both, with Install for VS Code or Cursor (a short fake install, then Connected) and Skip for now. Settings, App tab has the same control and Remove. pro@ starts with it, demo@ without. Prompt Mode reads the open file only with the extension and consent; otherwise it says "Add the IDE extension for file context".
- Per-app rules (SET-04): a Rules tab with default mode (Prompt only for Code editor and AI chat), clean-up level and "Turn dictation off" for each app. Dictate applies the rule on switching target and shows a line like "Rule for Email: Light clean-up". Dictation off blocks like the never-listen list with its own message. The onboarding defaults stay the fallback.
- Snippets (DIC-03): a Snippets section on the Dictionary tab with three seeds (calendar link, address, standup template); add, edit, delete; a cue needs two words. The pipeline expands cues after the dictionary and before the guard, and the diff marks them "Snippet". New clip "Snippet cue".
- `npm run check:logic` covers snippets, the 7-day audio rule, the goal-only prompt and the rules.

### Step 10: Finish † items, part 2 (done)

Done: BIL-04, BIL-10, TEM-04, TEM-05. With this step all 65 core features (steps 1 to 10) are done.

- Billing portal (BIL-04), /billing/portal from "Manage billing", marked "Test mode portal". Payment method shows the saved test card and "Update card" reuses the checkout form and test cards (nothing is charged). Invoices: pro@ has 3 seed invoices (two months of Pro monthly, then annual), plus every payment, refund and team line made in the demo, numbered in date order, each with a Download button named for its invoice that saves an HTML invoice made in the browser. Billing details: company, address, country and tax ID with format checks (EU VAT with the country prefix, UK VAT, US EIN), saved and printed on downloads.
- Team seat billing and trial (BIL-10), in `src/lib/billing.ts`: the team has its own subscription at $18 a seat a month billed annually; seats are active members and invites aren't billed until accepted. Accepting mid-term shows "Accepting adds $97.64 today for the rest of this period" first, then adds a prorated invoice line ($216 x days left / 365). A new team gets a 14-day trial with a countdown, then 3 days of grace with "Add billing to keep your team", then it's paused (nothing deleted, members on their own plans, shared terms stop) until "Add billing". Judge tools "Jump to day 14" moves a team trial on when no personal trial runs. Seats, price per seat, next invoice and period end show on /team for the owner and admins and on /billing for the owner.
- Shared terms (TEM-04): 5 terms and 2 snippets on /team, with add, edit and delete, and "Who can add" (everyone or admins only) for the owner and admins; members see a read-only list. Dictate applies them after personal ones (personal wins on a clash) and marks them "From your team". Settings, Dictionary lists them read-only with a "Team" label. New clip "Team terms".
- Leaving (TEM-05): the owner and admins remove people from the members table with a confirm that says where they go (Free, or their own Pro), that their history stays on their device, and the seat credit at the next invoice (not a refund). A member leaves from "Leave the team"; the owner has to make someone else owner first.
- `npm run check:logic` covers invoices, tax IDs, proration, the team trial, grace and pause, seat credits, shared terms and the leave rules.

### Step 11: Stretch D, Privacy center (done)

Done: PRV-02, PRV-05, PRV-07, PRV-08, PRV-09, CAP-06. The Privacy center is at /settings/privacy, linked from the Settings Privacy tab.

- Privacy panel (PRV-08): "What is stored where" (text, audio and settings on this device, account and plan on our server, your words in the cloud never), then every privacy control. The training switch, never-listen list and Prompt Mode consent are the same component and store fields as the Settings Privacy tab, so there is one source of truth. Data receipts link to History and Dictate.
- Nothing kept in the cloud (PRV-02): the landing page's words, the two zero-retention providers with their region, marked "Simulated: a policy, not something the browser can prove."
- Audio safety buffer (CAP-06): keep audio for 1, 7 (default) or 30 days, and "Delete all saved audio now". History follows the setting: entries without audio say "Audio deleted" and lose Re-run, What AI changed and Report (the step 9 rule, now driven by the setting). The page shows how many entries still have audio.
- Encrypted on this device (PRV-05): marked simulated. Sign out, from the account menu or here, now warns "Signing out deletes your history and saved audio from this device." Confirm removes the account's local data and signs out; the next sign-in seeds it again. Cancel stays signed in.
- Export and delete (PRV-07): real Markdown and CSV downloads built from the store (date, app, mode, words, final text) with a dated file name. Delete my account asks you to type DELETE, says server data goes within 30 days and local data now, then signs out with a toast on /login; the demo account comes back seeded on the next sign-in.
- Signed-in devices (PRV-09): this browser (marked "This device", not removable here), a work laptop and a phone with city and last active. Sign out one, or all others with a confirm.
- `npm run check:logic` covers the audio rule and the Markdown and CSV export.

### Step 12: Stretch B, smart output, insertion and reliability (done)

Done: OUT-05, OUT-06, OUT-08, INS-02, INS-05, INS-06, CAP-08.

- New clips: Spoken formatting, Self-correction, Message for the terminal and Long recap (4 min 40 s). Chat has a canned casual variant and Email a canned polished one.
- Spoken formatting (OUT-05), `src/lib/formatting.ts`: "new line", "new paragraph", "bullet" and "number one, number two" become line breaks, paragraphs and lists, with clean-up on. "bullet" is a command only at the start of a line or inside a list it started, and never in "bullet point", so "the bullet point is wrong" stays as words. The commands show as removed in the diff.
- Self-corrections (OUT-06), `src/lib/corrections.ts`: "no wait" and "I mean" between commas always correct; "sorry" and "actually" only when the new word is the same kind (a day, a number, a name) or repeats a word, so an apology stays. The result and the diff say "Corrected: Tuesday to Thursday". The meaning guard checks against your words with your own corrections applied, so it never restores Tuesday. The guard also now matches a word followed by a colon ("today:").
- Per-app tone (OUT-08): a Tone select per app on Settings, Rules (Off by default, Casual, Polished). With tone on, the clip's canned variant is used when it has one, the guard still checks it, and the result says "Casual tone" or "Polished tone". With tone off, results are exactly as before.
- Terminal and typing fallback (INS-02): a sixth target, Terminal, in the ink colour with a caret only while focused. Text is typed in quickly as keystrokes, and a two-line prompt arrives as one message. Chat has a "Blocks paste" demo switch that falls back to typing. Both say "Typed as keystrokes". Prompt Mode also works in Terminal.
- Password fields (INS-05): Email has an "Account password" field. With the cursor there, a dictation or paste-last is blocked with "WhisperFlow never types into password fields" and a link to a new help guide, and the dictation is saved to History as not inserted.
- Auto-send (INS-06): holding Shift on release (button, Space or Enter, or the hotkey) inserts, then sends. Chat and AI chat show a sent message; Terminal shows the agent's reply. The pill says "Sent". Without Shift nothing is sent.
- Long dictations (CAP-08): at 4:30 the pill shows "30 seconds left" with a toast; at 5:00 recording stops by itself, keeps everything and says "Stopped at the 5 minute limit. Nothing was cut." A "Demo: speed up time" switch runs the timer 20 times faster. Hands-free follows the same cap.
- Fixed while testing: the app shell moved focus to the page heading on every account update, so clicking or tabbing into a mock field lost focus. It now moves focus only on a route change.
- `npm run check:logic` covers formatting, the bullet edge cases, corrections and the guard, tone, the terminal clip, and that the earlier clips have no commands or corrections.

### Step 14: Stretch H, integrations (done)

Done: INT-02, INT-03. Generic names: "Team chat" and "Issue tracker".

Note: step 13 (Command Mode extras, including the CMD-08 confirm card) is not built yet. This step needed a confirm card and the command hotkey, so it adds a small generic `ConfirmCard` (`src/components/dictate/confirm-card.tsx`) and wires the command hotkey (Alt+K, from SET-01) only for these integration commands. Step 13 can reuse both. No CMD feature is counted as done here.

- Mock destinations (`src/lib/mock/integrations.ts`): Team chat with #eng, #design and #support (3 or 4 seed messages each, Mehnaz R. and Rafi S. from the landing page) and an Issue tracker with TIN-101 to TIN-104. Saved per account and restored by Reset demo data.
- /integrations (nav item after Help): a card for each with Connect (a short "Connecting" step, then "Connected as <email>") and Disconnect. demo@ starts disconnected, pro@ connected. Below: the channel view and the ticket list. A link like /integrations#msg-… or #ticket-TIN-105 opens the right channel or ticket, highlights it and moves focus to it.
- Voice commands on Dictate: a "Voice commands" card with three command clips ("post this to #eng", "turn this into a ticket", and "post this to #random" to show the error), a hold button and the command hotkey. A command acts on text selected in a mock field, or on the latest dictation. The latest result also has a "Send to" menu.
- Post to Team chat (INT-02), `src/lib/integrations.ts`: the channel is parsed from the command; an unknown one shows "No channel called #random" with the list. The confirm card shows "Team chat, #eng" and the exact text. Confirm adds the message as you with the time, and the toast's "View in #eng" opens it highlighted.
- Create a ticket (INT-03): the title is the first sentence, cut at a word near 60 characters, and the rest is the description, as said. Both are editable in the confirm card. Confirm creates the next id (TIN-105 and on) as Todo, with "View ticket" in the toast.
- Not connected: "Connect Team chat first" (or Issue tracker) with a link to /integrations. Esc or Cancel sends nothing.
- History: each post or ticket adds "Posted to #eng" or "Created TIN-105" to the entry it came from, linked to the message or ticket.
- `npm run check:logic` covers command parsing, the ticket title and description (nothing added or lost) and the next ticket id.

### Step 15: Stretch C, personalization and language (done)

Done: DIC-02, SET-05, HIS-05, CAP-10, CAP-11, ONB-07.

- Learn from my fixes (DIC-02), `src/lib/learn.ts`: History entries have Edit (inline). When a save replaces one word or a phrase of up to three words ("cube cuttle" to "kubectl"), the row asks "Add kubectl to your dictionary?" with the old words as the sounds-like hint. Yes adds it to the same dictionary as Settings; No remembers the pair so it isn't offered again.
- English spelling (SET-05), `src/lib/spelling.ts`: US or UK English on Settings, App. About 35 US to UK pairs (color, organize, center, license, canceled and more) are applied as the last pipeline step, after the meaning guard; words in backticks and names stay. Dates follow it: "Dec 12" or "12 Dec" on results, and the day headings in History. Results show "UK spelling".
- Play audio (HIS-05): History rows that still have audio (the step 11 retention) have Play, Pause or Resume, and Stop, with a progress line and "Sample playback, read by your browser". The browser reads the raw text with speechSynthesis; without it, a clear message shows. Rows without audio have no Play.
- Language clips: a Bangla message in Bangla script (a name, a time and a number) and a mixed Bangla and English clip in Latin script, each with a canned English version.
- Language check (CAP-10), `src/lib/language.ts`: mostly non-Latin letters, or mostly words from a short list of Bangla and Hindi words written in Latin script, counts as another language. "Translate other languages to English" on Settings, App is off by default; then nothing is inserted or saved, and Dictate says "This sounded like Bangla. WhisperFlow writes English for now. Turn on translation in Settings."
- Mixed language in, English out (CAP-11): with translation on, the English version is used and shown next to the original ("Original" and "English") on the result and in What AI changed. The meaning guard checks across the two: every name, time and number in the original must be in the English, and the result says which are missing if any. History keeps both.
- Seed your dictionary (ONB-07): "Paste a list" on Settings, Dictionary and as an optional setup step after the editor extension step. Split by line or comma, trimmed, empty lines dropped, duplicates removed case-insensitively (first spelling kept, so iOS stays iOS), known terms skipped, then "Added 12 terms, skipped 3 duplicates". 1,100 pasted lines take about a third of a second; the dictionary shows 50 a page.
- `npm run check:logic` covers the fix diff, UK spelling (backticks, names), date formats, language detection on every clip, the cross-language guard, and parsing 1,500 lines.

### Step 16: Stretch F, plan changes (done)

Done: BIL-07, BIL-11, BIL-12, LIM-06. Every date uses the demo clock.

- Upgrade and downgrade (BIL-07), pure functions in `src/lib/billing.ts`. Upgrades (Pro monthly to Pro annual, Pro to Team) take effect now. The preview is a table: credit for the unused days (what this period cost, times the time left over its length), the new plan's price from today, the subtotal, tax and the total due today, to the cent. Confirm charges the saved test card and adds an invoice line (or opens checkout if no card is saved). Downgrades (Pro annual to Pro monthly, Team to Pro) are scheduled for the period end: "Changes to Pro monthly on <date>. You keep everything until then." with "Keep my current plan". The scheduled change shows on /billing and in the portal, and Judge tools "Jump to period end" applies it. Checked by hand: 24 of 31 days left on $15 gives a $11.61 credit and $132.39 due for Pro annual.
- Sales tax and VAT (BIL-11): sample rates in `src/lib/mock/tax.ts` (US 0% with a by-state note, UK 20% VAT, Germany 19% VAT, Bangladesh 15% VAT), labelled "Sample rates for this demo". Checkout has a billing country select and a tax line; the proration preview and invoices (table and download) show tax too. A valid German VAT number in the portal (the step 10 check) gives "VAT reverse-charged" at 0%, printed on the invoice.
- Regional pricing (BIL-12): Bangladesh, India, Pakistan and Indonesia get Pro at $6 a month ($5 a month billed annually), in `src/lib/mock/regional.ts`. The plans section has a billing country picker that defaults to the saved country; Pro shows "Regional price for <country>. A price hypothesis we are testing." and checkout charges it. The picker, checkout and the portal share one saved billing country.
- Fair use (LIM-06): the plans section, and /billing on Pro and Team, say "Pro has no weekly word limit. If use is extreme (for example 200,000 words a week) we may reach out to check it is you. We never block you." Judge tools "Simulate extreme use" shows a calm notice on a paid account and dictation keeps working; on Free it explains that Free has its 2,000-word limit.
- `npm run check:logic` covers the proration example, scheduling, undo and the period-end change, tax per country, reverse charge, regional prices and checkout with tax.

### Step 17: Stretch J, admin extras (done)

Done: ADM-03, ADM-05.

- Team policies (ADM-03), `src/lib/policy.ts`: a Policies tab on /team, editable by the owner and admins, read-only for members (View as member shows it that way): lock training off for everyone, maximum history retention (None, 30 days, 7 days) and blocked apps for everyone (the mock target apps, Terminal included). One function, `effectiveSettings(account)`, merges personal settings with the team's policies and the policy wins; Dictate, History, Settings, the Privacy center and data receipts read from it. Locked settings show a lock and "Set by your team admin (Tinroof)" in text instead of the control; team-blocked apps can't be removed from the never-listen list; History hides entries older than the cap with a note, and audio retention is capped to it. Personal settings aren't changed, so leaving the team (or being removed) brings them back, which the leave and remove dialogs now say.
- Support console (ADM-05) at /console, reached only from "Support console (internal)" in Judge tools, with the banner "Internal tool for the WhisperFlow support team. No access to anyone's dictated text." Five seeded users (`src/lib/mock/console.ts`) plus the two demo accounts read live from the store: plan, trial, weekly words, history count, last active, error codes and times, payments. Search by email or name; a detail view that says "content is never visible here" where text would be. Actions need a confirm and a reason: "Extend trial by 7 days" (only while trialing; for demo@ it changes the real trial end) and "Issue refund" on a payment (for the demo accounts the same refund function as BIL-08, with a support option that works outside the 14-day window and is labelled "Support refund"). Every action goes into an audit log on the page (who, what, which user, when, why), saved and cleared by Reset demo data.
- `npm run check:logic` covers the policy merge and retention, support refunds and trial extension.

### Step 18: Stretch I, accessibility extras (done)

Done: ACC-02, ACC-03.

- Announcements (ACC-02), `src/lib/announce.ts` and `src/components/app/announcer.tsx`: one shared polite live region for pill states (Recording, Hands-free on, Processing, Inserted into <app>, Saved to History, Cancelled, Didn't hear anything, Offline will retry, Sent, Stopped by voice) and an assertive one for failures. The same message within 2 seconds is spoken once. In development a small "Announcements (dev only)" log and `window.__wfAnnouncements` show what was announced; neither is in the production build.
- Display options (ACC-02), Settings, Accessibility tab: Larger overlay (about 1.5 times, bigger text, a 3px high-contrast outline, drag position kept inside the window), Reduce motion (on top of the system setting: a flag on <html> read by the global CSS, the useReducedMotion hook and Framer's MotionConfig, so the pill, level bars, typing, the drawer and onboarding all stop moving), and Show text status next to the pill.
- Voice stop and correct (ACC-03), `src/lib/voice-commands.ts`: "scratch that" as its own sentence removes the sentence before it, before the guard, which treats it as intended; the result and the diff say "Scratched". In hands-free, a clip ending with "stop" as its own clause ends hands-free at the end of the clip, the word isn't inserted, and the pill says "Stopped by voice". "Don't stop the build" stays as words and doesn't end it.
- Accessibility check: axe-core (run from a scratch folder, not added to the project) on /login, /welcome, /dictate (with a result and the diff), /history, every Settings tab, /billing (and its cancel dialog), /team, /help, the portal, the Privacy center, /integrations, /console and the Judge tools drawer found 0 violations at any impact. A keyboard sweep of the eight main pages found every stop with a visible focus ring and no traps. Fixed while testing: the onboarding mic meter used Framer's hook directly, so it ignored the app's Reduce motion switch.

### Step 19: Stretch E, support and status (done)

Done: SUP-02, SUP-04.

- Send diagnostics (SUP-02), `src/lib/diagnostics.ts`: a "Send diagnostics" card on /help. Preview shows the exact bundle as formatted JSON in a labelled block, built live from the store: app version, browser and OS, plan, settings (hotkeys, levels, rules, toggles, with team policies applied), the last 20 events (type, time, status, error code), counts and online state. A sanitizer drops any content-carrying key and any email address; a dev-only check logs an error if history text or dictionary terms appear, and `npm run check:logic` checks the same on the seed. An unticked "Attach the last dictation (text only)" adds that one entry. Send saves it with a reference like DX-4821. The contact form has "Include diagnostics" with the same bundle.
- Changelog (SUP-04): public /changelog with 5 entries from `src/lib/mock/changelog.ts`.
- Status page (SUP-04): public /status with Sign-in, Speech recognition, Clean-up, Billing and Website, each with its state in words and a 30-day bar (one past incident 12 days ago, with its note), from `src/lib/mock/status.ts`, plus a demo outage control. Both pages are linked from the landing page footer and from /help.
- Outage banner (SUP-04): Judge tools "Speech provider outage" (also on /status). /status shows Speech recognition as Outage with an incident note; the app shell shows "Our speech provider is down. Your audio is kept on this device and will be sent when it's back."; dictations are saved as "Will retry" and not inserted; ending the outage retries them into History with the step 3 backoff. Offline wins: only one banner at a time.
- The landing page footer gained the two links; the design gate passes again (the heading waiver was retargeted to the same group of headings, now reported under h2#prompt-title).

### Step 20: Stretch G, notifications (done)

Done: NOT-02, NOT-03, NOT-04.

- Outbox: /outbox ("Outbox (demo)" in the nav after Help), labelled "Emails WhisperFlow would send. Nothing is really sent." A list of buttons (subject, date, unread dot) and the selected email rendered as a plain email with a heading. Saved per account; Reset demo data clears it.
- Account emails (NOT-02), `src/lib/emails.ts` and `src/lib/mock/emails.ts`: one pure function, `dueEmails`, looks at the account (plan, trial, payments, team seat lines) and returns the emails now due; each event has a key, so it is sent once and never again on reload. Welcome on first sign-in; trial ends in 3 days and the trial summary from trial day 11 (Jump to day 14 sends both); payment failed with the grace end; a receipt for every payment, seat charge and upgrade with the amount, the tax line and the invoice number; plan changed on upgrade, scheduled downgrade, cancel, reactivate, refund and drop to Free. Payments that existed before sign-in don't send receipts. A toast "Email sent: <type>" opens the outbox.
- Summaries (NOT-03): "Your first 11 days with WhisperFlow" with words dictated, minutes saved (words / 40 minus words / 150, in a footnote), prompts sent and meaning guard saves, then the plan choice. Judge tools "Send this week's summary" sends the weekly version for the last 7 days.
- Notification settings (NOT-04): a Notifications tab with switches for the welcome, trial-ending and summary emails and for the inserted, saved to History, limit warning, retry and sent notices. Payment failed, receipts and plan changed show as locked on ("Billing emails always stay on"). Error notices always show. With limit warning notices off, the 80% and 95% warning shows on the page instead. Team policies don't cover notifications, so nothing changes there.
- `npm run check:logic` covers the email sequence (once each, receipt tax and invoice number, trial day 11, seeded payments).

### Step 21: Placeholder batch K, platform pages (done, placeholders)

Placeholders: PLT-02, PLT-07, PLT-08, PLT-09. As the scope says, these 4 are counted apart: they are pages that say "Coming soon", not working features, and they are not part of the 105 working-feature count.

- /download ("Get the apps" in the app nav, "Apps" in the landing page footer, and in the public pages' header): "WhisperFlow runs in your browser today. These apps add typing into any app." Four cards, each with a "Coming soon" badge and a link.
- /download/mac (PLT-02): what the helper adds that a browser can't (a system-wide hotkey, typing into other apps, the menu bar), a static menu-bar mock in HTML and CSS with the four-bar mark and its menu, a disabled "Download for Mac" with the reason in text, and the waitlist.
- /download/windows (PLT-07): one paragraph and the waitlist.
- /download/chrome (PLT-08): what the extension does, a disabled "Add to Chrome" with the reason in text, and the waitlist.
- /download/iphone (PLT-09): the companion keyboard, a phone-frame mock with a keyboard and a mic key, and the waitlist.
- One shared waitlist form: email (prefilled when signed in, editable, checked), the page's platform, Join. Saved in this browser (`wf:v1:waitlist`, cleared by Reset demo data); a second join says "You're already on the list". Nothing is sent.
- The pages are public (no sign-in), like /changelog and /status, so the landing page link works for visitors. Mocks are hidden from screen readers with a text description beside them.
- The landing footer link reads "Apps": with "Get the apps" the closing section ran 1px past its height check.

### Step 22: Final pass (done)

No new features.

- /guide ("Where to click"): the demo logins, one card per flow from scope section 7 with links into the app, what is simulated, and the 13 not-built features in a closed disclosure. Linked from the sign-in page ("New here? See where to click"), Judge tools and the public page header. The Command Mode card says plainly that step 13's editing commands are not built.
- Cleanup: the "Built in a later step" card and the "Comes in step N" slot are gone; the dev-only announcement log and the diagnostics leak check run only in development; curly quotes in app copy are straight; every route has a title and description; a styled 404 page links to / and /login; the workspace-root build warning is fixed (`outputFileTracingRoot`). lucide-react stays: the shadcn dialog and toasts use it.
- Focus: inputs, selects, text areas and disclosure summaries now get the same 2px amber focus ring as links and buttons.
- Checked: lint, tsc, check:logic and build clean with no warnings; every route as both accounts with reload, Reset demo data and the back button; 390 and 1440 widths; reduced motion; keyboard; no console errors; all earlier step tests pass again.
- Feature table: each of the 122 IDs appears exactly once. † items are counted in the step that finished them; the 13 not-built IDs have their own row; step 13 is marked not built.
- Design gate: the landing page passes. App pages fail the gate's marketing-page rules (hero, call to action, scroll reveal, moment, section height); those don't fit app screens and are left as they are.
