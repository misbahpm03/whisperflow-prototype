# WhisperFlow: Customer profiles & targeting

*Deliverable 1 · Md Misbahul Islam · 10 Dec 2026*

*Brief: “Who is WhisperFlow for, and who comes first? Define your ICP(s): segments, their jobs-to-be-done, why they would pay, why they would churn. Be explicit about who you are not targeting and why. Rank them.”*

> **How to read the evidence.** **[V]** verified from a primary source or reputable press, dated. **[I]** inference: my judgement as CEO, not a fact. **[W]** weak: one anecdote, a competitor's blog or an unaudited figure. Small numbers after a tag point to the Sources list at the end. Scores are 1–5 and are my judgement **[I]**.

## The answer in one page

|  |  |
|---|---|
| **Who it is for** | People who write all day **to other people and to AI** (Slack, email, Linear, Cursor, Claude) at 10–200 person tech companies, who already pay for AI tools. |
| **Who comes first** | **Engineers who prompt AI coding agents** (S1). They write long, high-stakes instructions dozens of times a day, and we can reach them cheaply. Mac first. |
| **Why now** | Clean dictation is becoming a free OS feature **[V]**<sup>8,9,10</sup>. People will still pay for a voice layer they **trust** (it never changes what they meant), that **does things** (prompt, reply, ticket), and that works **the same in every app** **[I]**. |
| **How we grow** | Land engineers, then their founders buy a **Team plan**, then the remote second-language teammates in the same accounts join once Windows ships **[I]**. |
| **Platform timing** | Used the same way throughout: **Mac first.** The MVP is one web app with a thin Mac desktop helper. **The Windows helper ships around month 6, before Stage 3**, and we only start targeting S3 then. |

### Ranking at a glance

| Rank | Segment | Tier | Score | Evidence |
|---|---|---|---|---|
| 1 | **S1 Agent Driver**: Engineers prompting AI coding agents | Primary | 4.60 | High |
| 2 | **S2 Async Operator**: Founders, PMs and eng leads | Secondary | 4.20 | Med |
| 3 | **S3 Second-Language Pro**: Second-language professionals | Secondary | 3.65 | Med–Low |
| 4 | **S4 Neurodivergent worker**: ADHD and dyslexic knowledge workers | Later | 3.60 | Low–Med |
| 5 | **S5 Hands-limited user**: RSI and motor impairment | Later | 3.55 | Med |
| 6 | **S6 Pipeline Owner**: Sales and customer success | Later | 3.30 | Med |
| 7 | **S7 Dragon Refugee**: Legal professionals | Later | 3.10 | Med |
| – | **Not targeting**: students, support agents, healthcare, pro writers, meeting-notes buyers, mobile-only Android, 1,000+ staff enterprises | Not targeting | – | See §6 |

Scores use the weights in Section 2. S3 was re-scored down to 3.65 (see Section 2); the order did not change.

---

## 1. Who is WhisperFlow for, and who comes first?

> **Answer:** WhisperFlow is for AI-native builders and operators at 10–200 person tech companies. Engineers who prompt AI coding agents come first, because that is where free tools fail most and where we can win fastest.

### The research behind it

