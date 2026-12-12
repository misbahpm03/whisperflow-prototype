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
assert.equal(seed.length, 25);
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

console.log("check-logic: all passed");
