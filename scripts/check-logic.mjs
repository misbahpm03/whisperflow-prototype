// Runnable check for the dictation logic (meaning guard, silence filter, word diff) against the canned clips.
// Run: npm run check:logic   (Node 22.18+ runs the TypeScript modules directly)
import assert from "node:assert/strict";
import { CLIPS, FILE_CLIP } from "../src/lib/mock/clips.ts";
import { processClip } from "../src/lib/dictation.ts";
import { findGuarded, minimalClean } from "../src/lib/guard.ts";
import { isSilent } from "../src/lib/silence.ts";
import { diffWords } from "../src/lib/diff.ts";
import { filterHistory, groupByDay, highlight } from "../src/lib/history-search.ts";
import { seedHistory } from "../src/lib/mock/history.ts";
import { PROMPT_CLIPS } from "../src/lib/mock/clips.ts";
import { WORKSPACE_FILES, OPEN_FILE, SELECTION, KNOWN_IDENTIFIERS } from "../src/lib/mock/workspace.ts";
import { tagFiles, fileWords } from "../src/lib/file-match.ts";
import { codeTerms } from "../src/lib/code-terms.ts";
import { buildPrompt } from "../src/lib/prompt.ts";
import * as bill from "../src/lib/billing.ts";
import { luhn, validateCard, outcomeFor, TEST_CARDS } from "../src/lib/card.ts";
import { applyDictionary } from "../src/lib/dictionary.ts";
import { SEED_TERMS } from "../src/lib/mock/settings.ts";
import { FREE_LIMIT, addWords, dueWarnings, historyWords, nextReset, resetIn, seedUsage, thisWeek, weekStart, weeklyWords } from "../src/lib/usage.ts";
import { accept, invite, ownerCount, parseInvites, roleChangeProblem, setRole } from "../src/lib/team.ts";
import { seedTeam } from "../src/lib/mock/team.ts";
import { applySnippets } from "../src/lib/snippets.ts";
import { audioKept, goalOnlyPrompt } from "../src/lib/rerun.ts";
import { SEED_SNIPPETS } from "../src/lib/mock/settings.ts";
import { effectiveRule, ruleLine } from "../src/lib/rules.ts";
import { addTeamBilling, invoices, newTeamSub, nextTeamInvoice, prorate, seatAdded, seatRemoved, taxIdProblem, teamStatus } from "../src/lib/billing.ts";
import { leaveProblem, removeProblem, seats as seatCount, teamExtras } from "../src/lib/team.ts";
import { toCsv, toMarkdown, exportName } from "../src/lib/export.ts";
import { applyFormatting } from "../src/lib/formatting.ts";
import { applyCorrections } from "../src/lib/corrections.ts";
import { nextTicketId, parseCommand, ticketFromText } from "../src/lib/integrations.ts";
import { COMMAND_CLIPS } from "../src/lib/mock/clips.ts";
import { pairKey, parseTermList, replacedPhrase } from "../src/lib/learn.ts";
import { shortDate, toUK } from "../src/lib/spelling.ts";
import { crossGuard, detectLanguage } from "../src/lib/language.ts";
import { priceFor } from "../src/lib/mock/regional.ts";
import { effectiveSettings, withinRetention } from "../src/lib/policy.ts";
import { applyScratch, voiceStop } from "../src/lib/voice-commands.ts";
import { buildBundle, leaks, sanitize, reference } from "../src/lib/diagnostics.ts";
import { dueEmails, planSig, summaryNumbers } from "../src/lib/emails.ts";
import { comboFromEvent, hotkeyProblem, matchesHotkey } from "../src/lib/hotkeys.ts";

const clip = (id) => CLIPS.find((c) => c.id === id);