| Finding | What the research shows | What it means for us |
|---|---|---|
| **Market shift** | Apple (iOS 27), Google (Gboard Rambler) and Windows all shipped AI cleanup dictation in 2026 **[V]**<sup>8,9,10</sup>. Prices have converged at about $12/month on annual plans **[V]**<sup>1,13</sup>, and indie tools sell local or lifetime licences ($25–250) **[V]**<sup>13,14</sup>. | **“Removes my ums” stops being worth $12 a month.** Paid value must sit above clean dictation **[I]**. |
| **Competitor strengths** | Wispr Flow is praised for working in any app, fast setup and accuracy (G2: faster work 94 mentions, easy setup 90) **[V]**<sup>4</sup>. Raised $280M at $2B **[V]**<sup>3</sup>. Has developer features like file tagging in Cursor **[V]**<sup>1</sup>. | Any-app dictation and a 2-minute setup are table stakes we must match **[I]**. |
| **Competitor weaknesses** | Command Mode is experimental and off by default **[V]**<sup>1</sup>. Training is on by default for Free and Pro **[V]**<sup>1</sup>. The free cap is now unpublished after 4 changes **[V]**<sup>2</sup>. Wispr is spending its raise on meetings and hardware **[V]**<sup>3</sup>. | Voice-to-action, privacy and predictable limits are left open **[I]**. |
| **User complaints** | AI edits change meaning: dropped “not” and “never” **[W]**<sup>7</sup>; Auto Cleanup changed words unasked **[V]**<sup>6</sup>. Privacy clarity is the top Product Hunt complaint (7 mentions) **[V]**<sup>5</sup>. Lost notes **[V]**<sup>17</sup> and outages **[V]**<sup>6</sup>. | **Trust is the main churn driver.** Fidelity must be a core feature **[I]**. |
| **Crowded lanes** | Meetings: Granola at $1.5B **[V]**<sup>20</sup>, Otter about $100M ARR **[W]**<sup>21</sup>, Wispr Notetaker **[V]**<sup>1</sup>. Coding tools ship their own voice modes, each locked to one tool **[V]**<sup>11,12</sup>. | Stay out of meetings. Win by being the same voice in **every** AI tool **[I]**. |

> **The gap we own (CEO call **[I]**):** a voice layer that is **faithful** (never flips meaning, shows what AI changed), **executes intent** (turns a ramble into a prompt, reply or ticket) and works **across every app** with your team's vocabulary.

### Competitor positioning map

Horizontal axis: transcribes speech → executes intent (prompts, commands). Vertical axis: rewrites freely → faithful to meaning.

| Product | Transcribes or executes intent | Rewrites freely or faithful |
|---|---|---|
| Dragon (legacy) | Transcribes | Faithful |
| OS dictation (Apple, Google, Windows) | Transcribes | Faithful |
| Local indies (Superwhisper, VoiceInk) | Transcribes | Faithful |
| Willow | Transcribes | Rewrites freely |
| Wispr Flow | Executes intent | Rewrites freely |
| Coding-tool voice modes (one tool each) | Executes intent | Rewrites freely |
| **WhisperFlow (target)** | Executes intent | Faithful |

Every placement is my judgement **[I]**, based on the findings above. Meeting notetakers (Otter, Granola) are not shown: they capture what others say, a different job.

### Wedge: beachhead to expansion

**We start narrow with engineers, land the account through founders, then expand across language and into adjacent segments.**

| Stage | Goal | Who | We sell | Next when |
|---|---|---|---|---|
| STAGE 1 · Months 0–4 | Beachhead | S1 engineers at 10–200 person startups, on Mac (web app + Mac helper) | Prompt Mode: ramble in, structured prompt out, in any AI tool | Engineers invite teammates; shared project dictionary |
| STAGE 2 · Months 3–8 | Land the account | S2 founders, PMs and eng leads in the same companies | Same tool for Slack, email, Linear, plus Command Mode | The founder pays for a Team plan (from v1, not the MVP) |
| STAGE 3 · Months 6–12 | Expand across language | S3 remote second-language teammates. **Needs Windows** | Speak your language (or a mix), write polished English | Regional pricing, agency deals |
| STAGE 4 · Month 12+ | Adjacent | S4–S7: neurodivergent, RSI, sales, legal | Hands-free control, CRM, compliance | SOC 2, local model, integrations |

Stage timing is my plan **[I]**. Stages overlap on purpose: each starts while the last is still growing.

### Why engineers come first

- **Frequency builds the habit.** Engineers prompt agents dozens of times a day. Daily use is what beats a free built-in tool **[I]**.
- **Strongest evidence.** Engineers already voice-prompt: one “rarely” returns to the keyboard **[V]**<sup>12</sup>. Makers and developers dominate Wispr's Product Hunt reviewers **[V]**<sup>5</sup>.
- **Sharpest gap against free tools.** OS dictation can't build a structured prompt with `@file` tags or spell `kubectl` **[I]**.
- **Cheapest reach.** One demo on X or Hacker News reaches thousands of the exact ICP **[I]**.
- **Engineers create the founder's buying moment.** A shared repo dictionary is what makes the founder pay for Team. The reverse is weaker **[I]**.

