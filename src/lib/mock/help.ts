// The four fix-it guides of SUP-01 (docs/feature-list.md): pasting fails, mic is silent, permissions, hotkey blocked.
// Steps describe the features in docs/feature-list.md; the prototype simulates the desktop helper.

export type HelpGuide = {
  slug: string;
  title: string;
  summary: string;
  steps: string[];
  /** feature IDs the guide leans on */
  refs: string[];
};

export const HELP_GUIDES: HelpGuide[] = [
  {
    slug: "pasting-fails",
    title: "Pasting fails",
    summary: "Your words were heard, but nothing showed up where you were typing.",
    steps: [
      "Click into a text field first. With no field in focus, the text goes to History so you can copy it.",
      "Press the paste-last hotkey to insert your last dictation again.",
      "In a terminal or an app that blocks paste, WhisperFlow types the text as keystrokes instead.",
      "Still nothing? Open History, find the entry and press Copy.",
    ],
    refs: ["INS-01", "INS-02", "INS-03", "INS-04"],
  },
  {
    slug: "mic-is-silent",
    title: "The mic is silent",
    summary: "The level bar stays flat, or the dictation comes back empty.",
    steps: [
      "Open Settings and check which microphone is picked.",
      "Speak and watch the level bar. If it stays flat, the mic may be muted or unplugged.",
      "If your mic disconnects, WhisperFlow falls back to the system default and tells you.",
      "Bluetooth headsets can switch to a low-quality mode during calls. Try the built-in mic.",
    ],
    refs: ["SET-02", "ONB-04"],
  },
  {
    slug: "permissions",
    title: "Permissions",
    summary: "WhisperFlow needs the microphone, and on a Mac the Accessibility permission to type into other apps.",
    steps: [
      "Open Settings, then Health check, to run the permission steps again.",
      "Allow the microphone when your browser or Mac asks.",
      "On a Mac, turn on WhisperFlow under System Settings, Privacy and Security, Accessibility.",
      "Permissions can reset after a system update. Run the health check again if dictation stops working.",
    ],
    refs: ["ONB-03"],
  },
  {
    slug: "hotkey-blocked",
    title: "The hotkey is blocked",
    summary: "Holding the hotkey does nothing, or another app reacts instead.",
    steps: [
      "Open Settings, then Hotkeys, and pick a different key. WhisperFlow warns you about clashes.",
      "A password manager can turn on Secure Input, which blocks every hotkey. Lock or close it, then try again.",
      "Check the never-listen list. WhisperFlow does not record in the apps on it.",
    ],
    refs: ["SET-01", "ONB-03", "PRV-04"],
  },
  {
    // added in step 2 for the "Transcribe a file" errors (CAP-14)
    slug: "audio-files",
    title: "Transcribing a file",
    summary: "The file was refused, or it is too long to transcribe.",
    steps: [
      "Use an MP3, M4A or WAV file. Other formats, like video or text files, are refused.",
      "Keep a file under 30 minutes. Split a longer recording into parts.",
      "A file with no speech in it gives no text. Check that it plays and that you can hear a voice.",
    ],
    refs: ["CAP-14", "CAP-09"],
  },
  {
    // added in step 5 for declined and failed payments (BIL-02, BIL-05)
    slug: "card-declined",
    title: "Your card was declined",
    summary: "The payment didn't go through, so your plan didn't change.",
    steps: [
      "Check the card number, the expiry date and the 3 or 4 digits on the back.",
      "Make sure the card has enough funds and allows online payments.",
      "If your bank asks you to confirm, approve it in the bank's window or app.",
      "Try another card. During a failed renewal you keep Pro for 7 days while we retry.",
    ],
    refs: ["BIL-02", "BIL-05"],
  },
  {
    slug: "password-fields",
    title: "Why WhisperFlow won't type into password fields",
    summary: "A dictation never lands in a password box, so a spoken password can't end up somewhere it shouldn't.",
    steps: [
      "Click the text field you want instead, such as the message or email body.",
      "Your dictation is already saved in History. Open History and choose Insert or Copy.",
      "To type a password, use your password manager or the keyboard. WhisperFlow stays out of those fields.",
    ],
    refs: ["INS-05"],
  },
];

export type HelpSlug = (typeof HELP_GUIDES)[number]["slug"];

export const findGuide = (slug: string) => HELP_GUIDES.find((g) => g.slug === slug);
