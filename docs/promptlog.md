# WhisperFlow prompt log

**How to read this**
- Author: Md Misbahul Islam.
- Tools: Claude app Project chats for research, strategy and documents; Claude Code with skills for the prototype.
- Entries are in time order, Asia/Dhaka (UTC+6).
- Labels: "Pushback, mine" means my own message corrected or rejected something, and the message is quoted. "AI self-corrected" means Claude found and fixed a problem itself. "I acted on the AI's flag" means I acted on something Claude or a tool raised.
- The Claude Code entries were rebuilt from the Claude Code session transcripts and `git log`.

## 10 Dec 2026, 11:30 (Asia/Dhaka) — Claude (app, Project chat: Planning)
Goal: Understand the brief fully and plan the work before producing anything.

Prompt:

> You are my senior product strategy partner. I'm a Product Manager completing a Round 2 take-home for a Technical PM role at Markopolo.ai. The attached PDF is the brief [...] TASK FOR THIS CHAT: analysis and planning ONLY. Do not produce any deliverable yet. 1. Requirements extraction: list every explicit deliverable, hard requirement, ground rule, submission item, and evaluation criterion. Flag anything ambiguous and propose a sensible assumption for each. 2. Evaluator lens: for each of the 6 evaluation criteria, say what a "great" vs "average" submission looks like, and what would score me highest. 3. Interdependencies: show how the 5 deliverables + prompt log + README feed each other [...] 4. Scoping decisions [...] 5. Delivery-wise plan [...] 6. For each delivery, write a ready-to-paste prompt [...] 7. Define my prompt-log routine [...] Finish step 1-3, then pause and ask me to confirm before continuing to 4-7. Be specific, avoid generic PM filler.

Outcome:

- **AI produced:** a requirements table for every deliverable, 9 ambiguities with a proposed assumption for each, a "great vs average" view of the 6 evaluation criteria, and a dependency map: ICP, then features, then roadmap and architecture, then prototype, then README.
- **Kept:** the assumptions used in every later document. The live product to benchmark is Wispr Flow, studied but not copied. Priorities are P0 / P1 / P2 with S / M / L sizes. The MVP is 10 weeks inside a plan of about 6 months to general availability. The web prototype shows insertion through a mock target-app panel and keeps its state in localStorage. Each document has one Markdown source, and its PDF is made from it.
- **Kept:** the main insight, traceability. The same feature IDs run through the feature list and the prototype scope.
- **Decided:** I did not run steps 4 to 7 as a separate plan. I went straight into the customer research and wrote each later prompt myself, using the evaluator lens as my checklist.

## 10 Dec 2026, 11:49 (Asia/Dhaka) — Claude (app, Project chat: Customer profiles)
Goal: Ground the ICP in how the live product really performs: features, pricing, privacy and what users say about it.

Prompt:

> Deep research for Deliverable 1 (Customer profiles & targeting) of my WhisperFlow PM take-home. I am the CEO of WhisperFlow, an AI voice product that turns speech into text and actions across apps (dictation, commands, quick capture). Use web search and cite sources with dates. Work in the phases below and pause for my OK after Phase 1. PHASE 1: WhisperFlow product deep-dive (grounding only, keep it decision-focused) [...] PHASE 2: Market [...] PHASE 3: Users and segments - Use the persona-researcher skill. Evaluate 7+ segments [...] PHASE 4: Gaps and synthesis [...] Mark verified facts vs. your inferences, and flag weak evidence.

Outcome:

- **AI produced:** a sourced fact base on the live product, with every claim tagged [V] verified, [I] inference or [W] weak. It covered pricing, the unpublished free limit, cloud-only processing with model training on by default, and review themes from G2 (4.6/5), Product Hunt (4.8/5) and the App Store (4.8/5).
- **Kept:** the churn drivers that shaped everything later. AI cleanup sometimes changes meaning (dropping "not" and "never"), privacy worries, outages with no offline fallback, and an opaque free tier. Also the open lane: Wispr is moving toward meeting notes, which leaves "voice to action" open.
- **Flagged as weak and not relied on:** Reddit, because the search tool could not query it directly; incident claims from a competitor's blog; unaudited revenue figures.
- **Decided:** dropped the persona-researcher skill. It is a Google Workspace organiser, not a segment-analysis tool, so the segment work was done directly.

## 10 Dec 2026, 11:59 (Asia/Dhaka) — Claude (app, Project chat: Customer profiles)
Goal: Size the market, map competitors, then score segments and pull it together into an ICP ranking.

Prompt:

> Continue with Phase 2

(Phases 2 to 4 as defined in the Phase 1 prompt: market size and competitors; 7+ segments with jobs, trigger, why they'd pay, why they'd churn, channel, willingness to pay and evidence quality; then gaps, a comparison table, the ICP ranking, a not-targeting list and the top 5 insights.)

Outcome:

