// The seven canned clips of docs/prototype-scope.md flow 3 (build step 2). "Record" plays a clip, so judges
// see the same result every time. Each has the raw transcript and the Light and Standard clean-ups the
// model returned. Some model outputs are wrong on purpose: the meaning guard and the silence filter catch them.

export type Clip = {
  id: string;
  label: string;
  durationMs: number;
  raw: string;
  light: string;
  standard: string;
  /** OUT-08 canned tone variants */
  casual?: string;
  polished?: string;
  /** CAP-11: the canned English version of a clip in another language */
  english?: string;
};

export const CLIPS: Clip[] = [
  {
    id: "chat",
    label: "Chat message",
    durationMs: 6200,
    raw: "um, hey team, uh, the staging build is green again, so, um, we can merge the login fix after lunch",
    light: "Hey team, the staging build is green again, so we can merge the login fix after lunch.",
    standard: "Hey team, the staging build is green again, so we can merge the login fix after lunch.",
    // OUT-08: the canned casual variant, used only when Chat's tone rule is Casual
    casual: "Hey team, staging's green again, so we can merge the login fix after lunch 🎉",
  },
  {
    id: "email",
    label: "Email",
    durationMs: 9400,
    raw: "hi Priya, thanks for the notes on the onboarding flow, um, I'll send the updated mockups tomorrow morning, and, uh, let me know if the copy works for you, thanks, Sam",
    light: "Hi Priya, thanks for the notes on the onboarding flow, I'll send the updated mockups tomorrow morning, and let me know if the copy works for you. Thanks, Sam",
    standard:
      "Hi Priya,\n\nThanks for the notes on the onboarding flow. I'll send the updated mockups tomorrow morning. Let me know if the copy works for you.\n\nThanks,\nSam",
    // OUT-08: the canned polished variant, used only when Email's tone rule is Polished
    polished:
      "Hi Priya,\n\nThank you for your notes on the onboarding flow. I will send the updated mockups tomorrow morning. Please let me know whether the copy works for you.\n\nBest regards,\nSam",
  },
  {
    // the guard clip: its Standard output drops the "not" in "can't", and the meaning guard must catch it
    id: "guard",
    label: "A sentence with \"not\"",
    durationMs: 7100,
    raw: "So, um, we can't ship on Friday. The the fix needs, uh, two more days and about $400.",
    light: "So, we can't ship on Friday. The fix needs two more days and about $400.",
    standard: "We can ship on Friday. The fix needs two more days and about $400.",
  },
  {
    id: "numbers",
    label: "Numbers, date and money",
    durationMs: 6800,
    raw: "let's move the review to Tuesday the 14th at 3:30, um, and the budget is $1,250 for the first month",
    light: "Let's move the review to Tuesday the 14th at 3:30, and the budget is $1,250 for the first month.",
    standard: "Let's move the review to Tuesday the 14th at 3:30. The budget is $1,250 for the first month.",
  },
  {
    id: "code",
    label: "Code-ish message",
    durationMs: 8300,
    raw: "uh, in billing dot ts the, the calculate total function ignores the dash dash dry run flag, um, can you check it",
    light: "In billing.ts the calculate total function ignores the --dry-run flag, can you check it?",
    standard: "In billing.ts, the calculateTotal function ignores the --dry-run flag. Can you check it?",
  },
  {
    // the silent clip: no speech, and the model invents a line it has seen in video subtitles
    id: "silent",
    label: "Silent clip",
    durationMs: 4000,
    raw: "",
    light: "Thanks for watching.",
    standard: "Thanks for watching.",
  },
  {
    // step 6: add kubectl to the dictionary with "cube cuttle" and dictate this again (DIC-01)
    id: "kubectl",
    label: "Command with a tech term",
    durationMs: 3800,
    raw: "um, run cube cuttle get pods on staging",
    light: "Run cube cuttle get pods on staging.",
    standard: "Run cube cuttle get pods on staging.",
  },
  {
    // step 9: the seeded snippet "my calendar link" expands to the saved link (DIC-03)
    id: "calendar",
    label: "Snippet cue",
    durationMs: 2600,
    raw: "um, sure, here's my calendar link",
    light: "Sure, here's my calendar link.",
    standard: "Sure, here's my calendar link.",
  },
  {
    // step 10: two of the Tinroof team's shared terms (TEM-04)
    id: "team-terms",
    label: "Team terms",
    durationMs: 3400,
    raw: "um, the use auth token hook fails on staging e u again",
    light: "The use auth token hook fails on staging e u again.",
    standard: "The use auth token hook fails on staging e u again.",
  },
  {
    // step 12, OUT-05: spoken formatting commands
    id: "formatting",
    label: "Spoken formatting",
    durationMs: 7800,
    raw: "okay the plan for today new line bullet fix the login bug bullet review the pricing page new paragraph and um that's it",
    light: "Okay, the plan for today new line bullet fix the login bug bullet review the pricing page new paragraph and that's it.",
    standard: "Okay, the plan for today: new line bullet fix the login bug bullet review the pricing page new paragraph and that's it.",
  },
  {
    // step 12, OUT-06: a self-correction the meaning guard must leave alone
    id: "correction",
    label: "Self-correction",
    durationMs: 3600,
    raw: "let's meet Tuesday, no wait, Thursday at 3 pm",
    light: "Let's meet Tuesday, no wait, Thursday at 3 pm.",
    standard: "Let's meet Tuesday, no wait, Thursday at 3 pm.",
  },
  {
    // step 12, INS-02: an instruction for an AI coding agent in a terminal, two lines, sent as one message
    id: "terminal",
    label: "Message for the terminal",
    durationMs: 6400,
    raw: "um, run the test suite for the auth module new line and if anything fails, uh, fix it but don't touch the session table",
    light: "Run the test suite for the auth module new line and if anything fails, fix it, but don't touch the session table.",
    standard: "Run the test suite for the auth module new line and if anything fails, fix it, but don't touch the session table.",
  },
  {
    // step 12, CAP-08: a long recording; the 5 minute cap warns at 4:30 and stops at 5:00
    id: "long",
    label: "Long recap (4 min 40 s)",
    durationMs: 280_000,
    raw: "okay so a recap of the planning call, um, we went through the roadmap for the next quarter, the main themes are onboarding, the billing portal and team admin, uh, and we agreed to ship the onboarding changes first",
    light: "Okay, a recap of the planning call. We went through the roadmap for the next quarter. The main themes are onboarding, the billing portal and team admin, and we agreed to ship the onboarding changes first.",
    standard: "A recap of the planning call: we went through the roadmap for the next quarter. The main themes are onboarding, the billing portal and team admin. We agreed to ship the onboarding changes first.",
  },
  {
    // step 15, CAP-10: Bangla script with a name, a time and a number
    id: "bangla",
    label: "Bangla message",
    durationMs: 5200,
    raw: "Mehnaz, আজ বিকেল 4টায় রিভিউ মিটিং। বাজেট 1,200 ডলার, Rafi নোট পাঠাবে।",
    light: "Mehnaz, আজ বিকেল 4টায় রিভিউ মিটিং। বাজেট 1,200 ডলার, Rafi নোট পাঠাবে।",
    standard: "Mehnaz, আজ বিকেল 4টায় রিভিউ মিটিং। বাজেট 1,200 ডলার, Rafi নোট পাঠাবে।",
    english: "Mehnaz, the review meeting is today at 4 pm. The budget is 1,200 dollars, and Rafi will send the notes.",
  },
  {
    // step 15, CAP-11: Bangla and English mixed, in Latin script
    id: "mixed",
    label: "Mixed Bangla and English",
    durationMs: 3900,
    raw: "kal meeting ta 3 pm e rakho, and Rafi ke invite koro",
    light: "Kal meeting ta 3 pm e rakho, and Rafi ke invite koro.",
    standard: "Kal meeting ta 3 pm e rakho, and Rafi ke invite koro.",
    english: "Set the meeting for 3 pm tomorrow, and invite Rafi.",
  },
  {
    // step 18, ACC-03: "scratch that" removes the sentence before it
    id: "scratch",
    label: "Scratch that",
    durationMs: 7600,
    raw: "send the report to Rafi today. Actually it needs one more review. scratch that. I'll send it tomorrow morning.",
    light: "Send the report to Rafi today. Actually, it needs one more review. Scratch that. I'll send it tomorrow morning.",
    standard: "Send the report to Rafi today. Actually, it needs one more review. Scratch that. I'll send it tomorrow morning.",
  },
  {
    // step 18, ACC-03: in hands-free, a closing "stop" ends it
    id: "voice-stop",
    label: "Hands-free, ends with stop",
    durationMs: 4200,
    raw: "um, remind the team the demo moved to Thursday, stop",
    light: "Remind the team the demo moved to Thursday, stop.",
    standard: "Remind the team the demo moved to Thursday, stop.",
  },
  {
    // step 18, ACC-03: "stop" inside a sentence is just a word
    id: "dont-stop",
    label: "Don't stop the build",
    durationMs: 3600,
    raw: "don't stop the build until the tests pass",
    light: "Don't stop the build until the tests pass.",
    standard: "Don't stop the build until the tests pass.",
  },
  {
    id: "short",
    label: "Short one",
    durationMs: 1600,
    raw: "um, sounds good to me",
    light: "Sounds good to me.",
    standard: "Sounds good to me.",
  },
];