// the guard clip: Standard drops the "not", the guard puts the sentence back
const g = processClip(clip("guard"), "standard");
assert.equal(g.silent, false);
assert.equal(g.guard.kept.length, 1, "the guard keeps exactly one sentence");
assert.deepEqual(g.guard.kept[0].lost.map((x) => x.text), ["can't"]);
assert.match(g.final, /^So, we can't ship on Friday\. The fix needs two more days and about \$400\.$/);
// Light kept the "not": nothing to restore
assert.equal(processClip(clip("guard"), "light").guard.kept.length, 0);

// no other clip trips the guard at any level
for (const c of [...CLIPS.filter((c) => c.id !== "guard" && c.id !== "silent"), FILE_CLIP])
  for (const level of ["off", "light", "standard"]) {
    const r = processClip(c, level);
    assert.equal(r.silent, false, `${c.id} ${level} is not silent`);
    assert.equal(r.guard.kept.length, 0, `${c.id} ${level}: false guard trip ${JSON.stringify(r.guard.kept)}`);
  }

// the silent clip inserts nothing at any level
for (const level of ["off", "light", "standard"]) assert.equal(processClip(clip("silent"), level).silent, true);
assert.equal(isSilent("hello there", "Thanks for watching!"), true);
assert.equal(isSilent("thanks for watching the demo", "Thanks for watching the demo."), false);

// guarded words of the numbers clip
assert.deepEqual(
  findGuarded(clip("numbers").raw).map((x) => `${x.kind}:${x.text}`),
  ["money:$1,250", "number:14th", "number:3:30", "date:Tuesday"]
);
assert.equal(minimalClean("So, um, we can't ship on Friday."), "So, we can't ship on Friday.");

// the diff: fillers removed, a capital counts as a change
const d = diffWords("So, um, we can't ship", "We can't ship");
assert.deepEqual(d.raw.map((w) => w.status), ["removed", "removed", "changed", "same", "same"]);
assert.equal(d.removed, 2);
assert.equal(d.changed, 1);

// History search and grouping on the seed (HIS-01, HIS-02)
const now = new Date("2026-12-12T12:00:00");
const seed = seedHistory(now);
const all = { query: "", app: "all", range: "all", notInApp: false };
assert.equal(seed.length, 26, "25 entries plus the cube cuttle one for HIS-04");
assert.ok(seed.every((h, i) => i === 0 || seed[i - 1].at >= h.at), "seed is newest first");
assert.equal(filterHistory(seed, { ...all, query: "invoice" }, now).length, 2, "two invoice entries");
assert.equal(filterHistory(seed, { ...all, query: "INVOICE november" }, now).length, 1, "every word must match, any case");
assert.equal(filterHistory(seed, { ...all, notInApp: true }, now).length, 2, "one needs retry and one not inserted");
assert.equal(filterHistory(seed, { ...all, range: "today" }, now).length, 2);
assert.ok(filterHistory(seed, { ...all, range: "7d" }, now).length < seed.length);
assert.ok(filterHistory(seed, { ...all, app: "email" }, now).every((h) => h.app === "email"));
const groups = groupByDay(seed, now);
assert.deepEqual(groups.slice(0, 2).map((g) => g.label), ["Today", "Yesterday"]);
assert.deepEqual(highlight("The invoice for November", "invoice").map((p) => p.hit), [false, true, false]);

// file tagging (CMD-03)
assert.deepEqual(fileWords("src/legacy/auth-service.ts"), ["auth", "service"]);
assert.deepEqual(fileWords("src/x/authService.ts"), ["auth", "service"]);
let ft = tagFiles("look in the auth service file", WORKSPACE_FILES, OPEN_FILE);
assert.equal(ft.text, "look in @auth.service.ts");
assert.equal(ft.tags[0].candidates.length, 2, "auth.service.ts and auth-service.ts both match");
assert.equal(ft.tags[0].pickedOpen, true);
ft = tagFiles("look in the auth service file", WORKSPACE_FILES, OPEN_FILE, { "the auth service file": "src/legacy/auth-service.ts" });
assert.equal(ft.text, "look in @auth-service.ts", "a picked file wins over the open one");
assert.equal(tagFiles("fix user service dot ts", WORKSPACE_FILES, OPEN_FILE).text, "fix @user.service.ts");
assert.equal(tagFiles("check the auth service test", WORKSPACE_FILES, OPEN_FILE).text, "check @auth.service.test.ts", "longest match wins");
assert.equal(tagFiles("the payments module", WORKSPACE_FILES, OPEN_FILE).text, "the payments module", "no match keeps the words");

// code terms (OUT-07)
assert.equal(codeTerms("rename camel case get user to camel case fetch user").text, "rename `getUser` to `fetchUser`");
assert.equal(codeTerms("keep the snake case user id field").text, "keep the `user_id` field");
assert.equal(codeTerms("see billing dot ts").text, "see `billing.ts`");
assert.equal(codeTerms("Don't change the session table.", KNOWN_IDENTIFIERS).text, "Don't change the `session` table.");
assert.equal(codeTerms("Fix it in @auth.service.ts.").text, "Fix it in @auth.service.ts.", "an @tag is not wrapped");
assert.equal(codeTerms("Check why @auth-service.ts returns it.").text, "Check why @auth-service.ts returns it.", "a dashed @tag is not wrapped");

// prompt builder (CMD-01, CMD-02): only what was said, plus context when allowed
const ctx = { file: SELECTION.file, startLine: 40, endLine: 44, nearby: SELECTION.nearby };
const opts = { files: WORKSPACE_FILES, openFile: OPEN_FILE, known: KNOWN_IDENTIFIERS };
const p1 = buildPrompt(PROMPT_CLIPS[0], { ...opts, context: ctx });
assert.equal(
  p1.text,
  "Goal: Fix the token refresh that logs people out after five minutes.\nContext: @auth.service.ts, lines 40 to 44 selected\nConstraints: Don't change the `session` table.\nSteps:\n1. Fix the token refresh in @auth.service.ts.\n2. Add a test for it."
);
assert.match(buildPrompt(PROMPT_CLIPS[0], { ...opts, context: null }).text, /Context: @auth\.service\.ts\n/, "without consent: the spoken file only");
const p2 = buildPrompt(PROMPT_CLIPS[1], { ...opts, context: null });
assert.equal(p2.tags[0].pickedOpen, true);
assert.match(p2.text, /`user_id` field/);
const p2b = buildPrompt(PROMPT_CLIPS[1], { ...opts, context: null, choices: { "the auth service": "src/legacy/auth-service.ts" } });
assert.match(p2b.text, /^Goal: Find out why @auth-service\.ts returns a stale token\.$/m, "the other file, tagged cleanly");
const p3 = buildPrompt(PROMPT_CLIPS[2], { ...opts, context: null });
assert.equal(p3.text, "Goal: Rename `getUser` to `fetchUser` in @user.service.ts.", "the short ask stays one line");

// billing state machine (BIL-02, BIL-03, BIL-05, BIL-06, BIL-08)
const t0 = new Date("2026-12-12T12:00:00Z");
const day = (n) => new Date(t0.getTime() + n * 864e5);
let b = bill.startTrial(bill.FREE, t0);
assert.equal(b.status, "trialing");
assert.equal(bill.daysLeft(b.trialEnd, day(2)), 12, "12 days left on day 2");
assert.equal(bill.startTrial(bill.dropToFree(b, "trial"), day(1)).status, "free", "one trial per account");
assert.equal(bill.trialExpired(b, day(13)), false);
assert.equal(bill.trialExpired(b, day(14)), true, "day 14 ends the trial");
assert.equal(bill.hasPro(b, day(14)), false);
b = bill.checkout(b, "pro_monthly", 1500, "Pro, monthly", 1, day(14));
assert.equal(b.status, "active");
assert.equal(b.payments.length, 1);
assert.equal(bill.refundCheck(b, day(20)).ok, true, "6 days after the first payment");
assert.equal(bill.refundCheck(b, day(29)).ok, false, "15 days after: outside the window");
const refunded = bill.refund(b, day(20));
assert.equal(refunded.status, "free");
assert.equal(refunded.payments[0].kind, "refund");
assert.equal(refunded.payments[0].cents, -1500);
assert.equal(bill.refundCheck(bill.checkout(refunded, "pro_monthly", 1500, "Pro, monthly", 1, day(21)), day(22)).ok, false, "only one refund");
const canceling = bill.cancel(b, "too expensive", "");
assert.equal(canceling.status, "canceling");
assert.equal(bill.reactivate(canceling).status, "active");
assert.equal(bill.resolve(canceling, day(14 + 32)).status, "free", "cancel takes effect at period end");
const due = bill.failNextRenewal(b, day(15));
assert.equal(due.status, "past_due");
assert.equal(bill.hasPro(due, day(16)), true, "Pro is kept during grace");
assert.equal(bill.resolve(due, day(21)).status, "past_due");
assert.equal(bill.resolve(due, day(22)).status, "free", "grace ends after 7 days");
assert.equal(bill.resolve(due, day(22)).droppedBecause, "payment");
assert.equal(bill.checkout(due, "pro_monthly", 1500, "Pro, monthly", 1, day(16)).status, "active", "a new card clears it");
const pro = bill.seedPro(t0);
assert.equal(bill.refundCheck(pro, t0).ok, false, "the Pro seed paid 20 days ago");

// test cards (BIL-02)
for (const c of TEST_CARDS) assert.ok(luhn(c.number), c.number);
assert.equal(luhn("4242 4242 4242 4241"), false);
assert.deepEqual(Object.keys(validateCard({ number: "4242424242424242", expiry: "12/30", cvc: "123", name: "Sam" }, t0)), []);
assert.ok(validateCard({ number: "4242424242424242", expiry: "11/26", cvc: "123", name: "Sam" }, t0).expiry, "expired last month");
assert.equal(validateCard({ number: "4242424242424242", expiry: "12/26", cvc: "123", name: "Sam" }, t0).expiry, undefined, "valid until the end of this month");
assert.equal(outcomeFor("4000 0000 0000 0002"), "declined");
assert.equal(outcomeFor("4000002760003184"), "3ds");

// dictionary (DIC-01)
const terms = [...SEED_TERMS, { term: "kubectl", soundsLike: "cube cuttle" }];
const k = applyDictionary("Run cube cuttle get pods on staging.", terms);
assert.equal(k.text, "Run kubectl get pods on staging.");
assert.deepEqual(k.replaced, [{ from: "cube cuttle", to: "kubectl" }]);
assert.equal(applyDictionary("ship the ios app with next js and postgres", terms).text, "ship the iOS app with Next.js and Postgres");
assert.equal(applyDictionary("Run cube cuttle get pods.", SEED_TERMS).text, "Run cube cuttle get pods.", "no kubectl in the seed");
assert.equal(applyDictionary("the iOSification of graphs", terms).text, "the iOSification of graphs", "no match inside a longer word");
for (const c of CLIPS) assert.equal(applyDictionary(c.standard, SEED_TERMS).replaced.length, 0, `the seed dictionary leaves clip ${c.id} alone`);

// hotkeys (SET-01)
assert.equal(comboFromEvent({ key: "d", code: "KeyD", altKey: false, shiftKey: true, ctrlKey: true, metaKey: false }), "Ctrl+Shift+D");
assert.equal(comboFromEvent({ key: "Shift", code: "ShiftLeft", altKey: false, shiftKey: true, ctrlKey: false, metaKey: false }), null);
const others = { "Prompt Mode": "Alt+P", "paste-last": "Alt+Shift+V" };
assert.match(hotkeyProblem("Ctrl+C", others), /common system or browser shortcut/);
assert.match(hotkeyProblem("Alt+P", others), /already your Prompt Mode hotkey/);
assert.match(hotkeyProblem("D", others), /Add Alt, Ctrl or Cmd/);
assert.equal(hotkeyProblem("Ctrl+Shift+D", others), null);
assert.equal(matchesHotkey({ code: "KeyD", altKey: false, shiftKey: true, ctrlKey: true, metaKey: false }, "Ctrl+Shift+D"), true);

// weekly words (LIM-01 to LIM-04)
{
  const wed = new Date(2026, 11, 9, 15, 0); // a Wednesday
  assert.equal(weekStart(wed).getDay(), 1, "the week starts on Monday");
  assert.equal(weekStart(wed).getHours(), 0);
  assert.equal(weekStart(new Date(2026, 11, 13, 23, 0)).getDate(), 7, "Sunday belongs to the week that began Monday");
  assert.equal(nextReset(wed).getDate(), 14);
  assert.equal(resetIn(wed), "in 5 days");
  const at = (d) => d.toISOString();
  const hist = [
    { at: at(new Date(2026, 11, 9, 10)), words: 100, status: "inserted" },
    { at: at(new Date(2026, 11, 8, 10)), words: 50, status: "not inserted" },
    { at: at(new Date(2026, 11, 9, 11)), words: 70, status: "needs retry" },
    { at: at(new Date(2026, 11, 9, 12)), words: 30, status: "offline" },
    { at: at(new Date(2026, 11, 6, 10)), words: 999, status: "inserted" }, // last week
  ];
  assert.equal(historyWords(hist, wed), 150, "only delivered text this week counts");
  let u = seedUsage(hist, wed, 1200);
  assert.equal(weeklyWords(hist, u, wed), 1200, "the seed starts at exactly 1,200");
  const counts = [];
  for (let i = 0; i < 4; i++) { u = addWords(u, 250, wed); counts.push(weeklyWords(hist, u, wed)); }
  assert.deepEqual(counts, [1450, 1700, 1950, 2200]);
  assert.deepEqual(dueWarnings(1700, { ...u, warned: [] }, wed), [0.8]);
  assert.deepEqual(dueWarnings(1950, { ...u, warned: [0.8] }, wed), [0.95]);
  assert.deepEqual(dueWarnings(2200, { ...u, warned: [0.8, 0.95] }, wed), []);
  const nextWeek = new Date(2026, 11, 15, 9);
  assert.equal(weeklyWords(hist, u, nextWeek), 0, "a new week starts at 0");
  assert.deepEqual(dueWarnings(1700, u, nextWeek), [0.8], "a new week clears the warnings");
  assert.equal(thisWeek(u, nextWeek).adjust, 0);
  assert.ok(weeklyWords(hist, u, wed) >= FREE_LIMIT);
}

// team roles and invites (TEM-01 to TEM-03)
{
  const t0 = new Date(2026, 11, 9);
  let t = seedTeam(t0);
  assert.equal(t.members.length, 6);
  assert.deepEqual(t.members.map((m) => m.role).sort(), ["admin", "member", "member", "member", "member", "owner"]);
  assert.equal(t.totals.topApps.reduce((n, a) => n + a.words, 0), t.totals.words, "top apps add up to the total");
  const p = parseInvites("new@x.io, priya@tinroof.example; nope, NEW@x.io", t);
  assert.deepEqual(p, { fresh: ["new@x.io"], already: ["priya@tinroof.example"], invalid: ["nope"] });
  t = invite(t, p.fresh, t0);
  const inv = t.members.at(-1);
  assert.equal(inv.seat, "invited");
  assert.equal(new Date(inv.expiresAt).getDate(), 23, "invites expire 14 days out");
  t = accept(t, inv.id, t0);
  assert.equal(t.members.at(-1).seat, "active");
  const priya = t.members.find((m) => m.name === "Priya Nair");
  assert.match(roleChangeProblem("member", priya, "admin"), /Only the owner and admins/);
  assert.match(roleChangeProblem("admin", priya, "owner"), /Only the owner/);
  assert.match(roleChangeProblem("admin", t.members[0], "member"), /owner stays owner/);
  assert.equal(roleChangeProblem("admin", priya, "admin"), null);
  t = setRole(t, priya.id, "owner");
  assert.equal(ownerCount(t), 1, "always exactly one owner");
  assert.equal(t.members[0].role, "admin", "the old owner becomes admin");
  assert.equal(t.members.find((m) => m.id === priya.id).role, "owner");
}

// snippets (DIC-03)
{
  const r = applySnippets("Sure, here's my calendar link.", SEED_SNIPPETS);
  assert.equal(r.text, "Sure, here's https://cal.example/sam/30min.");
  assert.deepEqual(r.used.map((u) => u.cue), ["my calendar link"]);
  assert.equal(applySnippets("Check the calendar for links.", SEED_SNIPPETS).used.length, 0, "no accidental expansion");
  assert.equal(applySnippets("Here's My Calendar Link", SEED_SNIPPETS).used.length, 1, "case-insensitive");
  const c = CLIPS.find((x) => x.id === "calendar");
  const p = processClip(c, "standard", [], SEED_SNIPPETS);
  assert.equal(p.final, "Sure, here's https://cal.example/sam/30min.");
  assert.equal(p.snippets.length, 1);
  for (const x of CLIPS) if (x.id !== "calendar") assert.equal(applySnippets(x.standard, SEED_SNIPPETS).used.length, 0, `snippets leave clip ${x.id} alone`);
}

// re-run (HIS-04)
{
  const t = new Date(2026, 11, 12, 12);
  assert.equal(audioKept(new Date(2026, 11, 6, 12).toISOString(), t), true);
  assert.equal(audioKept(new Date(2026, 11, 4, 11).toISOString(), t), false, "older than 7 days: text only");
  assert.equal(goalOnlyPrompt("Run kubectl get pods on staging."), "Goal: Run kubectl get pods on staging.");
}

// per-app rules (SET-04)
{
  const rules = { email: { mode: "dictation", level: "light", off: false }, code: { mode: "prompt", level: "default", off: false }, chat: { mode: "prompt", level: "default", off: false }, ai: { mode: "dictation", level: "default", off: true } };
  assert.equal(effectiveRule(rules, "email", "standard").level, "light");
  assert.equal(effectiveRule(rules, "page", "standard").level, "standard", "no rule: the default");
  assert.equal(effectiveRule(rules, "code", "light").prompt, true);
  assert.equal(effectiveRule(rules, "chat", "light").prompt, false, "Prompt only for Code editor, AI chat and Terminal");
  assert.equal(ruleLine(rules, "email", "Email", "standard"), "Rule for Email: Light clean-up");
  assert.equal(ruleLine(rules, "ai", "AI chat", "standard"), "Rule for AI chat: dictation off");
  assert.equal(ruleLine(rules, "page", "In this page", "standard"), null);
  assert.equal(ruleLine({ chat: { mode: "dictation", level: "default", off: false, tone: "casual" } }, "chat", "Chat", "standard"), "Rule for Chat: Casual tone");
  assert.equal(effectiveRule({}, "chat", "standard").tone, "off", "tone is off by default");
}

// billing portal (BIL-04)
{
  const t = new Date(2026, 11, 12, 12);
  const pro = bill.seedPro(t);
  const inv = invoices(pro);
  assert.equal(inv.length, 3, "three seed invoices");
  assert.equal(inv[0].number, `WF-${new Date(pro.payments[0].at).getFullYear()}-0003`, "numbered in date order, newest first");
  assert.equal(taxIdProblem("DE", "DE123456789"), null);
  assert.match(taxIdProblem("DE", "FR123456789"), /starts with DE/);
  assert.match(taxIdProblem("DE", "DE12"), /EU VAT/);
  assert.equal(taxIdProblem("EL", "EL123456789"), null, "Greece uses EL");
  assert.equal(taxIdProblem("GB", "GB 123 4567 89"), null);
  assert.equal(taxIdProblem("US", "12-3456789"), null);
  assert.equal(taxIdProblem("BD", ""), null, "optional");
}

// team seats and trial (BIL-10)
{
  assert.equal(bill.money(108000), "$1,080.00");
  assert.equal(bill.money(-9764), "-$97.64");
  const t = new Date(2026, 11, 12, 12);
  const end = new Date(t.getTime() + 165 * 864e5).toISOString();
  assert.equal(prorate(t, end), Math.round((21600 * 165) / 365), "$216 x days left / 365");
  assert.equal(prorate(t, end), 9764);
  let sub = newTeamSub(t);
  const at = (d) => new Date(t.getTime() + d * 864e5);
  assert.equal(teamStatus(sub, at(13)), "trialing");
  assert.equal(teamStatus(sub, at(14)), "grace", "3 days of grace after day 14");
  assert.equal(teamStatus(sub, at(16.9)), "grace");
  assert.equal(teamStatus(sub, at(17)), "paused");
  assert.equal(seatAdded(sub, "Ana", at(3)).lines.length, 0, "no charge during the team trial");
  sub = addTeamBilling(sub, 2, at(17));
  assert.equal(teamStatus(sub, at(17)), "active", "Add billing restores it");
  assert.equal(sub.lines[0].cents, 43200);
  const added = seatAdded(sub, "Ana", at(17 + 200));
  assert.equal(added.lines[0].cents, prorate(at(217), sub.periodEnd));
  const removed = seatRemoved(added, "Ana", at(217));
  assert.equal(removed.creditCents, prorate(at(217), sub.periodEnd), "removing a seat is a credit, not a refund");
  assert.equal(nextTeamInvoice(removed, 2), 43200 - removed.creditCents);
  const team = seedTeam(t);
  assert.equal(seatCount(team), 5, "invited seats aren't billed");
  assert.equal(team.sub.lines[0].cents, 5 * 21600);
  assert.equal(invoices(bill.FREE, team.sub.lines).length, 1);
}

// shared terms and leaving (TEM-04, TEM-05)
{
  const team = seedTeam(new Date(2026, 11, 12));
  const own = { terms: [{ term: "staging-EU", soundsLike: "" }], snippets: [{ cue: "our repo link" }] };
  const extra = teamExtras(team, own);
  assert.ok(!extra.terms.some((x) => x.term === "staging-eu"), "personal wins on a clash");
  assert.ok(!extra.snippets.some((x) => x.cue === "our repo link"));
  const clip = CLIPS.find((c) => c.id === "team-terms");
  const r = processClip(clip, "standard", SEED_TERMS, [], { terms: team.terms, snippets: team.snippets });
  assert.equal(r.final, "The useAuthToken hook fails on staging-eu again.");
  assert.ok(r.dict.every((d) => d.team), "marked from the team");
  assert.equal(processClip(clip, "standard", SEED_TERMS).final, "The use auth token hook fails on staging e u again.", "no team, no change");
  const owner = team.members.find((m) => m.role === "owner");
  const priya = team.members.find((m) => m.name === "Priya Nair");
  assert.match(leaveProblem(owner), /owner can't leave/);
  assert.equal(leaveProblem(priya), null);
  assert.match(removeProblem("member", priya), /Only the owner and admins/);
  assert.match(removeProblem("admin", owner), /owner can't be removed/);
  assert.equal(removeProblem("admin", priya), null);
}

// privacy center (CAP-06, PRV-07)
{
  const t = new Date(2026, 11, 12, 12);
  const at = (d) => new Date(t.getTime() - d * 864e5).toISOString();
  assert.equal(audioKept(at(2), t, 1), false, "1 day: a 2-day-old entry has no audio");
  assert.equal(audioKept(at(2), t, 7), true);
  assert.equal(audioKept(at(20), t, 30), true);
  assert.equal(audioKept(at(2), t, 30, at(1)), false, "deleted all audio after it was made");
  assert.equal(audioKept(at(0.5), t, 30, at(1)), true, "made after the delete: kept");
  const rows = [{ at: at(0), app: "email", mode: "dictation", words: 4, final: 'He said "hi", then\nleft' }];
  const csv = toCsv(rows, (a) => (a === "email" ? "Email" : a));
  assert.equal(csv.split("\r\n")[0], "date,app,mode,words,text");
  assert.ok(csv.includes('"He said ""hi"", then\nleft"'), "quotes doubled, line break kept inside quotes");
  assert.ok(toMarkdown(rows).startsWith("# WhisperFlow history\n\n1 entry"));
  assert.equal(exportName("csv", t), "whisperflow-history-2026-12-12.csv");
}

// spoken formatting and self-corrections (OUT-05, OUT-06), tone (OUT-08)
{
  const fmt = CLIPS.find((c) => c.id === "formatting");
  const f = processClip(fmt, "standard");
  assert.equal(f.final, "Okay, the plan for today:\n- Fix the login bug\n- Review the pricing page\n\nAnd that's it.");
  assert.deepEqual(f.commands, ["new paragraph", "new line", "bullet", "bullet"]);
  assert.equal(processClip(fmt, "off").final, fmt.raw, "Off keeps your words as heard");
  assert.equal(applyFormatting("the bullet point is wrong").text, "the bullet point is wrong", "bullet in normal speech stays");
  assert.equal(applyFormatting("check the bullet list new line thanks").text, "Check the bullet list\nThanks", "bullet not at the start of an item stays");
  assert.equal(applyFormatting("Bullet points are great").text, "Bullet points are great");
  assert.equal(applyFormatting("steps new line number one open the app number two sign in").text, "Steps\n1. Open the app\n2. Sign in");
  assert.equal(applyFormatting("our number one priority is speed").text, "our number one priority is speed");

  const cor = CLIPS.find((c) => c.id === "correction");
  const c = processClip(cor, "standard");
  assert.equal(c.final, "Let's meet Thursday at 3 pm.");
  assert.deepEqual(c.corrections, [{ from: "Tuesday", to: "Thursday" }]);
  assert.equal(c.guard.kept.length, 0, "the guard treats the corrected word as intended and doesn't restore Tuesday");
  assert.ok(!c.final.includes("Tuesday"));
  assert.equal(applyCorrections("I'm late, sorry, traffic was bad").corrections.length, 0, "sorry as an apology stays");
  assert.equal(applyCorrections("send it at 2, sorry, at 3").text, "send it at 3");
  assert.equal(applyCorrections("it costs $40, I mean, $50").text, "it costs $50");
  assert.equal(applyCorrections("Actually, it works").corrections.length, 0);

  const chat = CLIPS.find((x) => x.id === "chat");
  const email = CLIPS.find((x) => x.id === "email");
  assert.equal(processClip(chat, "standard", [], [], undefined, "casual").tone, "casual");
  assert.equal(processClip(chat, "standard", [], [], undefined, "casual").final, chat.casual);
  assert.equal(processClip(email, "standard", [], [], undefined, "polished").final, email.polished, "the guard passes the polished email");
  assert.equal(processClip(email, "standard", [], [], undefined, "casual").tone, "off", "no casual variant for email: unchanged");
  assert.equal(processClip(chat, "off", [], [], undefined, "casual").final, chat.raw, "tone needs clean-up on");

  // the earlier clips give the same results as before
  const NEW = ["formatting", "correction", "terminal", "long"];
  for (const x of CLIPS.filter((x) => !NEW.includes(x.id))) {
    for (const lv of ["light", "standard"]) {
      const text = lv === "light" ? x.light : x.standard;
      assert.equal(applyFormatting(text).commands.length, 0, `${x.id} has no formatting commands`);
      assert.equal(applyCorrections(text).corrections.length, 0, `${x.id} has no corrections`);
    }
  }
  const t = processClip(CLIPS.find((x) => x.id === "terminal"), "standard");
  assert.equal(t.final, "Run the test suite for the auth module\nAnd if anything fails, fix it, but don't touch the session table.");
}

// integrations (INT-02, INT-03)
{
  assert.deepEqual(parseCommand("post this to #eng"), { kind: "post", channel: "eng" });
  assert.deepEqual(parseCommand("Post this to the design channel."), { kind: "post", channel: "design" });
  assert.deepEqual(parseCommand("send it to hash support"), { kind: "post", channel: "support" });
  assert.deepEqual(parseCommand("post this to #random"), { kind: "post", channel: "random" });
  assert.deepEqual(parseCommand("turn this into a ticket"), { kind: "ticket" });
  assert.equal(parseCommand("the ticket price went up"), null, "a sentence about tickets isn't a command");
  for (const c of COMMAND_CLIPS) assert.ok(parseCommand(c.raw), c.id);
  const t = ticketFromText("Fix the retry delay in sync.ts. It fires too fast after a drop.");
  assert.deepEqual(t, { title: "Fix the retry delay in sync.ts", description: "It fires too fast after a drop." });
  const long = "The onboarding flow needs a progress bar so people know which step they are on and how many are left. Mehnaz has mockups.";
  const lt = ticketFromText(long);
  assert.ok(lt.title.length <= 60, "title about 60 characters");
  assert.equal(`${lt.title} ${lt.description}`.replace(/\s+/g, " "), long, "nothing added, nothing lost");
  assert.equal(ticketFromText("Just one line without a full stop").description, "");
  assert.equal(nextTicketId(["TIN-101", "TIN-104", "TIN-102"]), "TIN-105");
}

// learn from fixes, spelling, language, term lists (DIC-02, SET-05, CAP-10, CAP-11, ONB-07)
{
  assert.deepEqual(replacedPhrase("Run cube cuttle get pods on staging.", "Run kubectl get pods on staging."), { from: "cube cuttle", to: "kubectl" });
  assert.deepEqual(replacedPhrase("Ask Priya about it.", "Ask Prya about it."), { from: "Priya", to: "Prya" });
  assert.equal(replacedPhrase("Same text.", "Same text."), null);
  assert.equal(replacedPhrase("One two three four five six.", "Seven eight nine ten eleven twelve."), null, "a rewrite isn't a word fix");
  assert.equal(pairKey({ from: "Cube Cuttle", to: "kubectl" }), "cube cuttle\u2192kubectl");

  assert.equal(toUK("The color of the center is gray.").text, "The colour of the centre is grey.");
  assert.equal(toUK("Color it. We canceled the license.").text, "Colour it. We cancelled the licence.");
  assert.equal(toUK("Set `color: gray` in the file.").text, "Set `color: gray` in the file.", "code in backticks stays");
  assert.equal(toUK("Meet at Center Street.").text, "Meet at Center Street.", "names stay");
  assert.equal(toUK("Hey team, the staging build is green.").changed, 0);
  assert.equal(shortDate(new Date(2026, 11, 12), "us"), "Dec 12");
  assert.equal(shortDate(new Date(2026, 11, 12), "uk"), "12 Dec");

  const bn = CLIPS.find((c) => c.id === "bangla");
  const mx = CLIPS.find((c) => c.id === "mixed");
  assert.deepEqual(detectLanguage(bn.raw), { other: true, label: "Bangla" });
  assert.equal(detectLanguage(mx.raw).other, true, "mixed Latin-script Bangla is detected");
  for (const c of CLIPS.filter((c) => !["bangla", "mixed", "silent"].includes(c.id))) assert.equal(detectLanguage(c.raw).other, false, `${c.id} is English`);
  assert.equal(detectLanguage("the bullet point is wrong").other, false);
  const t = processClip(mx, "standard", [], [], undefined, "off", { translate: true });
  assert.equal(t.final, mx.english);
  assert.equal(t.translated, true);
  assert.deepEqual(t.crossMissing, [], "Rafi and 3 pm are kept");
  assert.deepEqual(crossGuard(bn.raw, "The review meeting is today at 4 pm."), ["Mehnaz", "Rafi", "1,200"], "missing names and numbers are found");
  assert.equal(processClip(bn, "standard", [], [], undefined, "off", { translate: true }).crossMissing.length, 0);
  const uk = processClip({ raw: "pick a color", light: "Pick a color.", standard: "Pick a color." }, "standard", [], [], undefined, "off", { uk: true });
  assert.equal(uk.final, "Pick a colour.");
  assert.equal(processClip(CLIPS[0], "standard").final, CLIPS[0].standard, "defaults unchanged");

  assert.deepEqual(parseTermList("iOS, ios\nKubectl,\n\n  Figma , Postgres", ["Postgres"]), { add: ["iOS", "Kubectl", "Figma"], skipped: 2 });
  const big = Array.from({ length: 1500 }, (_, i) => `term${i % 1200}`).join("\n");
  const t0 = performance.now();
  const r = parseTermList(big, []);
  assert.equal(r.add.length, 1200);
  assert.equal(r.skipped, 300);
  assert.ok(performance.now() - t0 < 200, "1,500 lines parse fast");
}

// plan changes, tax, regional pricing (BIL-07, BIL-11, BIL-12)
{
  const t0 = new Date(2026, 11, 12, 12);
  let b = bill.checkout(bill.FREE, "pro_monthly", 1500, "Pro, monthly", 1, t0);
  assert.equal(new Date(b.periodEnd).getDate(), 12, "a month: 12 Dec to 12 Jan");
  const t10 = new Date(t0.getTime() + 10 * 864e5);
  const p = bill.prorationPreview(b, { cents: 14400 }, t10, "", "");
  // by hand: 31-day period, 21 days left: 1500 x 21 / 31 = 1016.13, so a credit of $10.16
  assert.equal(p.daysLeft, 21);
  assert.equal(p.credit, 1016);
  assert.equal(p.subtotal, 14400 - 1016);
  assert.equal(p.total, 13384, "$133.84 due today");
  const up = bill.upgrade(b, "pro_annual", { cents: 14400, label: "Pro, billed annually", months: 12 }, p, t10);
  assert.equal(up.plan, "pro_annual");
  assert.equal(up.payments[0].cents, 13384);
  assert.equal(new Date(up.periodEnd).getFullYear(), 2027);
  assert.equal(bill.changeKind("pro_annual", "team"), "upgrade");
  assert.equal(bill.changeKind("team", "pro_annual"), "downgrade");
  // downgrade waits for the period end, then the clock applies it
  const tax = bill.taxFor(1500, "GB", "");
  assert.equal(tax.cents, 300, "UK VAT 20%");
  let d = bill.scheduleDowngrade(up, "pro_monthly", { cents: 1500, label: "Pro, monthly", months: 1 }, tax);
  assert.equal(d.scheduled.at, up.periodEnd);
  assert.equal(bill.keepCurrentPlan(d).scheduled, null, "undo");
  assert.equal(bill.resolve(d, t10).plan, "pro_annual", "not before the period end");
  const after = bill.resolve(d, new Date(up.periodEnd));
  assert.equal(after.plan, "pro_monthly");
  assert.equal(after.scheduled, null);
  assert.equal(after.payments[0].cents, 1800, "the new plan's first charge with VAT");
  // tax per country
  assert.equal(bill.taxFor(10000, "US", "").cents, 0);
  assert.equal(bill.taxFor(10000, "DE", "").cents, 1900);
  assert.equal(bill.taxFor(10000, "BD", "").cents, 1500);
  const rc = bill.taxFor(10000, "DE", "DE123456789");
  assert.equal(rc.cents, 0);
  assert.ok(rc.reverseCharge && rc.note.includes("reverse-charged"));
  assert.equal(bill.taxFor(10000, "DE", "DE12").cents, 1900, "a malformed VAT number is not reverse-charged");
  assert.equal(bill.taxFor(-500, "GB", "").cents, 0, "no tax on a credit");
  // regional
  assert.equal(priceFor("pro_monthly", "BD").cents, 600);
  assert.equal(priceFor("pro_monthly", "DE").cents, 1500);
  assert.equal(priceFor("pro_annual", "ID").regional, true);
  assert.equal(priceFor("team", "BD").cents, 21600, "regional price is for Pro");
  // checkout with tax
  const withTax = bill.checkout(bill.FREE, "pro_monthly", 1500, "Pro, monthly", 1, t0, { cents: 225, note: "VAT 15%" });
  assert.equal(withTax.payments[0].cents, 1725);
  assert.equal(withTax.priceCents, 1500);
}

// support refunds and trial extension (ADM-05)
{
  const t = new Date(2026, 11, 12, 12);
  const pro = bill.seedPro(t);
  assert.equal(bill.refund(pro, t).payments.length, pro.payments.length, "self-serve refund is outside the window");
  const sr = bill.refund(pro, t, { paymentId: "seed-pay-3", support: true });
  assert.equal(sr.payments[0].description.startsWith("Support refund"), true);
  assert.equal(sr.payments[0].cents, -14400);
  assert.equal(sr.payments.find((p) => p.id === "seed-pay-3").status, "refunded");
  assert.equal(bill.refund(sr, t, { paymentId: "seed-pay-3", support: true }), sr, "not twice");
  const trial = bill.startTrial(bill.FREE, t);
  const ext = bill.extendTrial(trial, 7);
  assert.equal(bill.daysLeft(ext.trialEnd, t), 21);
  assert.equal(bill.extendTrial(bill.FREE, 7), bill.FREE, "only a running trial");
}

// team policies (ADM-03)
{
  const settings = { training: true, neverListen: ["banking"], audioDays: 30, spelling: "us" };
  const none = effectiveSettings({ settings, team: null });
  assert.equal(none.settings.training, true, "no team: your own settings");
  assert.deepEqual(none.locks.apps, []);
  const team = { name: "Tinroof", policies: { lockTraining: true, maxRetentionDays: 7, blockedApps: ["terminal", "banking"] } };
  const e = effectiveSettings({ settings, team });
  assert.equal(e.settings.training, false, "policy wins");
  assert.deepEqual(e.settings.neverListen, ["banking", "terminal"]);
  assert.equal(e.settings.audioDays, 7, "audio can't outlive the 7-day history cap");
  assert.equal(e.settings.spelling, "us", "other settings pass through");
  assert.ok(e.locks.training && e.locks.apps.includes("terminal"));
  assert.equal(settings.training, true, "the personal setting isn't changed, so leaving the team restores it");
  const t = new Date(2026, 11, 12);
  assert.equal(withinRetention(new Date(2026, 11, 4).toISOString(), t, 7), false);
  assert.equal(withinRetention(new Date(2026, 11, 6).toISOString(), t, 7), true);
  assert.equal(withinRetention(new Date(2025, 0, 1).toISOString(), t, 0), true, "no cap");
}

// voice stop and correct (ACC-03)
{
  const sc = CLIPS.find((c) => c.id === "scratch");
  const r = processClip(sc, "standard");
  assert.equal(r.final, "Send the report to Rafi today. I'll send it tomorrow morning.");
  assert.deepEqual(r.scratched, ["Actually, it needs one more review."]);
  assert.equal(r.guard.kept.length, 0, "the guard treats a scratched sentence as intended");
  assert.equal(applyScratch("Please scratch that line from the doc.").scratched.length, 0, "scratch that inside a sentence stays");
  assert.equal(processClip(sc, "off").final, sc.raw, "Off keeps your words as heard");
  const vs = CLIPS.find((c) => c.id === "voice-stop");
  const hf = processClip(vs, "standard", [], [], undefined, "off", { handsFree: true });
  assert.equal(hf.final, "Remind the team the demo moved to Thursday.");
  assert.equal(hf.voiceStopped, true);
  assert.equal(hf.guard.kept.length, 0);
  assert.equal(processClip(vs, "standard").voiceStopped, false, "only in hands-free");
  const ds = CLIPS.find((c) => c.id === "dont-stop");
  const d = processClip(ds, "standard", [], [], undefined, "off", { handsFree: true });
  assert.equal(d.voiceStopped, false, "don't stop the build doesn't end hands-free");
  assert.equal(d.final, "Don't stop the build until the tests pass.");
  assert.equal(voiceStop("please don't stop").stopped, false);
  assert.equal(voiceStop("that's all. Stop.").stopped, true);
  for (const c of CLIPS.filter((x) => !["scratch", "voice-stop"].includes(x.id))) {
    assert.equal(applyScratch(c.standard).scratched.length, 0, `${c.id} has no scratch`);
    assert.equal(voiceStop(c.standard).stopped, false, `${c.id} has no voice stop`);
  }
}

// diagnostics (SUP-02)
{
  const hist = seedHistory(new Date(2026, 11, 12, 12));
  const input = {
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
    plan: "Free",
    settings: { cleanupLevel: "standard", hotkeys: { record: "Alt+Space" }, owner: "demo@whisperflow.app", note: "secret" },
    history: hist,
    dictionaryCount: 10,
    online: true,
    speechOutage: false,
    attach: false,
  };
  const b = buildBundle(input);
  const texts = [...hist.map((h) => h.final), ...hist.map((h) => h.raw), ...SEED_TERMS.map((t) => t.term).filter((t) => t.length > 5)];
  assert.deepEqual(leaks(b, texts), [], "no dictated text, history text or dictionary terms");
  assert.ok(!JSON.stringify(b).includes("@"), "no email address");
  assert.equal(b.events.length, 20);
  assert.equal(b.os, "macOS");
  assert.equal(b.browser, "Chrome");
  assert.equal(b.counts.historyEntries, hist.length);
  assert.ok(b.events.some((e) => e.error === "INS-RETRY"));
  const withLast = buildBundle({ ...input, attach: true });
  assert.deepEqual(leaks(withLast, hist.map((h) => h.final)), [hist[0].final], "ticking the box adds exactly the last dictation");
  assert.deepEqual(sanitize({ a: { email: "x@y.z", text: "hi", ok: 1 }, list: ["me@x.io", "fine"] }), { a: { ok: 1 }, list: ["[removed]", "fine"] });
  assert.match(reference(0.5), /^DX-\d{4}$/);
}

// emails and summaries (NOT-02, NOT-03)
{
  const t0 = new Date(2026, 11, 12, 12);
  const seededAt = t0.toISOString();
  const hist = seedHistory(t0);
  let st = { email: "demo@whisperflow.app", billing: bill.FREE, history: hist, teamLines: [], seededAt, sentKeys: [], planSig: planSig(bill.FREE) };
  const step = (billing, now) => {
    const r = dueEmails({ ...st, billing }, now);
    st = { ...st, billing, sentKeys: r.keys, planSig: r.planSig };
    return r.emails.map((e) => e.type);
  };
  assert.deepEqual(step(bill.FREE, t0), ["welcome"]);
  assert.deepEqual(step(bill.FREE, t0), [], "once only");
  const trial = bill.startTrial(bill.FREE, t0);
  assert.deepEqual(step(trial, t0), [], "starting a trial isn't a plan-change email");
  const day14 = new Date(t0.getTime() + 14 * 864e5);
  assert.deepEqual(step(trial, day14), ["trialEnding", "summary"], "jumping past day 11 sends both");
  assert.deepEqual(step(trial, day14), []);
  const paid = bill.checkout(trial, "pro_monthly", 1500, "Pro, monthly", 1, day14, { cents: 300, note: "VAT 20%" });
  const e = dueEmails({ ...st, billing: paid }, day14);
  assert.deepEqual(e.emails.map((x) => x.type), ["receipt", "planChanged"]);
  const rows = Object.fromEntries(e.emails[0].body.rows);
  assert.equal(rows["VAT 20%"], "$3.00");
  assert.equal(rows.Total, "$18.00");
  assert.match(rows.Invoice, /^WF-2026-\d{4}$/);
  st = { ...st, billing: paid, sentKeys: e.keys, planSig: e.planSig };
  const failed = bill.failNextRenewal(paid, day14);
  assert.deepEqual(step(failed, day14), ["paymentFailed"]);
  const n = summaryNumbers(hist, new Date(t0.getTime() - 7 * 864e5), t0);
  assert.equal(n.minutes, Math.round(n.words / 40 - n.words / 150));
  // seeded payments aren't receipts
  const pro = bill.seedPro(t0);
  assert.equal(dueEmails({ ...st, email: "pro@whisperflow.app", billing: pro, sentKeys: [], planSig: planSig(pro) }, t0).emails.map((x) => x.type).join(), "welcome");
}

console.log("check-logic: all passed");
