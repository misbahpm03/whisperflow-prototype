// The fake workspace of docs/prototype-scope.md flow 4: about 15 files of a small TypeScript app, two with
// near-identical names (the "pick the open one" rule), and the open file with its selection, matching the
// Cursor mock on the landing page.

export const WORKSPACE_FILES = [
  "src/auth/auth.service.ts",
  "src/auth/auth.controller.ts",
  "src/auth/token.util.ts",
  "src/legacy/auth-service.ts",
  "src/session/session.repo.ts",
  "src/session/session.model.ts",
  "src/users/user.service.ts",
  "src/users/user.controller.ts",
  "src/users/user.model.ts",
  "src/billing/billing.ts",
  "src/billing/invoice.service.ts",
  "src/app.ts",
  "src/config.ts",
  "tests/auth.service.test.ts",
  "tests/user.service.test.ts",
];

export const OPEN_FILE = "src/auth/auth.service.ts";

/** What Prompt Mode may read from the editor (CMD-02), and only while the hotkey is held. */
export const SELECTION = {
  file: OPEN_FILE,
  startLine: 40,
  endLine: 44,
  symbol: "refreshToken",
  nearby: ["refreshToken", "issueToken", "AuthError"],
};

/** Identifiers the code-terms step wraps in backticks when they are spoken as plain words. */
export const KNOWN_IDENTIFIERS = ["session", "refreshToken", "issueToken", "getUser", "fetchUser"];