> **Main risk:** Claude Code, Cursor and Codex each shipped a voice mode **[V]**<sup>11</sup>. If engineers use only one AI tool, that may be “good enough”. Our defence is one voice and one dictionary across all of them. Test 1 in Section 7 checks this.

---

## 2. Who are our ICPs? (segments)

> **Answer:** Seven segments scored. We target three: engineers (S1) as Primary, then founders and operators (S2) and second-language professionals (S3) as Secondary, all inside the same 10–200 person tech companies.

| Segment | Who | Pain | Evidence | Score | Tier |
|---|---|---|---|---|---|
| **S1 Agent Driver** | IC to staff engineers and indie builders; live in Cursor, Claude Code, Codex, Slack | Very high | High | **4.60** | Primary |
| **S2 Async Operator** | Founders, PMs, eng managers, ops leads; output is words to other people | High | Med | **4.20** | Secondary |
| **S3 Second-Language Pro** | Engineers and client-facing staff in Bangladesh, India, LatAm and similar, writing English to global clients; often Windows | High | Med–Low | **3.65** | Secondary |
| **S4 Neurodivergent worker** | Knowledge workers with ADHD or dyslexia; same tools as S1 and S2 | High | Low–Med | **3.60** | Later |
| **S5 Hands-limited user** | People whose hands hurt or don't work reliably; need the whole computer by voice | Very high | Med | **3.55** | Later |
| **S6 Pipeline Owner** | AEs, SDRs, AMs, CSMs living in Salesforce or HubSpot | High | Med | **3.30** | Later |
| **S7 Dragon Refugee** | Lawyers and legal staff with a long dictation habit | Medium | Med | **3.10** | Later |

### Weighted ICP scores

**Engineers lead clearly. S3 to S5 are within 0.10 of each other, so the Secondary cut-off is a judgement call, not a gap in the data.**

```
S1 Agent Driver            █████████████████████████████████████    4.60  Primary
S2 Async Operator          ██████████████████████████████████       4.20  Secondary
S3 Second-Language Pro     █████████████████████████████            3.65  Secondary
S4 Neurodivergent worker   █████████████████████████████            3.60  Later
S5 Hands-limited user      ████████████████████████████             3.55  Later
S6 Pipeline Owner          ██████████████████████████               3.30  Later
S7 Dragon Refugee          █████████████████████████                3.10  Later
```

| Criterion | Pain | Willingness to pay | Reach | Retention | Fit for a 5-person team |
|---|---|---|---|---|---|
| Weight | 25% | 20% | 20% | 20% | 15% |

Scores are 1–5 (5 = best for WhisperFlow now) and are my judgement **[I]**. Weighted = sum of score × weight.

| Segment | Pain | Willingness to pay | Reach | Retention | Fit for a 5-person team | Weighted |
|---|---|---|---|---|---|---|
| **S1 Agent Driver** | 5 | 4 | 5 | 4 | 5 | **4.60** |
| **S2 Async Operator** | 4 | 5 | 4 | 4 | 4 | **4.20** |
| **S3 Second-Language Pro** | 4 | 3 | 4 | 4 | 3 | **3.65** |
| **S4 Neurodivergent worker** | 4 | 3 | 3 | 4 | 4 | **3.60** |
| **S5 Hands-limited user** | 5 | 3 | 2 | 5 | 2 | **3.55** |
| **S6 Pipeline Owner** | 4 | 4 | 3 | 3 | 2 | **3.30** |
| **S7 Dragon Refugee** | 3 | 5 | 2 | 4 | 1 | **3.10** |

> **S3 re-scored conservatively (CEO call **[I]**):** retention 5 → 4 and fit 4 → 3, so S3 drops from 4.00 to **3.65**. **The order does not change**: S3 is still 3rd, but only 0.05 above S4, which is a tie in practice. **Why S3 still stays Secondary:** it is often the remote half of the same S2 accounts, it is our home market (cheap reach), and it builds on features we ship anyway. Why it was cut: there is no direct evidence yet for “speak native, write English” **[I]**, and many S3 users are on Windows, which arrives only with the Windows helper around month 6.