- **AI produced:** a dated competitor table with pricing, 10 scored segments, an ICP ranking, a not-targeting list and 5 insights for the feature list. It ran Phases 3 and 4 without a second pause and said so.
- **Kept:** clean dictation is becoming free in the OS (iOS 27, Gboard Rambler, Windows fluid dictation), so paid value has to sit above it: actions, trust, and the same behaviour in every app. Meeting notes are crowded (Otter, Granola, Wispr's own notetaker), so I left them out.
- **Kept:** the primary ICP is AI-native builders at 10–200 person tech companies. Engineers who prompt coding agents are the wedge, and founders and PMs are the buyers.
- **Kept, as the top insight:** fidelity is the product. AI edits must never change meaning, and users must see exactly what changed. This became Faithful Mode.
- **Kept, with a caveat:** the analyst market sizes were too broad, and one contradicted itself. I used only a labelled bottom-up estimate (about $1.1B ARR) as an order of magnitude. Segment scores and willingness to pay are inference, to be checked with interviews.

## 10 Dec 2026, 12:25 (Asia/Dhaka) — Claude (app, Project chat: Customer profiles)
Goal: Turn the research into the customer profiles strategy, written as how I would run the company.

Prompt:

> Using the research above, produce the final ICP analysis for Deliverable 1 (Customer profiles & targeting) of my WhisperFlow take-home. I'm the CEO; this must read as strategy for how I'd run the company, not a report on the market [...] Think beyond the obvious segments: include at least one non-obvious or underserved segment and one wedge strategy (a narrow beachhead that expands later). For each segment (5-7 candidates) give: 1. Profile [...] 2. Jobs-to-be-done [...] 3. Why they'd pay [...] 4. Why they'd churn [...] 5. Acquisition channel and activation moment [...] 6. Scoring (1-5) on: pain intensity, willingness to pay, reachability, retention potential, strategic fit for a 5-person team. Show weighted total. Then deliver: a ranked ICP list [...] Why #1 wins over #2 [...] A "Not targeting" list [...] How the ICP choice shapes MVP scope [...] 5 risks/assumptions to validate, with a cheap test for each [...] Be specific and opinionated; no generic PM filler.

Outcome:

- **AI produced:** the wedge "Talk to your agents" (engineers first, then founders and PMs on a Team plan, then second-language teammates in the same companies), 7 segments scored on 5 weighted criteria (pain 25%, willingness to pay 20%, reach 20%, retention 20%, fit 15%), a 7-item not-targeting list, a build and cut list for the MVP, and 5 cheap tests.
- **Kept:** the non-obvious segment, people who think in Bangla, Hindi or Spanish but must write polished English for clients. Also the underserved one, knowledge workers with ADHD or dyslexia, who get the same features but are not marketed to yet.
- **AI self-corrected:** the AI's first sensitivity claim was wrong. Founders and PMs do not overtake engineers when willingness to pay is weighted 35%. It recomputed the scores and fixed the claim, and it softened an overclaim about Superwhisper buyers.
- **Follow-up:** I had the author line set to my name, Md Misbahul Islam. It was one replacement, and nothing else changed.

## 11 Dec 2026, 01:15 (Asia/Dhaka) — Claude (app, Project chat: Customer profiles)
Goal: Build the customer profiles PDF so it answers the brief's questions in the brief's order, using only the research.

Prompt:

> Create Deliverable 1 (Customer profiles & targeting) for my WhisperFlow take-home as a clean, simple, easy-to-read PDF. Use the pdf skill and the persona-researcher skill. Author: Md Misbahul Islam, CEO. SOURCE OF TRUTH: Every answer in this PDF must be based on ALL the research done so far [...] Use only findings from that research. Don't invent facts or numbers. Keep the [V]/[I]/[W] evidence tags [...] If a section has weak or missing evidence, say so honestly instead of filling the gap [...] Where you add judgment, mark it as my decision as CEO, not as a fact. CORE IDEA: The PDF reads as direct answers to the brief's questions, in the same order as the brief. Each section starts with the question as a heading, then a bold 1-2 line ANSWER, then the research analysis behind it and a visual or table [...] Re-score second-language professionals conservatively; scores in charts and tables must match exactly. Mac-first/Windows timing must be consistent. After building, check for clipped charts, overflow and number mismatches, fix them, then give me the file.

Outcome:

- **AI produced:** the PDF and a matching Markdown file, with 3 visuals: a competitor positioning map, the wedge steps and the weighted-score bar chart.
- **Decided:** second-language professionals were re-scored conservatively (retention 4, fit 3), which gives 3.65. The ranking order held, but they now sit only 0.05 ahead of neurodivergent workers (3.60). I kept them Secondary as a CEO call, because they are the remote half of the founders' accounts and our home market.
- **Decided:** one platform timing everywhere. Mac in the MVP, Windows before Stage 3 (about month 6), and second-language professionals are targeted only once Windows ships.
- **Checked:** every score is identical in charts and tables, and no page points to internal research files. The persona-researcher skill was again not usable, so the persona work was done directly.
- **Note:** the PDF ran one page over the 6–7 page target because of the full source list and the "what to validate" table.

## 11 Dec 2026, 02:44 (Asia/Dhaka) — Claude (app, Project chat: Feature list)
Goal: Find what the customer research does not cover for an engineer-level feature list, fill those gaps, and get the AI's questions before any draft.

Prompt:

> I'm Md Misbahul Islam, CEO of WhisperFlow (take-home). Now we work on Deliverable 2: the full feature list. Do NOT create a PDF yet. This chat is for research, questions and a draft only [...] SOURCE OF TRUTH: Base every feature on the research we already did [...] No random features. For each feature, it must trace back to a user need, a complaint, a gap, or an ICP job. Keep the language simple. STEP 1 - Gap check and extra research (short) [...] STEP 2 - Questions for me: Before drafting, ask me up to 5 questions [...] For each question give 2-3 options plus your recommendation and reason [...] STEP 3 - Draft feature list (Markdown, not PDF) [...] ID | name | what it does | who it's for (ICP) | priority (P0/P1/P2) | phase (MVP/v1/later) | size (S/M/L) | dependencies | why it exists | what QA would test | in the prototype? (yes/no). Aim for 80-120 features, covering real use cases, not filler [...] Stop after Step 1 and Step 2 and wait for my answers. Mark clearly what is research-backed vs my product judgment. Tell me honestly if the list is too big for 4 engineers + 1 QA.

Outcome:

- **AI produced:** a gap list (setup and permission failures, inserting text and what happens when it fails, settings, billing mechanics, the usage cap, team invites and seats, support, notifications, accessibility) and sourced research on Wispr Flow, Superwhisper, Otter, Apple Dictation and user complaints.
- **Kept:** text that fails to paste is a common complaint, so "insertion and recovery" became its own epic: a paste-last hotkey, clipboard restore, a typing fallback, and keeping the text in History when there is no text field.
- **Kept:** paste once, when the text is final. At the usage cap the current dictation always finishes. The team admin view shows totals only, never what people dictated.
- **Kept:** the AI's honest size warning. 80–120 features is fine as the full map, but only a fraction fits a 10-week MVP for 4 engineers and 1 QA.
- **AI asked** 5 questions, each with options and a recommendation: platforms, plans and limits, team depth, privacy, and what the prototype shows.

## 11 Dec 2026, 03:01 (Asia/Dhaka) — Claude (app, Project chat: Feature list)
Goal: Answer the five questions so the AI could draft.

Prompt:

> 1. Platforms in the MVP should be web application, do not need to seperate mac or windows. But for GTM we can follow this sequence Mac only, with Windows around month 6
> 2. A
> 3. A
> 4. A
> 5. B

(Each letter picks one of the AI's options. The choices are written out below.)

Outcome:

- **Decided, plans and limits:** a Free plan of 2,000 words a week that stops only after the dictation in progress, Pro and Team plans, and a 14-day Pro trial with no card.
- **Decided, team and admin:** nothing in the MVP. v1 adds invites, per-seat billing, a shared dictionary and a usage view with totals only. SSO comes later.
- **Decided, privacy:** history is kept on the device only, audio is kept 7 days so a dictation can be retried, nothing is stored in the cloud, and training is off.
- **Decided, prototype:** onboarding, dictation into a mock app, the Faithful diff, Prompt Mode, history and recovery, the usage meter and upgrade, settings, and a Team admin screen. Billing with mock transactions was added because the brief requires it.
- **AI pushed back on my platform answer:** a web app on its own can't hear a system-wide hotkey or type into other apps, and both are core to the product. I chose one web codebase plus a thin Mac helper and a VS Code / Cursor extension. A pure web app would save about 4 engineer-weeks but would break Prompt Mode in Cursor and the terminal.
- **AI produced:** the first Markdown draft, 121 features in 18 epics, with a summary, the P0 plan for the team, a not-building list and open questions. It said plainly that MVP P0 work was about 2 weeks over capacity, and proposed treating the MVP as a free private beta, with billing, Team and Windows in v1.

## 11 Dec 2026, 14:24 (Asia/Dhaka) — Claude (app, Project chat: Feature list)
Goal: Fix the errors I found in the draft and build the final landscape PDF.

Prompt:

> Good draft. Please make these edits, then build the final PDF. EDITS 1. Fix dependencies: CAP-04 should not depend on LIM-01 (MVP can't depend on v1; remove it or move the dependency). CMD-06 depends on INS-07 which is Later; fix the phase or the dependency. CAP-06 and HIS-07 should depend on PRV-05 (encrypted on-device storage), not PRV-06. BIL-09 should depend on PLT-01. 2. Add a note under the size legend: S/M/L are planning midpoints (S=0.5, M=1.5, L=3.5 weeks) and engineers re-size every P0 in week 1. 3. Add a one-line note in the capacity section: no designer on the team, so the UI uses a ready component kit. 4. Add "CAP-14 Transcribe an audio file" (upload an audio file in the web app, get the transcript; P1, v1, size S; for all ICPs; proto = yes). Update counts, summary table and engineer-weeks. 5. In the prototype section, replace the feature count with 8 core flows [...] 6. Re-check all counts and totals after the edits. PDF (use the pdf skill; Author: Md Misbahul Islam, CEO) - Landscape, simple and easy to scan [...] Page 1: summary table [...] + platform decision + 2 visuals [...] Then one table per epic [...] (Dependencies and QA notes stay in the Markdown file, not the PDF.) [...] After building, check for overflow, clipped tables and number mismatches. Fix them

Outcome:

- **Pushback, mine:** "Fix dependencies: CAP-04 should not depend on LIM-01 (MVP can't depend on v1 [...]". I found four dependency errors in my review, where an MVP feature depended on a later one or on the wrong feature. After the fix, no feature depends on one that ships in a later phase.
- **Added:** CAP-14 audio-file transcription, the size-midpoint note, and the note that there is no designer so the UI uses a ready component kit.
- **AI produced:** the final numbers. 122 features (72 P0, 39 P1, 11 P2), 95 research-backed and 27 product judgement, 42 in the MVP, about 130 engineer-weeks in total.
- **Kept, the honest capacity call:** the MVP needs about 39 engineer-weeks against about 32 available, so it is about 2 weeks over. v1 needs about 53 against about 51, and the AI changed its verdict from "fits" to "about half a week over" instead of hiding it.
- **Checked:** the summary table, both charts and the Markdown come from one data file, so their totals match. No tables are clipped.

## 11 Dec 2026, 15:35 (Asia/Dhaka) — Claude (app, Project chat: Prototype scope)
Goal: Have my own prototype scope draft challenged before any code is written.

Prompt:

> Next step: define the PROTOTYPE SCOPE only. No code and no PDF yet. GOAL A frontend-only, deployed, clickable prototype of WhisperFlow (no backend, mock data, fixed login credentials, sample audio clips) that shows as many features from our final feature list (122 features) as is realistic. The brief says "judge-ability beats polish: eight real flows beat two pretty dead ends" [...] DRAFT SCOPE I PREPARED (review and challenge it) CORE: 62 features in 8 flows (must ship) [...] STRETCH: 41 features in 10 batches [...] EXCLUDED: 19 features [...] 1. Check the draft. Find features in the wrong flow, things that are too hard to fake in a frontend, and anything from the "excluded" list that is actually easy to simulate and shows our edge (Faithful Mode, Prompt Mode, trust and privacy) [...] 2. Mark each flow Core or Stretch [...] 3. For each flow, write in 2-3 lines what the user can click through, and which mock data it needs [...] 4. Mark which features are SIMULATED [...] and which are real UI logic. 5. Give the final numbers [...] Ask me [...] questions first if anything is unclear, with 2-3 options and your recommendation each, then wait for my answers.

Outcome:

- **AI checked my draft:** 62 + 41 + 19 = 122, every ID matched the feature list, and there were no duplicates.
- **Kept, four moves the AI proposed:** PRV-06 (context consent) moved to Prompt Mode, where consent first appears. PLT-04 (offline) moved to History and recovery, next to CAP-07, so the offline story is told in one place. ACC-01 and NOT-01 became rules for every screen rather than a flow. BIL-08 (refund) moved to core, because the billing flow already promises refunds.
- **AI asked** 4 questions: how real the audio should be, which excluded items are cheap to fake and show our edge, whether core is too big, and how to count platform mock pages.

## 11 Dec 2026, 15:59 (Asia/Dhaka) — Claude (app, Project chat: Prototype scope)
Goal: Decide the four open questions.

Prompt:

> 1. A and b
> 2. a
> 3. b
> 4. a

(Each letter picks one of the AI's options. The choices are written out below.)

Outcome:

- **Decided, audio:** canned clips, so judges get the same result every time, plus a real mic level bar in the mic test as the one real audio feature.
- **Decided, excluded items:** CAP-09 (a silent clip inserts nothing) and CMD-02 (the Cursor context chip) move into core. CMD-04, CAP-06, CAP-08 and ONB-07 move to stretch. 13 stay excluded.
- **Decided, core size:** keep every core feature and draw a must-ship line inside core instead of cutting.
- **Decided, platform pages:** keep them in stretch, label them "placeholder" and count them separately, so they can't look like padding.
- **AI produced:** the scope table. 65 core features in 8 flows, 44 stretch (40 working and 4 placeholder) and 13 excluded, which adds up to 122.
- **Kept, an AI addition:** a "Judge tools" drawer with buttons to jump to day 14 of the trial, go offline, fail the next renewal, add usage and reset the demo. Without it, judges can't reach the time-based and failure states.
- **AI flagged** that the feature list's prototype section no longer matched. That was fixed later with a sync edit to the feature list.

## 11 Dec 2026, 16:05 (Asia/Dhaka) — Claude (app, Project chat: Prototype scope)
Goal: Remove every time estimate and decision label from the scope, without changing any ID or number.

Prompt:

> Please clean up docs/prototype-scope.md and give me the final Markdown. Change only these things and keep everything else, including all IDs, numbers and table content, exactly as it is: 1. Remove every time estimate and time budget [...] Keep the build order as plain step numbers (1, 2, 3...). 2. Rewrite the "must-ship line" rule without time: all 8 core flows ship first in a thin version (55 features), then the 10 features marked † are finished, then stretch batches are added one by one in the build order. Stretch is only added after core is deployed. 3. Remove the decision labels. State the rule itself in plain words instead [...] 4. In the intro, say the prototype is built with an AI coding tool, in steps, and deployed to Vercel after each step. No time budget. 5. Keep "The numbers" table and the "Changes from the first draft" section. Then re-check that the totals still match: Core 65, Stretch working 40, placeholders 4, Excluded 13, total 122.

Outcome:

- **AI produced:** the cleaned file. The totals still match: 65 + 40 + 4 + 13 = 122.
- **AI flagged honestly:** turning the build order into plain step numbers also removed two short notes that were not about time ("needs A" on batch H and "reuses flow 3 parts" on onboarding).
- **Kept:** "day 14" stays, because it is a trial feature in the product, not an estimate.

## 11 Dec 2026, 16:09 (Asia/Dhaka) — Claude (app, Project chat: Feature list)
Goal: Sync the feature list's prototype column with the final prototype scope.

Prompt:

> Small sync edit on the feature list (Markdown only, no PDF yet). The prototype scope is now final, so update the feature list to match it. Keep everything else, including all IDs, sizes, priorities and text, exactly as it is. 1. Proto column. Set it using this rule: "no" for these 13 excluded features: CAP-05, CAP-13, BIL-09, LIM-05, ADM-04, HIS-07, SET-06, PLT-03, PLT-05, PLT-06, INT-01, INT-04, PRV-10. "placeholder" for these 4: PLT-02, PLT-07, PLT-08, PLT-09 (a "coming soon" page only). "yes" for all other 105 features. 2. Update the Proto legend [...] 3. Replace the "Prototype scope" section with a short version [...] point to docs/prototype-scope.md for the full flow-by-flow table. 4. Add the Proto count to the summary table [...] 5. Re-check that all other counts and totals are still correct. Return the full updated Markdown, plus a list of every line you changed.

Outcome:

- **AI produced:** 105 yes, 4 placeholder and 13 no, which adds up to 122. All other totals were unchanged, and a change log listed every edited line for me to review.
- **Result:** the feature list and the prototype scope now trace to each other through the same feature IDs.

## 11 Dec 2026, 16:12 (Asia/Dhaka) — Claude (app, Project chat: Feature list)
Goal: Rebuild the feature list PDF from the synced Markdown, changing layout only.

Prompt:

> Yes, rebuild the PDF now from the updated feature list. Author: Md Misbahul Islam, CEO. Use the pdf skill. Do not change any content; only lay it out [...] Then one table per epic with these columns only: ID | Feature | What it does | Who | Priority | Phase | Size | Source | Proto [...] Leave out "Depends on" and "What QA tests"; they stay in the Markdown file in the repo (mention this in the intro) [...] Show Proto as: yes / placeholder / no, color-coded, with a legend. CHECKS - Numbers in the PDF must match the Markdown: 122 features, P0 72 / P1 39 / P2 11, MVP 42, 130 engineer-weeks, Proto 105 yes / 4 placeholder / 13 no. - Check for clipped tables, overflow, orphan headers and typos, fix them, then give me the PDF.

Outcome:

- **AI produced:** the landscape PDF with only the layout changed. Every number matched the Markdown, table headers repeat across page breaks, and nothing was clipped.

## 11 Dec 2026, 16:16 (Asia/Dhaka) — Claude (app, Project chat: Prototype scope)
Goal: Turn the prototype scope into its own document that a reviewer can use without me.

Prompt:

> Now produce the PROTOTYPE SCOPE as its own standalone document, separate from the feature list. Author: Md Misbahul Islam. Only the prototype, no full feature list content. First a clean Markdown file (docs/prototype-scope.md), then a PDF version (use the pdf skill). CONTENT (keep all IDs, numbers and table content from our final scope: Core 65, Stretch working 40, Placeholder 4, Excluded 13, total 122) 1. Purpose, in 3 lines [...] 2. How to log in: both demo accounts (demo@whisperflow.app Free user, pro@whisperflow.app Pro user who owns a team, password WhisperFlow2026!) and the "Judge tools" drawer with each button. 3. The numbers [...] 4. Ground rules in plain words [...] 5. The 8 core flows [...] 6. The stretch batches (A to J) and placeholder batch K [...] 7. A one-page "Where to click" map [...] This is for the reviewer. 8. Not built (13 features): ID, feature, one-line reason. RULES - Remove every time estimate and every decision label [...] Check that the totals add up to 122 and that every feature ID from the feature list appears exactly once. Tell me the result of that check.

Outcome:

- **AI produced:** the standalone Markdown and a landscape PDF in the same style as the feature list. A script confirmed that all 122 feature IDs appear exactly once.
- **AI changed, which I kept:** the login flow had described only a magic link, which clashed with fixed passwords. It now reads: sign in with a demo account, or try the magic-link option to see "check your inbox".
- **AI flagged:** the "Where to click" locations are a proposal, so the build must follow them.

## 11 Dec 2026, 16:46 (Asia/Dhaka) — Claude (app, Project chat: Prototype scope)
Goal: Make every usage-limit state reachable for a judge, and list the sample clips.

Prompt:

> Small fixes to the prototype scope (Markdown and PDF), nothing else changes: 1. Free user starts at 1,200 of 2,000 words. Replace the Judge tools usage button with "Add 250 words" (each click adds 250), so the 80% (at 1,600), 95% (at 1,900) and limit (at 2,000) states are each reachable. Update the Judge tools table, flow 8 mock data, and the Where to click row. 2. Flow 3 mock data: say 7 clips and list them: chat message, email, a sentence with "not", numbers/date/money, code-ish message, silent clip, short one. 3. Re-check that totals still add up to 122 and every ID appears once.

Outcome:

- **AI produced:** both fixes in the Markdown and the PDF. The 7 clips are listed, including the sentence with "not", which shows the meaning guard at work.
- **Caught later:** the AI's wording of how many clicks reach each state did not add up from 1,200. I corrected it in a later fix to the click counts.

## 11 Dec 2026, 23:21 (Asia/Dhaka) — Claude (app, Project chat: Prototype scope)
Goal: Fix the click counts and the order of page 1.

Prompt:

> Two small fixes to the prototype scope (Markdown and PDF), nothing else changes: 1. In the Judge tools table, the "Add 250 words" row counts clicks wrongly. Rewrite it with cumulative clicks: "From the starting 1,200 of 2,000 words: 2nd click (1,700) shows the 80% warning, 3rd click (1,950) shows the 95% warning, 4th click (2,200) hits the limit and the soft landing." Make sure no other place in the document uses the old wording. 2. On page 1 of the PDF, put the sections in order: 1 Purpose, 2 How to log in, 3 The numbers. Return the updated Markdown and rebuild the PDF.

Outcome:

- **Pushback, mine:** "the 'Add 250 words' row counts clicks wrongly". The AI's earlier wording did not add up from 1,200.
- **AI produced:** the row now reads exactly as I wrote it, and a search of both files found none of the old wording. Page 1 runs Purpose, then How to log in, then The numbers. The totals still add up to 122.

## 11 Dec 2026, 23:27 (Asia/Dhaka) — Claude (app, Project chat: All documents)
Goal: Get one final Markdown and one final PDF for each document, ready for the repo's docs/ folder.

Prompt:

> Give me the FINAL, latest version of (Customer profiles, Feature list, Prototype scope, Prompt log) as exactly two files, ready to save in my repo's docs/ folder [...] Rules: - Use the exact file names above, nothing else. No extra files, no version numbers like _1 or _final in the names. - Include every correction and decision we made in this chat. The .md and the .pdf must have identical content and numbers. - Author line: Md Misbahul Islam. No time estimates or leftover labels [...] - Before giving the files, run a short check and tell me the result: totals and numbers match across the .md and .pdf, no old names or outdated numbers remain, and no clipped tables or overflow in the PDF. - Then present both files for download.

Outcome:

- **First try:** my first send still had template placeholders in place of the document names, so the AI applied it to the prototype scope only. I edited the message to name all four documents.
- **AI produced:** one final .md and one final .pdf for each document, each with the same check: customer-profiles, feature-list, prototype-scope, and this log as promptlog.md and promptlog.pdf, the file name the brief uses.
- **An earlier version of this log:** built from the full project history. Every prompt in it is one I actually sent, and the PDF is laid out from this Markdown, so the two match.

## 12 Dec 2026, 00:27 (Asia/Dhaka) — Claude Code (skill setup: frontend-design, ponytail, hyperframes, unslop)
Goal: Install the skills I wanted the build to use before starting.
Prompt: `npx skills add https://github.com/anthropics/skills --skill frontend-design`, then `npx skills add https://github.com/dietrichgebert/ponytail --skill ponytail`, then `npx skills add https://github.com/heygen-com/hyperframes --skill hyperframes-animation`, then "hyperframes", then (sent mid-turn) `npx skills add https://github.com/cursor/plugins --skill unslop`
Outcome: frontend-design and ponytail installed into `.agents/skills/`. Claude said ponytail was already active as a plugin, so the project copy was a repeat. `hyperframes-animation` did not exist in that repo; Claude offered `hyperframes` or `motion-doctrine` and I picked "hyperframes". I acted on the AI's flag: Claude said the skill name didn't exist, and I picked from its list. unslop installed in the same turn. The skills were not committed.

## 12 Dec 2026, 00:42 (Asia/Dhaka) — Claude Code (frontend-design asked for in the prompt; the transcript shows no skill load)
Goal: Step 1 of the first plan: project setup, design tokens and a landing hero with two typing speeds, plus a placeholder /login.
Prompt: We're building the frontend-only, clickable prototype of WhisperFlow (AI voice dictation for developers and PMs) for a PM take-home. Author: Md Misbahul Islam. We build in small steps. This is STEP 1 only: project setup, design tokens, and the landing page hero.

FIRST read docs/feature-list.md and docs/prototype-scope.md. Do not invent features outside them. [...]
STACK: Next.js (App Router) + TypeScript + Tailwind + shadcn/ui + Framer Motion. No backend. Deployable on Vercel. Use the frontend-design skill if available, and aim for a hand-crafted look, NOT a generic SaaS template (no rows of identical icon cards). [...]
- Hero, split screen. LEFT: headline "Speak. We'll write it." with a slow typewriter (about 80ms per char) and blinking amber cursor [...] RIGHT: an animated amber waveform (a person's voice); words stream out of the wave as text MUCH faster than the headline (about 20ms per char). [...]
- The headline and the transcript are two clearly different speeds; make that contrast obvious.
- Ask me at most 2 questions, only if something blocks you; otherwise state your assumptions in 5 lines and start.

WHEN DONE, reply with: what you built, anything you skipped or were unsure about, and 3 things I should test by hand.
Outcome: Claude built the tokens in `src/app/globals.css`, Button, Card, Badge, WaveLine, Typewriter, the split hero (80 ms headline, 20 ms transcript, "Meaning preserved" badge, loop) and a placeholder /login. Lint and build passed. Nothing was committed yet. Claude flagged things it was unsure of: it made up a "Hold ⌥ Space" hotkey line, because the docs name no default hotkey; the nav anchors went nowhere; and highlighting "before" might confuse. My follow-up "Run locally and share me the link" got http://localhost:3000. I did not keep building on this hero. The next prompt replaced the landing plan with a full brief. The made-up hotkey line was gone after the next round ("the page says 'the hotkey' and never names one"), because the docs name no key. AI self-corrected: Claude had flagged the hotkey as made up, and removed it itself in the next build.

## 12 Dec 2026, 01:09 (Asia/Dhaka) — Claude Code (unslop)
Goal: Replace the hero-only plan with a full landing page brief: one idea (messy voice in, clean text out), anti-generic rules, and a design brief to approve before building.
Prompt: Read this all documentations  from the doc file  before doing anything.

CONTEXT
We are building the frontend-only, clickable prototype of WhisperFlow [...] They are the source of truth for who the product is for, what it does, plan names and wording. Do not invent features, plans, numbers or claims that are not in those documents. [...] Use unslop skill
[...]
WHAT I WANT THE PAGE TO FEEL LIKE
Calm, warm, human, and a little magical. The product is a voice tool, so the page should feel like sound turning into writing. [...]
4. A signature section "Three seconds from thought to cursor": a big round "Hold to talk" button in the middle. [...] Label it as a demo animation, not a measured claim.
[...]
WHAT I DO NOT WANT (anti-generic list, check yourself against it)
- Rows of identical cards with a small icon in a square on top. [...]
- Vague marketing words ("seamless", "supercharge", "unlock", "revolutionary"). [...]
MY WORKING PREFERENCES
- Accuracy over looking impressive: no invented figures, testimonials, logos, user counts or progress claims.
- Judge-ability matters more than polish: everything on screen works or is clearly labelled as a placeholder. [...]
HOW TO WORK
1. Write a 10-line design brief to docs/landing-design-brief.md [...] Show me the brief and wait for my OK. [...]
WHEN DONE, reply with: what you built, how to run it locally, t which docs you used for the copy and the plans, what you skipped or were unsure about, and 3 things I should test by hand.
Outcome: Claude read the four Markdown docs and the unslop skill, wrote `docs/landing-design-brief.md`, kept the stack (PLT-01 already says one Next.js codebase) and stopped for my OK. It pushed back on my own heading: "The docs have no 3-second number. The only speed figure is a 1.5-second target for cloud transcription (CAP-05)", and unslop bans "from X to Y". It suggested "Hold to talk. Let go to write." instead. I accepted this at 01:13 (see the 12 Dec 2026, 01:10 entry). It also moved the oak-amber from #B5651D to #A3581B; the brief says this was "so button text passes 4.5:1".

## 12 Dec 2026, 01:10 (Asia/Dhaka) — Claude Code (unslop)
Goal: Make Claude read every doc, not only the four Markdown files, then answer its two questions.
Prompt: read all other docs
Then: "1. Proceed with the overall information from the markdown file" and (sent mid-turn) "2. use Hold to talk. Let go to write.""
Outcome: Pushback, mine: "read all other docs". Claude had read only the Markdown files. Reading the PDFs and `promptlog.md` turned up two misses: the scope names "privacy you can see" as a must-show, and customer test 5 puts "Never trains on your words" on the landing page. Claude added a privacy strip built only from doc wording (PRV-01, PRV-02). I approved the brief and took Claude's heading over my own "Three seconds from thought to cursor", since the docs have no such number. I acted on the AI's flag: my answer was "2. use Hold to talk. Let go to write." The landing page was built and committed in five commits: e72304d, ade7d9c, 804dfb5, c7a8c28 and 688c230 ("Landing: Prompt Mode, Faithful Mode diff, privacy strip, pricing and final CTA").

## 12 Dec 2026, 01:39 (Asia/Dhaka) — Claude Code (design-taste-frontend install)
Goal: Add a design quality skill before polishing the landing page.
Prompt: npx skills add https://github.com/leonxlnx/taste-skill --skill design-taste-frontend
Outcome: Installed. The installer rated it medium risk, so Claude read it and reported: a hook that runs `gate.mjs` in Chrome at the end of every turn (up to 10 minutes), outside connections to Google Fonts, jsDelivr, Wikimedia and picsum, and a 41 MB size. Two rules clashed with my brief: it wants stock photos on every screen, and every section one or two screens tall. Claude said my brief would win. Nothing on the page changed.

## 12 Dec 2026, 01:43 (Asia/Dhaka) — Claude Code (design-taste-frontend)
Goal: Upgrade the landing page to look less generic and more polished, without touching copy, plans or prices. Audit first.
Prompt: Use the design-taste-frontend skill (and its redesign-existing-projects mode) to upgrade the existing landing page at "/" in this repo. The content, structure and plans are already right. Do NOT rewrite the copy, change the plan names or prices, or add claims. [...]
STEP 1: AUDIT (before changing anything)
Open the running page in a real browser at 1440x900 and 390 wide. Tell me in 10 lines what looks generic or AI-made, section by section, and what you will change. Classify the brief (it is "software"). Wait for my OK.

KEEP (my must-haves, they override the skill's palette dealing) [...]
MAKE IT MORE CREATIVE AND HUMAN (ideas, pick what fits, skip the rest)
- One continuous amber line that runs down the page as a through-line [...]
- Product UI mocks for Slack, Cursor and Mail drawn as neutral windows with the app name as text (no copied logos, no stock photos, no photos of people). [...]
WHEN DONE, reply with: what changed per section, the checker results, the deploy link or commands, what you skipped, and 3 things I should test by hand.
Outcome: The audit found 54 checker fails at 1440 and 16 at 390, with a fix list per section (hero only 0.87 of a screen, a tilted card, three content widths, missing focus rings). Claude listed where the skill and my brief disagree: the palette, photos and logos, the h1, the heading again, and a static export. Each time it said my brief wins. It asked two questions: could it skip the skill's library animation with a waiver, and was I OK with a static export. My prompt, sent four minutes after Claude flagged the skill's clashes (12 Dec 2026, 01:39), says my must-haves "override the skill's palette dealing" and bans stock photos and photos of people. Whether I wrote those lines because of the flag is not recorded.

## 12 Dec 2026, 01:53 (Asia/Dhaka) — Claude Code (design-taste-frontend)
Goal: Answer the two audit questions.
Prompt: 1. the skill's library animations used directly 
2. OK with the static export from the last disagreement above
Outcome: Pushback, mine: "1. the skill's library animations used directly". I went against Claude's recommendation on question 1. It wanted to keep its own Tailwind animations and log a waiver; I told it to use the skill's library animations directly. I accepted the static export (`output: "export"`), which then shaped every later step: no server, everything in the browser. On this point I acted on the AI's flag: "2. OK with the static export from the last disagreement above". The redesign landed in four commits (13e836c "Redesign: kit motion layer, static export, hero with typed h1, pen stroke and live transcript", then 2c81158, 8f46415, 8ea49dc). The design gate ended on PASS with 5 waivers. Claude skipped the pointer-reactive waveform and the scroll-filled meter because the skill bans them, and changed the asymmetric columns to even halves for the checker.

## 12 Dec 2026, 02:50 (Asia/Dhaka) — Claude Code (design-taste-frontend)
Goal: Bug report: words overlapping in the Hold to talk section.
Prompt: FIx the overlapping issue on hold to talk section.
Then (sent mid-turn) a screenshot: [Image #4]
Outcome: Pushback, mine (bug report): "FIx the overlapping issue on hold to talk section.", then a screenshot. Claude found two problems. From my screenshot: the hero buttons were cut off on short windows, because every section was locked to exactly one screen tall. Sections now grow when they need to. From its own checks: words like "the, the" sat on the hold button at 1280, 1024 and 768, so the words got their own area above the button, with phone-only positions. It checked six window sizes with no overlaps, and the gate still passed. Commit 2fd9cad "Fix overlaps: Hold to talk words never reach the button; sections grow on short windows".

## 12 Dec 2026, 03:08 (Asia/Dhaka) — Claude Code
Goal: A context file about the landing page that I can paste into another Claude chat.
Prompt: Read the landing page we built (the "/" route and everything it uses: components, design tokens, animations, copy, assets) and write ONE Markdown file: docs/landing-page-context.md. Its purpose: I will paste it into a different Claude chat so that chat fully understands the landing page without seeing the code. Base it ONLY on what is actually in the repo and docs/. Do not invent anything. If something is unclear or missing, write "not found" or "unsure". Do not change any code. [...]
Keep it complete but not padded, ideally under 400 lines. At the end, tell me the file path and the 5 most important things in it.
Outcome: Claude wrote `docs/landing-page-context.md` at 471 lines, over my target. It said the extra was the exact on-screen copy and offered to trim it. Gaps it listed: /login a placeholder, no mobile menu, not deployed. Then "Stop npm run dev". The file was committed with step 1 (dca77e6).

## 12 Dec 2026, 03:16 (Asia/Dhaka) — Claude (app, Project chat: Prototype build)
Goal: Get one ready-to-paste prompt at a time to build the whole prototype in my own terminal, on top of the landing page I had already built.

Prompt:

> I've built the prototype's landing page, the context has been attached as md file. Based on this given languages and system I move forward with prototyping, and I'm building it on the terminal. So need step by step prompt to complete the whole prototype first, one step at a time, read the prototype scope, step by step feature and system implementation, One prompt at a time, then I will share the response here, and then proceed to next prompt, and give me update how much we've progressed and how much is pending in short.

Outcome:

- **AI produced:** a 22-step plan that follows the build order in the prototype scope. Steps 1 to 8 are the 8 core flows in a thin version (55 features), steps 9 and 10 are the † items (core done, 65 of 65), steps 11 to 21 are the stretch batches with the 4 placeholder pages last, and step 22 is a final pass. It sent prompt 1 (login, app shell, toasts, help, Judge tools) with standing rules for every step: static export, mock data, existing design tokens, the taste and copy rules, and keyboard access.
- **Kept:** the plan and the format of one prompt per step with a short progress line.

## 12 Dec 2026, 03:28 (Asia/Dhaka) — Claude Code
Goal: Step 1 of the app: login, app shell, toasts, help, Judge tools drawer, accessibility basics, and the build-progress table.
Prompt: Read docs/prototype-scope.md (sections 2, 4, 5 step 1, 7) and the PLT-01, ONB-01, NOT-01, SUP-01, ACC-01 rows in docs/feature-list.md. We are building the clickable prototype behind the finished landing page. Do not change the landing page at /.

Rules for every step from now on:
- Frontend only. Static export stays on (output: "export"). No backend, no API routes, no server actions. Mock data in src/lib/mock/, state in localStorage. [...]
1. State layer. Add zustand with its persist middleware. [...]
7. Judge tools drawer: [...] Only "Reset demo data" works now [...] The other four are disabled with "Comes in step N" labels [...]
9. Create docs/build-progress.md: a table of all 22 build steps [...]
- Commit with a message naming the feature IDs, then deploy with npx vercel --prod.
- Finish with a short report: files added or changed, routes, feature IDs done, anything you skipped or changed from the scope, and the deploy URL.
Outcome: Built and committed: zustand store per account, /login with password and magic link, the app shell, sonner toasts with "How to fix" links, /help with 4 guides, the Judge tools drawer and `docs/build-progress.md`. Claude then started the Vercel deploy I had asked for. Pushback, mine: I rejected that tool call, and the transcript logs "[Request interrupted by user for tool use]". My next message was "Stop npm run dev". Claude reported it as built but not deployed, with the command for me to run later. Every step prompt after this says "Do not deploy". Claude also used a darker error red (#8f1c15) in the app to reach 7:1 contrast. Commit dca77e6 "Step 1: login and app shell (PLT-01, ONB-01, NOT-01, SUP-01, ACC-01)".

## 12 Dec 2026, 03:41 (Asia/Dhaka) — Claude (app, Project chat: Prototype build)
Goal: Move to step 2 and change how each step ends.

Prompt:

> Move to the next prompt, but, no vercel deployment, just commit

Outcome:

- **Changed:** the first plan deployed to Vercel after every step. From prompt 2 on, every step ends with a commit only and no deploy.
- **Folded in:** after this I sent "next" (and "?" or "next step" a few times) to get prompts 3 to 22, one at a time. I did not paste the step reports back, so each prompt assumed the step before had gone as planned. At prompt 3 the AI flagged that my notes gave the deadline as 12:00 PM that day and offered to switch to the README first. I carried on with the build.
- **Folded in:** I asked "How many steps are left to complete the prototype?" after prompt 20. Answer: three, counting the one in progress (20 Notifications, 21 the four "Coming soon" pages, 22 the final pass).
- **AI flagged in prompt 22:** the README needs my 5 bets, which were not written in any project file, so the prompt leaves an empty "5 bets" heading for me to write instead of letting the tool invent them. The live Vercel link is still a separate step.
- **Result:** prompts 1 to 22 sent. Final counts in the plan: 65 of 65 core, 40 of 40 working stretch, 4 placeholder pages.

## 12 Dec 2026, 03:49 (Asia/Dhaka) — Claude Code
Goal: Step 2: the Dictate page, with canned clips, the overlay pill, cancel, clean-up levels, the meaning guard, the hallucination filter, insert, paste last, the diff and file upload.
Prompt: Read docs/prototype-scope.md (section 4 ground rules, section 5 step 2) and the rows for CAP-01, CAP-03, CAP-04, CAP-09, CAP-12, CAP-14, INS-01, INS-03, INS-04, OUT-01, OUT-02, OUT-03, OUT-04 in docs/feature-list.md. Build the Dictate page at /dictate. [...] CAP-02 hands-free and SUP-03 report come later, so leave them out.
[...]
   - guard clip: raw "So, um, we can't ship on Friday. The the fix needs, uh, two more days and about $400." Its canned Standard output must wrongly drop the "not" (for example "We can ship on Friday...") so the meaning guard has something real to catch.
[...]
7. Meaning guard (OUT-02), real logic in src/lib/guard.ts. [...]
- Commit with a message naming the feature IDs. Do not deploy.
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: The work stopped with "API Error: Your computer went to sleep mid-response". At 11:29 I sent "complete it", and Claude picked up where it stopped. Built: real logic for the guard, the filter, the diff and the pipeline in `src/lib/`, with a Node check script (`npm run check:logic`). Changes it reported: a fifth help guide for file errors (SUP-01 says every error links to a guide), its own word-level LCS instead of the diff package (my prompt allowed it), and the pill moved bottom right on phones because bottom centre covered the chat field. Commit 8571a12 "Step 2: Dictate page (...)".

## 12 Dec 2026, 11:40 (Asia/Dhaka) — Claude Code
Goal: Step 3: History, with seed data, search, copy and insert, delete with undo, and offline with retry.
Prompt: Read docs/prototype-scope.md (section 2 Judge tools, section 5 step 3) and the rows for HIS-01, HIS-02, HIS-03, HIS-06, CAP-07 and PLT-04 in docs/feature-list.md. Build the History page at /history, using the history entries that the Dictate page already writes to the store. [...] Leave HIS-04 (re-run as raw, clean or prompt) for a later step.
1. Seed data (src/lib/mock/history.ts). About 25 entries per account [...] One or two entries should mention an invoice, so the search "invoice" from the Where to click map finds something. [...]
6. Offline and retry (PLT-04, CAP-07), real logic. [...] Because the user has moved on, retried text goes to History, never into the current app. [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: While Claude was waiting longer for a slow first sign-in in its test script, Pushback, mine (redirect): I interrupted it ("[Request interrupted by user]") and sent "complete it". Claude finished the checks and committed. Design choices it reported: Dictate's field text and cursor moved into the store so History's Insert can reach them, the first retry fails on purpose so the 1 s and 2 s backoff is visible, and "Go offline" is not saved across reloads. Commit f3c6db2 "Step 3: History and recovery (...)".

## 12 Dec 2026, 11:59 (Asia/Dhaka) — Claude Code
Goal: Step 4: Prompt Mode in the Code editor and AI chat targets, with consent, the context chip, file tagging and code terms.
Prompt: Read docs/prototype-scope.md (section 5 step 4) and the rows for CMD-01, CMD-02, CMD-03, OUT-07 and PRV-06 in docs/feature-list.md. Add Prompt Mode to the Dictate page, inside the existing "Code editor" and "AI chat" targets. [...]
   - a short one ("rename get user to fetch user") whose prompt stays short, one or two lines, with no invented requirements
   The canned prompts may only contain what the speaker said.
[...]
6. File tagging (CMD-03), real logic in src/lib/file-match.ts. [...] With two matches, pick the open file and show "Picked the open file" with a way to choose the other one. [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Built with real logic for file matching, code terms and the prompt builder. Claude changed the Code editor's field from a commit-message box to an agent chat box, "because a prompt goes into the editor's chat, not a commit message". It also rewrote the short clip to say "camel case" and "dot ts", so the conversions show in the diff. Commit 70e7f1f "Step 4: Prompt Mode (CMD-01, CMD-02, CMD-03, OUT-07, PRV-06)".

## 12 Dec 2026, 12:11 (Asia/Dhaka) — Claude Code
Goal: Step 5: Plan and billing, with a demo clock, a plan state machine, trial, test checkout, failed-payment grace, cancel and refund.
Prompt: Read docs/prototype-scope.md (section 2 Judge tools, section 5 step 5) and the rows for BIL-01, BIL-02, BIL-03, BIL-05, BIL-06 and BIL-08 in docs/feature-list.md. Build the Plan and billing page at /billing. [...] No real payments and no Stripe SDK: every transaction is fake. [...]
1. Demo clock. Add a clock offset (in days) to the store and one helper, now(), that every date check in the app uses. [...]
5. Checkout (BIL-02). A modal checkout page that looks like a hosted checkout but is clearly marked "Test mode. No money moves." [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Built the billing state machine as pure functions in `src/lib/billing.ts`, Luhn checks and the three test cards. Claude added a "Move 1 week ahead" Judge tools button, saying the 7-day grace end (BIL-05) can't be reached in a demo without it. It added a sixth help guide for declined cards and shared the plan data with the landing page so the copy can't drift. The landing page looks the same. Commit 5b24f83 "Step 5: Plan and billing with mock transactions (...)".

## 12 Dec 2026, 12:26 (Asia/Dhaka) — Claude Code
Goal: Step 6: Settings, with hotkeys, mic, app behaviour, dictionary and privacy.
Prompt: Read docs/prototype-scope.md (section 5 step 6, section 7 Settings row) and the rows for SET-01, SET-02, SET-03, DIC-01, PRV-01, PRV-03 and PRV-04 in docs/feature-list.md. Build the Settings page at /settings. [...]
5. Dictionary (DIC-01), real logic. Seed 10 terms per account [...] Do not seed kubectl, so judges can add it. [...] Adding kubectl with "cube cuttle" and dictating that clip again must show kubectl.
[...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Built. Claude added rules I hadn't asked for: a hotkey must include Alt, Ctrl or Cmd and can't be Esc (Esc cancels), a "Plug mics back in" button so the disconnect can be retried, and the never-listen list also blocks History's Insert. Provider names are placeholders in `src/lib/mock/settings.ts`. Then "Run it locally". Commit 158fdd8 "Step 6: Settings (...)".

## 12 Dec 2026, 12:42 (Asia/Dhaka) — Claude Code
Goal: Step 7: onboarding at /welcome, with the role picker, permissions, the real mic level test and a guided first dictation.
Prompt: Read docs/prototype-scope.md (section 4 "One real audio feature", section 5 step 7, section 7 Onboarding row) and the rows for ONB-02, ONB-03, ONB-04 and ONB-05 in docs/feature-list.md. Build onboarding at /welcome. [...]
5. Mic level test (ONB-04), the one real audio feature. [...] Use getUserMedia and a Web Audio AnalyserNode to drive the bar from the real mic. [...] If the browser blocks the mic or getUserMedia is not available, fall back to a fake moving bar [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Built. Claude put Health check on the App tab as a card, not a new tab. The mic picks are display only, because the level bar always uses the browser's default mic. Permission answers are not saved between runs. Commit 3094005 "Step 7: Onboarding (ONB-02, ONB-03, ONB-04, ONB-05)".

## 12 Dec 2026, 12:53 (Asia/Dhaka) — Claude Code
Goal: Step 8: the weekly word meter, warnings, soft landing and the Team page. After this, all 8 core flows work in a thin version.
Prompt: Read docs/prototype-scope.md (section 2 Judge tools, section 5 step 8, section 7 Usage meter row) and the rows for LIM-01, LIM-02, LIM-03, LIM-04, TEM-01, TEM-02, TEM-03, ADM-01 and ADM-02 in docs/feature-list.md. Add the weekly word meter and the Team page at /team. [...]
5. Soft landing (LIM-04), real logic. The dictation that crosses the limit always finishes and inserts. [...]
10. Usage dashboard (ADM-01). Totals only [...] A clear line: "Admins see totals, never anyone's text." No per-person text anywhere.
[...]
- Update docs/build-progress.md (step 8 done, list the 9 IDs, and note that all 8 core flows now work in a thin version).
Outcome: Built. Claude extended the limit block to Prompt Mode and file upload as well as plain dictation, and counted "retried" dictations toward the weekly words. It noted that "Jump to day 14" starts a new week, so the meter resets to 0, as specified. Commit fa18f7f "Step 8: Usage meter and team admin (...)".

## 12 Dec 2026, 13:14 (Asia/Dhaka) — Claude Code
Goal: Step 9: finish the † core features: hands-free, the meaning-changed report, re-run, the IDE extension step, per-app rules and snippets.
Prompt: Read the rows for CAP-02, SUP-03, HIS-04, ONB-06, SET-04 and DIC-03 in docs/feature-list.md and the † note under section 5 of docs/prototype-scope.md. These finish features that the thin core left out. [...] Reuse the Dictate pipeline, the pill, the diff panel and the History rows. Don't break anything that already works.
[...]
7. Update the "Where to click" flows in the Help page or a Judge tools note only if they already exist. Otherwise skip, it comes in the final step.
[...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: This is the first prompt with "Don't break anything that already works"; every later step keeps it. Built. Claude skipped point 7 as instructed, because no Where to click list existed yet. It added a "cube cuttle" seed entry so there was something to re-run after adding kubectl, and made snippet cues at least two words long. My next message, "run locally", hit the session limit (reset 4:20 pm); after the reset the app was running. Commit a0369e3 "Step 9: Finish features part 1 (...)".

## 12 Dec 2026, 17:23 (Asia/Dhaka) — Claude Code
Goal: Step 10: the last core features: billing portal, team seat billing and team trial, shared team terms, and leaving a team.
Prompt: Read the rows for BIL-04, BIL-10, TEM-04 and TEM-05 in docs/feature-list.md and docs/prototype-scope.md section 5 steps 5 and 8. These are the last core features. [...]
   - Accepting an invite mid-term adds a seat with a prorated charge: $216 a year times the days left in the period divided by 365, rounded to cents. [...]
- Update docs/build-progress.md (step 10 done, list the 4 IDs, and note that all 65 core features are done).
Outcome: Built. Claude gave the pro@ seed 3 payments to produce the 3 seed invoices, and added a thousands separator to every amount. Removing a seeded member only changes the team, since those members aren't real accounts. Commit fbb2f57 "Step 10: Finish features part 2 (BIL-04, BIL-10, TEM-04, TEM-05)".

## 12 Dec 2026, 17:40 (Asia/Dhaka) — Claude Code
Goal: Step 11 (stretch D): a Privacy center with export, delete, devices and an audio buffer.
Prompt: Read docs/prototype-scope.md (section 6 step 9, section 7 "Stretch: Privacy center" row) and the rows for PRV-02, PRV-05, PRV-07, PRV-08, PRV-09 and CAP-06 in docs/feature-list.md. Build a Privacy center at /settings/privacy [...] Core is done, so if something here clashes with a core feature, keep the core behaviour.
[...]
2. Nothing kept in the cloud (PRV-02). [...] Mark this section "Simulated: a policy, not something the browser can prove."
[...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: First prompt with the "keep the core behaviour" rule. Built with a real Markdown and CSV export. Claude flagged a side effect of my spec: sign-out now always warns and wipes, so signing out and back in resets that account's demo data. Encryption is stated as simulated, not real. Commit fcca816 "Step 11: Privacy center (...)".

## 12 Dec 2026, 17:48 (Asia/Dhaka) — Claude Code
Goal: Step 12 (stretch B): spoken formatting, self-corrections, tone, the Terminal target, password fields, auto-send and long dictations.
Prompt: Read docs/prototype-scope.md (section 6 step 10, section 7 "Stretch: Smart output" row) and the rows for OUT-05, OUT-06, OUT-08, INS-02, INS-05, INS-06 and CAP-08 in docs/feature-list.md. [...]
3. Self-corrections (OUT-06), real logic. [...] Important: the meaning guard must treat a self-corrected word as intended and not restore "Tuesday". Add a unit-style check for this in a small test file or a dev-only assertion.
[...]
- Run npm run dev and test: [...] the earlier clips still give the same results as before; everything by keyboard.
Outcome: Built. One guard change: a word followed by a colon ("today:") now counts as present, or the formatting clip would have been wrongly restored. Claude said every earlier guard check still passes. AI self-corrected: its own clip test found the false restore before I saw it. "sorry" and "actually" only correct in clear cases (same kind of word); "no wait" and "I mean" always correct. Commit 1f59d87 "Step 12: Smart output, insertion and reliability (...)".

## 12 Dec 2026, 18:12 (Asia/Dhaka) — Claude Code
Goal: Step 14 (stretch H): post to a team chat and create tickets by voice, with mock destinations. I skipped step 13 here.
Prompt: Read docs/prototype-scope.md (section 6 step 12, section 7 "Stretch: Command Mode, integrations" row) and the rows for INT-02 and INT-03 in docs/feature-list.md. Add two voice integrations with mock destinations. [...] Use generic names, not real brands: "Team chat" for the channel and "Issue tracker" for tickets. Reuse the ConfirmCard from step 13. Don't break anything that already works.
[...]
5. Create a ticket (INT-03). Build a title from the first sentence (trimmed to about 60 characters, real logic) and use the rest as the description, adding nothing the speaker didn't say. [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Claude flagged it first: "this step reuses the ConfirmCard and the Alt+K command hotkey 'from step 13', but step 13 hasn't been built yet. Steps went from 12 to 14." Rather than stop, it built a small generic ConfirmCard and wired Alt+K for these commands only, counted no CMD IDs as done, and said so in the progress doc. It added a "post this to #random" clip so the unknown-channel error can be seen. Claude flagged the missing step 13 again in the reports for steps 15, 18, 19, 20 and 21. I did not act on it. I never went back to step 13 (CMD-04 to CMD-08, INS-07). Commit 922d9cd "Step 14: Integrations (INT-02, INT-03)".

## 12 Dec 2026, 18:21 (Asia/Dhaka) — Claude Code
Goal: Step 15 (stretch C): learn from my fixes, US or UK spelling, play audio, the language check and translation, and seeding the dictionary.
Prompt: Read docs/prototype-scope.md (section 6 step 13, section 7 "Stretch: Language" row) and the rows for DIC-02, SET-05, HIS-05, CAP-10, CAP-11 and ONB-07 in docs/feature-list.md. [...]
6. Mixed language in, English out (CAP-11). [...] Run the meaning guard across the two: names, times and numbers in the original must appear unchanged in the English [...]
7. Seed your dictionary (ONB-07). [...] Make it handle 1,000+ terms without freezing (test with a generated list) [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Built. The cross-language guard warns but can't restore words across languages. With US English as the default, the History day headings changed format, and UK gives the old one back. Claude repeated that step 13 still wasn't built. Commit ad3b83d "Step 15: Personalization and language (...)".

## 12 Dec 2026, 18:34 (Asia/Dhaka) — Claude Code
Goal: Step 16 (stretch F): upgrade and downgrade with proration, tax and VAT, regional pricing and fair use.
Prompt: Read docs/prototype-scope.md (section 6 step 14, section 7 "Stretch: Plans, admin, support, emails" row) and the rows for BIL-07, BIL-11, BIL-12 and LIM-06 in docs/feature-list.md. [...] Use now() from the demo clock for every date. [...]
3. Regional pricing (BIL-12). For Bangladesh, India, Pakistan and Indonesia, show Pro at about $6 a month [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Built. Claude flagged one number of its own: the regional annual price of $5 a month ($60 a year) is its assumption, because the rows only say about $6 a month. Team seat billing has no tax. One billing country field is shared by the plans page, checkout and the portal. Commit 8b04c2f "Step 16: Plan changes (BIL-07, BIL-11, BIL-12, LIM-06)".

## 12 Dec 2026, 18:44 (Asia/Dhaka) — Claude Code
Goal: Step 17 (stretch J): team privacy policies and an internal support console that never shows dictated text.
Prompt: Read docs/prototype-scope.md (section 6 step 15, section 7 "Stretch: Plans, admin, support, emails" row) and the rows for ADM-03 and ADM-05 in docs/feature-list.md. [...]
   Write one function, effectiveSettings(account), that merges personal settings with team policies (policy wins), and make Dictate, History, Settings and the Privacy center read from it. [...]
2. Support console (ADM-05). [...] Never any dictated text, history text or dictionary terms; show "Content is never visible here" where text would be. [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Built `effectiveSettings()` and the console with confirm-and-reason actions and an audit log. The test checked that no dictated text or dictionary term appears in the console. "Who" in the audit log is a placeholder, since there is no support login. Policies apply to owners and admins too. Commit 8c01f64 "Step 17: Admin extras (ADM-03, ADM-05)".

## 12 Dec 2026, 19:26 (Asia/Dhaka) — Claude Code
Goal: Step 18 (stretch I): screen reader announcements, display options, and voice stop and scratch that.
Prompt: Read docs/prototype-scope.md (section 6 step 16) and the rows for ACC-02 and ACC-03 in docs/feature-list.md. [...]
   - Add a clip for hands-free mode that ends with "stop": [...] The word "stop" inside a normal sentence ("don't stop the build") must not end it and must stay in the text.
4. Check the whole app once with the keyboard and with the axe browser extension or @axe-core/react in dev only, and fix any serious issues it finds [...]
- Finish with a short report: files added or changed, feature IDs done, accessibility issues fixed, anything skipped or changed from the scope.
Outcome: Built one shared announcer, the Accessibility tab, scratch that and voice stop. axe-core found no violations on the pages checked. The one real fix was the onboarding mic meter ignoring the app's Reduce motion switch. AI self-corrected: Claude found this in its own checks. Claude noted that the landing page's code changed (the shared reduced-motion hook) but its behaviour didn't. Commit c6bb783 "Step 18: Accessibility extras (ACC-02, ACC-03)".

## 12 Dec 2026, 21:32 (Asia/Dhaka) — Claude Code
Goal: Step 19 (stretch E): send diagnostics, the changelog, the status page and the provider outage banner.
Prompt: (sent mid-turn, just after a usage limit reset) Read docs/prototype-scope.md (section 6 step 17) and the rows for SUP-02 and SUP-04 in docs/feature-list.md. Add diagnostics, a changelog, a status page and a provider outage banner. [...]
1. Send diagnostics (SUP-02). [...] It must contain no dictated text, no history text, no dictionary terms, no audio and no email address. Write a small sanitize function and a dev-only check that fails if any history text appears in the bundle. [...]
4. Outage banner (SUP-04), real logic. [...] Offline mode and the outage must work together without double banners (offline wins).
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Built, with /changelog and /status public and linked from the landing footer. AI self-corrected: before starting, Claude ran the landing gate it had put off: the existing heading waiver now had to point at `h2#prompt-title`, so it moved the waiver and kept its reason. The gate passed again after the footer links went in. The outage switch is not saved across reloads, like "Go offline". Commit b4235f3 "Step 19: Support and status (SUP-02, SUP-04)".

## 12 Dec 2026, 21:43 (Asia/Dhaka) — Claude Code
Goal: Step 20 (stretch G): the mock email outbox, account emails with real triggers, the trial summary and notification settings.
Prompt: Read docs/prototype-scope.md (section 6 step 18, section 7 "Stretch: Plans, admin, support, emails" row) and the rows for NOT-02, NOT-03 and NOT-04 in docs/feature-list.md. [...]
   Each email is sent once per event (no duplicates on reload). [...]
4. Notification settings (NOT-04). [...] Billing emails (payment failed, receipt, plan changed) are shown on and locked, with "Billing emails always stay on". [...]
- Finish with a short report: files added or changed, feature IDs done, anything skipped or changed from the scope.
Outcome: Claude chose to work out due emails from state (`dueEmails()` compares billing and trial state with the keys already sent) rather than from each button, so a reload never resends. Turning an email type off skips that event for good. Seed payments send no receipts. Commit 9a4c55b "Step 20: Notifications (NOT-02, NOT-03, NOT-04)".

## 12 Dec 2026, 21:52 (Asia/Dhaka) — Claude Code (design-taste-frontend gate on the landing page)
Goal: Step 21 (batch K): four "Coming soon" platform pages and a shared waitlist, counted apart from the working features.
Prompt: Read docs/prototype-scope.md (section 4 "Placeholders are counted apart", section 6 step 19, section 7 Placeholders row) and the rows for PLT-02, PLT-07, PLT-08 and PLT-09 in docs/feature-list.md. Add four placeholder pages. They are not working features, and every one must say "Coming soon" clearly. [...] No real logos or brand marks [...]
6. Waitlist form. [...] Joining twice shows "You're already on the list". Nothing is sent anywhere.
7. In docs/build-progress.md and anywhere the app counts features, keep these 4 separate from the working stretch features, as the scope says.
[...]
- Finish with a short report: files added or changed, pages added, anything skipped or changed from the scope.
Outcome: Claude decided up front to make /download and the four pages public, so the landing footer link works for signed-out visitors. The waitlist is per browser, not per account. The landing footer link reads "Apps", not "Get the apps", because the longer label put the closing section 1px over the gate's height check and no waivers were left. The public page header now wraps on phones (it overflowed by 41px). AI self-corrected: both the 1px gate failure and the 41px overflow came from Claude's own checks. Commit f4f4c04 "Step 21: Platform placeholder pages (...)".

## 12 Dec 2026, 22:04 (Asia/Dhaka) — Claude Code (design-taste-frontend gate)
Goal: The final pass: a reviewer guide, cleanup, full checks, the gate, a feature count audit and a README. No new features.
Prompt: This is the last step. Read docs/prototype-scope.md (sections 2, 3, 7 and 8) and docs/build-progress.md. Don't add new features. Make the prototype ready for a reviewer. [...]
1. Where to click (in the app). Add a page at /guide, linked from the Judge tools drawer and the login page ("New here? See where to click"). [...]
5. Feature count. Check docs/build-progress.md against docs/prototype-scope.md: 65 core, 40 working stretch, 4 placeholder, 13 not built, 122 in total. Every ID should appear exactly once, with its step and status. Fix any gaps.
6. README.md. [...]
   - 5 bets: leave the heading with a one-line note "To be written by the author." Do not write the bets.
[...]
- Finish with a short report: what you fixed, the gate result, any warnings left, the final feature count, and anything that still doesn't work.
Outcome: Claude's first line pushed back on my numbers: step 13 was never built, so with "no new features" the count can't reach 40 working stretch. It reported 99 working (65 core, 34 stretch), 4 placeholders and 19 not built, and said so in the guide, the README and the progress doc. The audit found 10 † IDs listed twice and the 13 not-built IDs missing from the table, and fixed both. Cleanup: the leftover "Comes in step N" slot and the "Built in a later step" card were removed, dev logs gated, curly quotes made straight, a 404 page added, and every route given a title and description. The build warning was fixed. Text fields and disclosure toggles got the amber focus ring after the gate flagged faint focus. The landing gate passes. App pages still fail the gate's landing-page rules (hero, call to action, moment), and Claude left those as not fitting app screens. lucide-react stays because the dialog and toasts use it. All 12 earlier step tests passed again. AI self-corrected: the duplicate IDs, the faint focus ring and the build warning were all found by Claude's own checks. Claude also flagged the step 13 gap as the first line of its reply. I did not send a reply, and the commit went in with the count of 34. Commit 54d3f97 "Final pass: guide, cleanup, README".

## 12 Dec 2026, 22:21 (Asia/Dhaka) — Claude (app, Project chat: Roadmap)
Goal: Build Deliverable 3, the roadmap with a timeline, from the approved documents only, and resolve the capacity gap honestly.

Prompt:

> Create Deliverable 3: the Roadmap with a timeline view. Base it ONLY on our approved docs: docs/feature-list.md (phases MVP / v1 / Later, S/M/L sizes, engineer-weeks, dependencies, P0 list, engineer streams, capacity check), docs/customer-profiles.md (ICP order: engineers first, then founders/PMs, then second-language professionals; Mac-first, Windows timing) and docs/prototype-scope.md. Team: 4 full-stack engineers + 1 QA, no designer. Author: Md Misbahul Islam, CEO. Do not invent features, numbers or dates that are not in those docs. [...]
> BEFORE BUILDING: ask me short questions (for example start date, how many weeks the MVP should take, whether v1 is in the roadmap window). Give 2-3 options and your recommendation for each. Wait.
> THE ROADMAP MUST ANSWER [...] What fits a 5-person team. Use the capacity numbers from the feature list. The feature list says MVP needs more engineer-weeks than the team has. The roadmap must resolve that honestly: either split MVP into "MVP Core" and "MVP Next", or move items, and say what moves. [...] "What we cut if we run late": a clear, ordered list of what drops first and what never drops. [...]
> FORMAT [...] PDF: landscape, simple, easy to scan, same color scheme as the other docs, 3-4 pages max. [...]
> RULES [...] Mark clearly what is from our docs vs my planning judgment. After building, check for clipped charts, overflow and any number that does not match docs/feature-list.md. Fix them, then give me both files.

Outcome:

- **AI asked** 7 questions with a recommendation each: start date, how to close the MVP gap (39 engineer-weeks needed against about 32), what goes into MVP Next, the 2-week v1 overrun (53 against about 51), how much the roadmap covers, the exit check per phase, and who owns what in v1.

## 12 Dec 2026, 22:26 (Asia/Dhaka) — Claude (app, Project chat: Roadmap)
Goal: Answer the roadmap questions.

Prompt:

> 1. Start Date: December 16
> 2. A
> 3. A
> 4. A
> 5. A
> 6. A
> 7. A

Outcome:

- **Decided:** week 1 starts 16 Dec 2026. The AI had recommended relative weeks only, because no date was approved. I gave a date instead. MVP is split: MVP Core in weeks 1 to 10 with the private beta in week 10, MVP Next in weeks 11 to 12, v1 in weeks 13 to 28. The AI picks the MVP Next items (P0 items nothing depends on). In v1 the smallest P1 items slip first. MVP and v1 are planned in detail, and Later is one 38 engineer-week block. Exit checks: MVP uses validation Test 2, v1 uses Test 3, Later and Windows use Test 4. v1 keeps the 4 engineer streams by area, marked as planning judgment.
- **Folded in:** I then wrote "complete it", so the AI built both files without more check-ins.
- **AI produced:** docs/roadmap.md and a 4-page landscape docs/roadmap.pdf. Key dates: beta opens week 10 (23 Feb), MVP Next done week 12 (9 Mar), paid launch on Mac with Team week 20 (4 May), Windows public and v1 done week 28 (29 Jun 2027). Cuts 1 to 5 on the cut list add up to 2.5 engineer-weeks, which covers the v1 gap.
- **AI flagged:** two dependency loops in the feature list; 12 MVP items moved to a different engineer than the feature list's streams so nobody waits on the critical path; the Prompt Mode chain has zero slack in MVP Core.

## 12 Dec 2026, 22:39 (Asia/Dhaka) — Claude (app, Project chat: Roadmap)
Goal: Remove the open questions from the roadmap.

Prompt:

> remove the open questions

Outcome:

- **Changed:** the open questions section and the two places that pointed to it were removed from both files. The PDF stayed 4 pages, with page 4 holding only the risks and the cut list. The number check still passed.

## 12 Dec 2026, 22:44 (Asia/Dhaka) — Claude (app, Project chat: Roadmap)
Goal: Fix the two dependency loops the roadmap found in the feature list, and make four edits to the roadmap.

Prompt:

> Our roadmap found two dependency loops in docs/feature-list.md: CAP-06 > PRV-05 > HIS-01 > CAP-06, and TEM-01 > BIL-10 > TEM-02 > TEM-01. A dependency map must not have loops. For each loop, propose the smallest change that breaks it (remove or reverse ONE dependency, with the reason). Do not change any feature's name, priority, phase or size, and keep every count and total the same. Show me the proposed change first and wait for my OK. [...]
> and Make these edits to the roadmap and rebuild both files:
> 1. In section 5, remove the "Two loops... kept as they are" paragraph. Replace it with one line [...]
> 2. In the risks table (v1) add: "The 20% buffer sits at the end (weeks 26 to 28), so a billing or Team bug found mid-phase has no slack. Do: QA runs billing and Team tests in weeks 13 to 20 as planned, and bugs are fixed the same week." Source: [Plan].
> 3. Add one line under the timeline: "No holidays are planned separately; the 20% buffer covers them." [Plan]
> 4. In the PDF page 1, draw the timeline as a real Gantt (bars per phase, milestone markers, 4 engineer lanes + QA), not the ASCII sketch.
> Re-check that every number still matches docs/feature-list.md.

Outcome:

- **Pushback, mine:** "A dependency map must not have loops." The AI had left the two loops in place and listed them as an open question. I asked for them to be fixed in the feature list instead.
- **AI proposed:** loop 1, remove HIS-01 from PRV-05's dependencies, so the order is PRV-05, CAP-06, HIS-01 (encrypted storage is the layer both the audio buffer and History save into). Loop 2, remove BIL-10 from TEM-01's dependencies, so the order is TEM-01, TEM-02, BIL-10 (a team must exist before invites, and seats are billed only once an invite is accepted). A scan of all 122 features found no other loops, and no roadmap week moves.
- **Done:** edits 2 and 3 were added and both roadmap files rebuilt, with the number check passing.
- **AI pushed back on edit 4:** page 1 of the PDF was already a drawn Gantt chart. The text sketch was only in the Markdown.
- **Open:** my OK on the loop fix had not been given at the time of this log, so the feature list update and roadmap edit 1 were still waiting.

## 12 Dec 2026, 22:46 (Asia/Dhaka) — Claude (app, Project chat: Architecture)
Goal: Build Deliverable 4, the system architecture diagram, from the approved documents only, with every component traced to feature IDs.

Prompt:

> Create Deliverable 4: the System Architecture Diagram, as a PDF, plus a Markdown copy. Base it ONLY on our approved docs: docs/feature-list.md (features, IDs, dependencies, capacity), docs/roadmap.md (phases, lanes, risks), docs/customer-profiles.md (Mac first, then Windows; engineers first) and docs/prototype-scope.md (what the prototype mocks). Team: 4 full-stack engineers + 1 QA, no designer. Author: Md Misbahul Islam, CEO. Do not invent features, numbers or vendor claims. Where a choice is mine (for example which vendor), mark it [Plan] and give the reason.
> BEFORE BUILDING: ask me up to 3 short questions with 2-3 options each and your recommendation (for example: speech-to-text provider, where the meaning-guard model runs, hosting and payment provider). Keep the design simple enough for 5 people to build and run; prefer managed services and one backend over microservices, and say why. Wait for my answers.
> WHAT THE DIAGRAM MUST SHOW [...] Voice pipeline: hold-to-talk -> local audio safety buffer -> speech transcription -> clean-up and meaning guard -> insertion into the target app. Show where audio and text live and what is NOT stored in the cloud. [...] Failure paths: offline or provider down (degraded mode, retry queue), payment failed (grace), limit reached (soft landing). [...]
> PDF FORMAT (use the pdf skill; landscape, simple, easy to scan, same color scheme as the other docs, 4 pages max) [...]
> RULES - Every component must trace to feature IDs from the feature list; list any feature that has no home in the architecture and any component with no feature (that is a gap I want to see). [...] After building, check the PDF for overflow, clipped text, unreadable diagrams and any ID or phase that does not match the docs. Fix them, then give me docs/architecture.pdf and docs/architecture.md.

Outcome:

- **AI asked** 3 questions: speech-to-text provider, where the meaning guard runs, and hosting, auth and database. It did not ask about payments, because the feature list already names Stripe, and said it would pick the email, error reporting and analytics vendors itself and mark them [Plan].

## 12 Dec 2026, 22:48 (Asia/Dhaka) — Claude (app, Project chat: Architecture)
Goal: Answer the architecture questions.

Prompt:

> 1. A
> 2. A
> 3. B

Outcome:

- **Decided:** Deepgram for speech-to-text, and the meaning guard runs on our backend. For hosting I picked all on AWS. The AI had recommended one TypeScript backend on Vercel with Supabase, as one codebase with no DevOps person.
- **AI produced:** docs/architecture.pdf (4 landscape pages) and docs/architecture.md: a system diagram coloured by phase with the privacy boundary and 5 design decisions, the dictation flow in 13 numbered steps with the latency path and failure paths, a data and privacy map with the billing and limits flow, and a table of 16 components with feature IDs, owner lane and main risk, plus what the prototype fakes vs what is real.
- **Gaps shown, as I asked:** all 122 features have a home. Three components have no feature behind them: cloud operations, release and code signing, and tracking speech and LLM costs. One tension: CAP-14 resumable upload vs zero cloud retention.
- **AI changed:** the traceability check moved from page 4 to page 1, because page 4 had no room.

## 12 Dec 2026, 23:04 (Asia/Dhaka) — Claude Code
Goal: A first prompt log for the prototype work, built from the transcripts and git history instead of from memory.
Prompt: I need my AI prompt log for the prototype work in this repo. This is a required, heavily weighted deliverable for a PM take-home. The reviewers read it to understand how I think: how I break problems down, where I push back on the AI, and how I turn raw output into product decisions.

Do NOT write it from memory. Build it from evidence: [...]
Then write docs/promptlog-claude-code.md (a NEW file; do not touch docs/promptlog.md, I will merge them myself). [...]
WHEN DONE, reply with: the number of sessions and prompts found, the number of entries written, the list of entries that contain "[fill in]" markers, and the 5 entries where my pushback was strongest. Do not commit.
Outcome: Claude wrote a Python script that pulls every user message from the two transcripts. Its first version missed the 4 messages I sent mid-turn and merged two repeated prompts ("Stop npm run dev", "complete it"). AI self-corrected: both were fixed before the count was used. It wrote `docs/promptlog-claude-code.md` with 31 entries. AI self-corrected: before replying, it checked its own claims against the transcripts and fixed two of them, the cause of the step 19 waiver change and the reason for the darker amber. Its reply gave the commit count as 34; `git log` has 32. Not committed, as asked.

## 13 Dec 2026, 02:48 (Asia/Dhaka) — Claude Code
Goal: Merge my three prompt-log files into one final docs/promptlog.md.
Prompt: Merge my three prompt-log files into one final file: docs/promptlog.md.
Inputs:
- docs/promptlog-claude-code.md (Claude Code prototype work)
- docs/promptlog-sources/chat-project.md (Claude app, Project chats)
- docs/promptlog-sources/chat-advisor.md (Claude app, advisor chat, plus entries for Stitch and Google AI Studio)
Do not invent anything. Do not change my words in Prompt and Outcome lines, except for the fixes listed below. [...]
10. Do not commit and do not edit any other file. [...]
Outcome: Claude stopped before changing anything. `docs/promptlog-sources/` and both chat files did not exist, and a search of Desktop, Downloads and Documents found nothing. It also flagged that the committed `docs/promptlog.md` holds 17 Project chat entries and is the only copy of them, so writing the merge there would overwrite it. It offered two ways forward and edited no file. I acted on the AI's flag: my next prompt (13 Dec 2026, 02:57) saves to a new path in `docs/promptlog-sources/` and says "Do not touch docs/promptlog.md".

## 13 Dec 2026, 02:57 (Asia/Dhaka) — Claude Code
Goal: Rebuild the Claude Code prompt log as a source file for the merge, with clear labels for who pushed back.
Prompt: Create my prompt log for the prototype work in this repo. It is a required, heavily weighted take-home deliverable. [...]
SAVE THE RESULT TO: docs/promptlog-sources/claude-code.md (create the folder if it does not exist). Do not touch docs/promptlog.md, and do not commit. [...]
- Attribution. Write "Pushback, mine" only where the correction or rejection was clearly MY message, and quote it. If you found and fixed a problem yourself, write "AI self-corrected". If I acted on something you or another tool flagged, write "I acted on the AI's flag". [...]
Run a script to check that every entry has Goal, Prompt and Outcome, the dates are in order, and nothing secret [...] is in the file.
Outcome: This file. It reuses the evidence from the 12 Dec 2026, 23:04 entry, re-extracted to include my newer prompts, and adds the three labels. Not committed, as asked.

## 13 Dec 2026, 04:07 (Asia/Dhaka) — Claude (app) and Claude Code
Goal: Fix the gaps found in a final review of the repo and build against the brief, then clean up before submission.
Prompt: The fix prompts, run one at a time in Claude Code:
- In README.md, find the "## 5 bets" section. It currently says "To be written by the author." [...]
- In README.md, find the line "Live URL: to be added". [...]
- In docs/promptlog.md there are unfinished placeholder notes in square brackets: [...]
- docs/promptlog.pdf is outdated: it stops at 11 December, while docs/promptlog.md is the full, current log. [...]
- docs/feature-list.md says 105 features work in the prototype (4 placeholders, 13 not built). [...]
- Final step before submission. [...]
Outcome: Claude reviewed the repo and build against the brief and found an empty "5 bets" section, a missing live URL, unfinished "fill in" notes, an outdated prompt log PDF, and a feature count of 105 against a build of 99. The review in Claude Code also flagged two dependency loops in feature-list.md; they were not changed in this round. Claude drafted the 5 bets from my docs and wrote the fix prompts. I acted on the AI's flag: I ran the prompts one at a time in Claude Code.
- **5 bets:** added to the README exactly as drafted. Commit f479cf9 "README: add 5 product bets".
- **Live URL:** https://whisperflow-prototype.vercel.app/ added to the README. Claude Code checked that /, /login, /dictate and /guide load. Commit 036bd5d "README: add live URL".
- **Unfinished notes:** 9 bracketed "fill in" notes removed from this log. The "[fill in]" inside a quoted prompt was kept, as asked. Commit b458d75 "Prompt log: remove unfinished notes".
- **Old PDF:** docs/promptlog.pdf deleted; this .md is the only prompt log. Commit 3b0d36a "Remove outdated prompt log PDF".
- **Feature count:** Claude Code checked CMD-04 to CMD-08 and INS-07 against docs/build-progress.md first. The feature list now says 99 working, 4 placeholder, 19 not built, with those 6 marked as planned for the prototype but not built. The PDF was edited in place to keep its layout and stayed at 12 pages. Commit 6e048bf "Feature list: match prototype counts to the build".
- **Cleanup:** docs/promptlog-sources/ and docs/promptlog-claude-code.md deleted, and this entry added. Commit "Final cleanup and prompt log update".