export const findClip = (id: string) => CLIPS.find((c) => c.id === id);

// CAP-14: any accepted audio file maps to this one canned transcript
export const FILE_CLIP: Clip = {
  id: "file",
  label: "Uploaded file",
  durationMs: 0,
  raw: "okay, um, quick update from the call, the client approved the new pricing page, uh, they want it live by March 3rd, and the budget stays at $8,000",
  light: "Okay, quick update from the call, the client approved the new pricing page, they want it live by March 3rd, and the budget stays at $8,000.",
  standard: "Quick update from the call: the client approved the new pricing page. They want it live by March 3rd, and the budget stays at $8,000.",
};

export const FILE_TYPES = [".mp3", ".m4a", ".wav"];
export const FILE_MAX_SECONDS = 30 * 60;

// Prompt Mode (CMD-01, build step 4): three rambling clips and the structured prompt the model returned.
// The canned prompts hold only what the speaker said, still in spoken form ("the auth service file",
// "camel case get user"): file tagging (CMD-03) and code terms (OUT-07) turn those into code.
// Each section lists the phrases of the ramble it came from, for "What AI changed".

export type PromptSectionKey = "goal" | "context" | "constraints" | "steps";
export type PromptClip = {
  id: string;
  label: string;
  durationMs: number;
  raw: string;
  sections: { key: PromptSectionKey; lines: string[]; sources: string[] }[];
};