**Sensitivity check:** with willingness to pay weighted 35% (other weights scaled down), S1 4.49 and S2 4.35 still lead and S3 stays 3rd (3.53). Legal (S7) climbs from 7th to 5th (3.46). The wedge choice holds.

---

## 3. What jobs do they need done? (jobs-to-be-done)

> **Answer:** Every targeted segment has the same core job: **turn what I mean into the right words, in the app I'm already in, without checking it twice.**

| Segment | Functional job | Emotional job | Trigger moment |
|---|---|---|---|
| S1 Engineers | Give AI agents complete, well-structured context at the speed of thought, with code terms spelled right | Stay in flow; typing no longer limits thinking; relief for sore wrists | Moving from autocomplete to agentic coding, where prompts grow from 1 line to 10+; a peer's voice-coding demo; an RSI flare-up |
| S2 Founders, operators | Reply, delegate and write specs at talking speed; turn a decision into a ticket | Get out of “inbox debt”; never be the bottleneck | A hiring spurt or new remote team; the average worker gets 117 emails and 153 Teams messages a day **[V]**<sup>15</sup> |
| S3 Second-language pros | Think in Bangla, Hindi or a mix, send correct professional English | End the worry “does my English sound unprofessional?” | A new foreign client or manager; a promotion into a client-facing role |
| S4 Neurodivergent | Get from scattered thoughts to structured writing without the blank page | Less shame and procrastination around writing | A diagnosis; a role with heavier writing |
| S5 Hands-limited | Dictate, correct and navigate without hands | Keep their career and livelihood | An injury or diagnosis; over 200K UK upper-limb cases a year **[V]**<sup>19</sup> |
| S6 Sales and CS | Log CRM notes and draft the follow-up in one breath | Less admin dread | CRM-hygiene push; sellers spend only 40% of time selling **[V]**<sup>16</sup> |
| S7 Legal | Dictate memos with exact legal terms and full confidentiality | Not lose a decades-old workflow | Dragon's retreat: mobile sales ended 1 Jul 2026 **[V]**<sup>18</sup>; desktop end-of-sale reported for 31 Dec 2026 **[W]**<sup>18</sup> |

Where no source number is shown, the job comes from segment analysis and is my judgement **[I]**: confirm it in interviews.

---

## 4. Why would they pay?

> **Answer:** They pay for time saved on high-value writing and for trust, not for transcription. Individuals start on Pro; the real revenue is the **Team plan** a founder buys once engineers adopt.

> **All plans, prices and willingness-to-pay levels below are hypotheses to validate** **[I]**. Anchor: AI dictation has converged at about $12/month annual **[V]**<sup>1,13</sup>. Proposed plans: Free 2,000 words/week with a live meter · 14-day Pro trial, no card · Pro $15/month ($12 annual) · Team $18/seat/month annual, from v1 · Regional Pro about $6/month · Business later.

| Segment | What they pay for | Plan and price | Willingness to pay |
|---|---|---|---|
| S1 Engineers | Prompts sent and minutes saved per week; correct code vocabulary | Pro, then pulled into Team by S2 | High (hypothesis). Already pay for AI tools **[I]**; Superwhisper offers a $249.99 lifetime licence **[V]**<sup>14</sup>, a price signal, not proof they buy |
| S2 Founders, operators | Threads cleared; for the team, seats with shared vocabulary | Pro now, then Team for 5–30 people | Highest per account (hypothesis) **[I]**. Their time is the most expensive in the company |
| S3 Second-language pros | English client messages sent without edits | Regional Pro (~$6) or employer-paid Team seats | Medium individually, High via employer (hypothesis) **[I]**. About 60% of Wispr dictations are non-English **[V]**<sup>1</sup>, but **no evidence yet that they pay for this job** |
| S4 Neurodivergent | Documents started and finished | Pro | Medium; sometimes accommodation-funded (hypothesis) **[I]** |
| S5 Hands-limited | It is a necessity | Pro | Medium–High; often employer- or grant-funded (hypothesis) **[I]** |
| S6 Sales and CS | CRM updates per rep | Team, but needs CRM integrations | Medium–High from team budget (hypothesis) **[I]** |
| S7 Legal | Billable time recovered | Business (not in the MVP) | High: used to $699.99 Dragon licences **[V]**<sup>18</sup> |

