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
};

export const CLIPS: Clip[] = [
  {
    id: "chat",
    label: "Chat message",
    durationMs: 6200,
    raw: "um, hey team, uh, the staging build is green again, so, um, we can merge the login fix after lunch",
    light: "Hey team, the staging build is green again, so we can merge the login fix after lunch.",
    standard: "Hey team, the staging build is green again, so we can merge the login fix after lunch.",
  },
  {
    id: "email",
    label: "Email",
    durationMs: 9400,
    raw: "hi Priya, thanks for the notes on the onboarding flow, um, I'll send the updated mockups tomorrow morning, and, uh, let me know if the copy works for you, thanks, Sam",
    light: "Hi Priya, thanks for the notes on the onboarding flow, I'll send the updated mockups tomorrow morning, and let me know if the copy works for you. Thanks, Sam",
    standard:
      "Hi Priya,\n\nThanks for the notes on the onboarding flow. I'll send the updated mockups tomorrow morning. Let me know if the copy works for you.\n\nThanks,\nSam",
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
