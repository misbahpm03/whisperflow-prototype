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
- **This log:** built from the full project history. Every prompt in it is one I actually sent, and the PDF is laid out from this Markdown, so the two match.

## 12 Dec 2026, 03:16 (Asia/Dhaka) — Claude (app, Project chat: Prototype build)
Goal: Get one ready-to-paste prompt at a time to build the whole prototype in my own terminal, on top of the landing page I had already built.

Prompt:

> I've built the prototype's landing page, the context has been attached as md file. Based on this given languages and system I move forward with prototyping, and I'm building it on the terminal. So need step by step prompt to complete the whole prototype first, one step at a time, read the prototype scope, step by step feature and system implementation, One prompt at a time, then I will share the response here, and then proceed to next prompt, and give me update how much we've progressed and how much is pending in short.

Outcome:

- **AI produced:** a 22-step plan that follows the build order in the prototype scope. Steps 1 to 8 are the 8 core flows in a thin version (55 features), steps 9 and 10 are the † items (core done, 65 of 65), steps 11 to 21 are the stretch batches with the 4 placeholder pages last, and step 22 is a final pass. It sent prompt 1 (login, app shell, toasts, help, Judge tools) with standing rules for every step: static export, mock data, existing design tokens, the taste and copy rules, and keyboard access.
- **Kept:** the plan and the format of one prompt per step with a short progress line.

## 12 Dec 2026, 03:41 (Asia/Dhaka) — Claude (app, Project chat: Prototype build)
Goal: Move to step 2 and change how each step ends.

Prompt:

> Move to the next prompt, but, no vercel deployment, just commit

Outcome:

- **Changed:** the first plan deployed to Vercel after every step. From prompt 2 on, every step ends with a commit only and no deploy. [reason not recorded, fill in]
- **Folded in:** after this I sent "next" (and "?" or "next step" a few times) to get prompts 3 to 22, one at a time. I did not paste the step reports back, so each prompt assumed the step before had gone as planned. At prompt 3 the AI flagged that my notes gave the deadline as 12:00 PM that day and offered to switch to the README first. I carried on with the build. [reason not recorded, fill in]
- **Folded in:** I asked "How many steps are left to complete the prototype?" after prompt 20. Answer: three, counting the one in progress (20 Notifications, 21 the four "Coming soon" pages, 22 the final pass).
- **AI flagged in prompt 22:** the README needs my 5 bets, which were not written in any project file, so the prompt leaves an empty "5 bets" heading for me to write instead of letting the tool invent them. The live Vercel link is still a separate step.
- **Result:** prompts 1 to 22 sent. Final counts in the plan: 65 of 65 core, 40 of 40 working stretch, 4 placeholder pages.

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

- **Changed:** the open questions section and the two places that pointed to it were removed from both files. The PDF stayed 4 pages, with page 4 holding only the risks and the cut list. The number check still passed. [reason not recorded, fill in]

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

- **Decided:** Deepgram for speech-to-text, and the meaning guard runs on our backend. For hosting I picked all on AWS. The AI had recommended one TypeScript backend on Vercel with Supabase, as one codebase with no DevOps person. [reason not recorded, fill in]
- **AI produced:** docs/architecture.pdf (4 landscape pages) and docs/architecture.md: a system diagram coloured by phase with the privacy boundary and 5 design decisions, the dictation flow in 13 numbered steps with the latency path and failure paths, a data and privacy map with the billing and limits flow, and a table of 16 components with feature IDs, owner lane and main risk, plus what the prototype fakes vs what is real.
- **Gaps shown, as I asked:** all 122 features have a home. Three components have no feature behind them: cloud operations, release and code signing, and tracking speech and LLM costs. One tension: CAP-14 resumable upload vs zero cloud retention.
- **AI changed:** the traceability check moved from page 4 to page 1, because page 4 had no room.