---

## 5. Why would they churn?

> **Answer:** The biggest churn risk is **broken trust**: one changed meaning, one lost dictation or one privacy scare. The second is a **free built-in tool that is “good enough”**.

| Segment | Top 3 churn reasons | How we reduce it |
|---|---|---|
| **S1 Engineers** | 1. Claude Code, Cursor and Codex ship their own voice modes **[V]**<sup>11</sup><br>2. Misheard identifiers; one bad paste into a terminal **[I]**<br>3. Awkward speaking in an open office **[V]**<sup>12</sup> | Be the same voice in every AI tool (Prompt Mode); project dictionary that learns repo terms; show minutes saved each week |
| **S2 Founders, operators** | 1. A meaning flip in a message to an investor or customer **[W]**<sup>7</sup><br>2. Confidential content in a cloud that trains by default (Wispr's default) **[V]**<sup>1</sup><br>3. Habit lapses in busy weeks **[I]** | Faithful Mode: negation and number guards plus a “what AI changed” diff; private by default with a data receipt; Command Mode on a selection |
| **S3 Second-language pros** | 1. Translation errors in client messages **[I]**<br>2. Gboard Rambler code-switches for free on Android **[V]**<sup>9</sup><br>3. USD price vs local salaries; no Windows helper until about month 6 **[I]** | Show the original next to the English and track edit rate; target only after the Windows helper ships (around month 6); Regional Pro |
| **S4 Neurodivergent** | 1. Over-aggressive rewriting loses their meaning **[I]**<br>2. Novelty fades **[I]**<br>3. ChatGPT voice plus copy-paste **[I]** | Faithful Mode; serve with existing structuring features, no extra build |
| **S5 Hands-limited** | 1. Fidelity failures: 12 fixes on one tweet **[W]**<sup>7</sup><br>2. Need hands-free select and correct, not in the MVP **[I]**<br>3. Apple Voice Control, Windows Voice Access **[V]**<sup>10</sup> and Talon are free | Faithful Mode now; full voice control is a separate product, so Later |
| **S6 Sales and CS** | 1. Call-capture tools log calls with no dictation **[I]**<br>2. RevOps buyer wants CRM-native tools **[I]**<br>3. Value needs CRM integrations we don't have **[I]** | Enter later through existing Team accounts |
| **S7 Legal** | 1. Privilege needs zero-retention or local processing **[I]**<br>2. Firm IT procurement **[I]**<br>3. Needs legal vocabulary and document-system links **[I]** | Revisit after SOC 2 and a local mode ship |

**Evidence gap:** churn reasons come from reviews of Wispr Flow and the segment research, not from our own users. Reddit was under-sampled because my search tool could not query it directly. Test 2 in Section 7 checks whether fidelity is really a top-3 churn reason.

---

## 6. Who are we NOT targeting, and why?

> **Answer:** We are not targeting groups that free OS tools already serve, that buy through someone else, or that need compliance a 5-person team can't build yet. **We also decline the meeting-notes job.**

| Group | Reason | Evidence |
|---|---|---|
| **Students** | Lowest willingness to pay; seasonal use; free OS dictation covers the job. Wispr already gives 50% off to win them. | **[V]**<sup>1,8,9</sup> |
| **Customer support agents** | The buyer isn't the user. Help desks already have AI drafts and macros (Zendesk Copilot). Noisy shared floors. | **[I]** Low; Zendesk point from research, re-check |
| **Healthcare clinicians** | Health systems buy EHR-integrated ambient scribes, which still show modest time savings. Needs a BAA, EHR integration and long enterprise sales. | **[V]**<sup>22</sup> |
| **Professional writers and authors** | They reject AI rewriting their voice. Long-form is where dictation helps least. | **[W]**<sup>23</sup> |
| **Meeting-notes buyers** | A job we decline. Otter, Granola and Wispr Notetaker are spending heavily. We capture what you say to your computer, not what others say in meetings. | **[V]**<sup>20</sup>**[W]**<sup>21</sup> |
| **Mobile-only Android consumers** | Gboard Rambler gives them free AI dictation with code-switching. Mobile is a companion, not a market. | **[V]**<sup>9</sup> |
| **Enterprises over 1,000 staff** | SSO, SCIM, DPAs and security reviews would take the whole team. Sell to their teams bottom-up; enterprise after SOC 2. | **[I]** CEO call |

---

## 7. Final ranking

> **Answer:** **1. Engineers (S1) → 2. Founders and operators (S2) → 3. Second-language professionals (S3)**, all in the same accounts. Everyone else waits.

| Tier | Segment | Score | Reasoning |
|---|---|---|---|
| **Primary** | S1 Engineers prompting AI agents | 4.60 | Highest score and strongest evidence, cheapest reach, and the sharpest gap against free tools. Every MVP feature must work for them on a Mac. |
| **Secondary** | S2 Founders, PMs, eng leads | 4.20 | Pulled in by their engineers; buys the Team plan that turns usage into revenue. |
| **Secondary** | S3 Second-language pros | 3.65 | CEO call **[I]**: only 0.05 above S4, kept Secondary because they are the remote half of S2's accounts and our home market. Targeted from Stage 3, once Windows ships. |
| **Later** | S4 Neurodivergent | 3.60 | Gets our structuring features at no extra cost, but we don't market to them yet. |
| **Later** | S5 Hands-limited | 3.55 | Needs hands-free control we won't have; a fidelity failure costs them most. |
| **Later** | S6 Sales and CS | 3.30 | Needs CRM integrations and meets well-funded call-capture tools. |
| **Later** | S7 Legal | 3.10 | Real WTP, but needs SOC 2 and a local or zero-retention mode first. |
| **Not targeting** | Students, support agents, healthcare, pro writers, meeting-notes buyers, mobile-only Android, 1,000+ staff enterprises | – | See Section 6. |

### What would change my ranking

- **Swap S2 to #1** if more than half of 15 engineers interviewed say their AI tool's own voice mode is “good enough”, or fewer than 20% of design-partner teams buy Team within 30 days.
- **Promote S3 above S2** if the Bangladesh and India fake-door pricing page converts at least 2× the S1 landing page, and fewer than 20% of mixed-language → English outputs need edits.
- **Pull S5 or S7 forward** only after SOC 2 and a local or zero-retention mode ship. Their need is real, but we can't serve them safely before then.

### Where the evidence is weak, and what to validate

**The ranking rests on judgement where evidence is thin. Five cheap tests confirm or change it before we commit the roadmap.**

| # | Assumption | Cheap test | Keep if |
|---|---|---|---|
| 1 | Engineers want one voice tool across AI tools, not each tool's own | 15 interviews with Cursor and Claude Code users + a “Prompt Mode for every AI tool” landing page | ≥60% use 2+ AI tools daily; ≥8% join the waitlist |
| 2 | Meaning flips are a top-3 churn reason, and a diff fixes it | Tag 300 public reviews + prototype test with 10 users, with and without the diff | Top-3 reason, and trust +1 point on a 5-point scale |
| 3 | Engineer adoption converts to a founder's Team purchase | 10 design-partner startups; offer Team at day 21 | ≥3 of 10 buy 3+ seats in 30 days |
| 4 | S3 pays for “speak native, write English” | Fake-door pricing page at $5 vs $8 in BD/IN dev communities + 10 agency interviews | ≥5% click-to-checkout; 3+ agencies ask for a pilot |
| 5 | “Private by default” lifts sign-ups | A/B landing headline: speed vs “Never trains on your words” (~2,000 visits) | ≥20% relative lift |

---

## Sources

Numbers match the small source numbers after each evidence tag. All URLs are https.

1. Wispr Flow: pricing, features, security FAQ, Command Mode docs, What's new: https://wisprflow.ai/pricing · https://wisprflow.ai/features · https://docs.wisprflow.ai · https://wisprflow.ai/whats-new (accessed 9–10 Dec 2026)
2. PricingSaaS: Wispr drops numeric free-plan limits: https://pricingsaas.com/news/article/wispr-flow-drops-numeric-free-plan-limits-makes-pro-meetings-unlimited (1 Nov 2026)
3. TechCrunch: Wispr raises $280M at $2B: https://techcrunch.com/2026/08/17/wispr-raises-280m-at-2b-valuation-as-it-looks-beyond-dictation (17 Aug 2026)
4. G2: Wispr Flow reviews (4.6/5, 213 reviews): https://g2.com/products/wispr-flow/reviews_and_filters (accessed 10 Dec 2026)
5. Product Hunt: Wispr Flow reviews (4.8/5, 85 reviews): https://producthunt.com/products/wisprflow/reviews (accessed 9 Dec 2026)
6. Digital Trends: Wispr asked 700+ critics what was wrong: https://digitaltrends.com/computing/wispr-flow-asked-its-haters-what-was-wrong-and-more-than-700-people-answered (2026)
7. Digg / X: Wispr dropping “not” and “never” [W]: https://digg.com/ai/ve5pkh0s (~Sep 2026)
8. TechCrunch: Apple introduces system-wide dictation (iOS 27): https://techcrunch.com/2026/06/08/apple-introduces-systemwide-dictation (8 Jun 2026)
9. TechCrunch: Google adds Gemini dictation to Gboard (Rambler): https://techcrunch.com/2026/05/12/google-adds-gemini-powered-dictation-to-gboard-which-could-be-bad-news-for-dictation-startups (12 May 2026)
10. Microsoft Support: Windows fluid dictation (Voice Access): https://support.microsoft.com/en-US/accessibility/windows/voice-access/fluid-dictation (accessed 10 Dec 2026)
11. TechCrunch: Claude Code rolls out voice mode: https://techcrunch.com/2026/03/03/claude-code-rolls-out-a-voice-mode-capability (3 Mar 2026)
12. LeadDev: Engineers are coding out loud: https://leaddev.com/technical-direction/engineers-are-coding-out-loud (26 Oct 2026)
13. TechCrunch: The best AI-powered dictation apps: https://techcrunch.com/2026/05/02/the-best-ai-powered-dictation-apps-of-2025 (2 May 2026)
14. Superwhisper: plans and billing: https://superwhisper.com/docs/billing/plans.md (accessed 10 Dec 2026)
15. Microsoft Work Trend Index: the infinite workday: https://microsoft.com/en-us/worklab/work-trend-index/breaking-down-infinite-workday (17 Jun 2025)
16. Salesforce: State of Sales: https://salesforce.com/news/stories/state-of-sales-report-announcement-2026 (3 Feb 2026)
17. App Store: Wispr Flow reviews (4.8/5, ~21K ratings): https://apps.apple.com/app/id6497229487 (accessed 8 Dec 2026)
18. Voibe: Dragon Anywhere discontinued [W–V: store text quoted; desktop date is a reseller claim]: https://getvoibe.com/resources/dragon-anywhere-discontinued (accessed 10 Dec 2026)
19. AbilityNet: RSI in the workplace: https://abilitynet.org.uk/factsheets/rsi-in-the-workplace (Jan 2025)
20. TechCrunch: Granola raises $125M at $1.5B: https://techcrunch.com/2026/03/25/granola-raises-125m-hits-1-5b-valuation-as-it-expands-from-meeting-notetaker-to-enterprise-ai-app (25 Mar 2026)
21. Sacra: Otter at $100M ARR [W: estimate]: https://sacra.com/research/otter-at-100m-arr (5 May 2025)
22. STAT: AI ambient scribes show modest time savings: https://statnews.com/2026-04-01/ai-ambient-scribes-modest-time-savings-clinical-documentation (1 Apr 2026)
23. Blog: “If you're a professional writer, you'll hate it” [W]: https://mikeoller82.github.io/blog/2026-04-12-1025-wispr-flows.html (12 Apr 2026)

**Known gaps.** Reddit was not searched directly (under-sampled). Competitor traction figures are mostly unaudited. The Zendesk Copilot point and the Wispr trust incidents came from secondary summaries and need a primary source before external use. No analyst figure exists for “AI dictation for knowledge workers”, so this document uses no market-size number.