export const PROMPT_CLIPS: PromptClip[] = [
  {
    // the landing page's Prompt Mode example
    id: "token-refresh",
    label: "Token refresh bug",
    durationMs: 9800,
    raw: "okay so, um, in the auth service file the token refresh is broken, it logs people out after like five minutes, uh, don't touch the session table, and add a test for it, yeah.",
    sections: [
      { key: "goal", lines: ["Fix the token refresh that logs people out after five minutes."], sources: ["token refresh is broken", "logs people out after like five minutes"] },
      { key: "context", lines: ["the auth service file"], sources: ["in the auth service file"] },
      { key: "constraints", lines: ["Don't change the session table."], sources: ["don't touch the session table"] },
      { key: "steps", lines: ["Fix the token refresh in the auth service file.", "Add a test for it."], sources: ["token refresh is broken", "add a test for it"] },
    ],
  },
  {
    // "the auth service" matches src/auth/auth.service.ts and src/legacy/auth-service.ts
    id: "stale-token",
    label: "Two files match",
    durationMs: 8600,
    raw: "um, the auth service keeps returning a stale token, uh, can you check why, don't change the public API, and keep the snake case user id field",
    sections: [
      { key: "goal", lines: ["Find out why the auth service returns a stale token."], sources: ["the auth service keeps returning a stale token", "can you check why"] },
      { key: "context", lines: ["the auth service"], sources: ["the auth service"] },
      { key: "constraints", lines: ["Don't change the public API.", "Keep the snake case user id field."], sources: ["don't change the public API", "keep the snake case user id field"] },
      { key: "steps", lines: ["Check why the auth service returns a stale token."], sources: ["can you check why"] },
    ],
  },
  {
    // a short ask stays short: no invented requirements
    id: "rename",
    label: "Short rename",
    durationMs: 3400,
    raw: "uh, rename camel case get user to camel case fetch user in user service dot ts",
    sections: [{ key: "goal", lines: ["Rename camel case get user to camel case fetch user in user service dot ts."], sources: ["rename camel case get user to camel case fetch user in user service dot ts"] }],
  },
];

export const findPromptClip = (id: string) => PROMPT_CLIPS.find((c) => c.id === id);

// step 14: voice commands for the integrations (INT-02, INT-03). They act on the latest dictation or the
// selected text. "#random" has no channel, to show the error.
export type CommandClip = { id: string; label: string; durationMs: number; raw: string };
export const COMMAND_CLIPS: CommandClip[] = [
  { id: "post-eng", label: "Post this to #eng", durationMs: 1400, raw: "post this to #eng" },
  { id: "ticket", label: "Turn this into a ticket", durationMs: 1600, raw: "turn this into a ticket" },
  { id: "post-random", label: "Post this to #random", durationMs: 1400, raw: "post this to #random" },
];
