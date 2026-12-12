// The mock target apps of the Dictate panel (generic names, no real brands) plus WhisperFlow's own box (CAP-12).

export type AppId = "chat" | "email" | "code" | "ai" | "terminal" | "page";

export const TARGETS: { id: AppId; label: string; field: string; placeholder: string }[] = [
  { id: "chat", label: "Chat", field: "message box", placeholder: "Message #team" },
  { id: "email", label: "Email", field: "email body", placeholder: "Write your email" },
  { id: "code", label: "Code editor", field: "agent chat box", placeholder: "Ask the agent" },
  { id: "ai", label: "AI chat", field: "prompt box", placeholder: "Ask anything" },
  // INS-02: a terminal running an AI coding agent; text is typed as keystrokes
  { id: "terminal", label: "Terminal", field: "prompt line", placeholder: "Tell the agent what to do" },
  { id: "page", label: "In this page", field: "dictation box", placeholder: "Your words land here" },
];

/** A history entry's app id as a label ("file" is a transcribed upload). */
export const targetLabel = (id: string) => (id === "file" ? "File upload" : (TARGETS.find((t) => t.id === id)?.label ?? id));

export const emptyFields = (): Record<AppId, string> => ({ chat: "", email: "", code: "", ai: "", terminal: "", page: "" });

/** Prompt Mode works where an AI agent reads the text (CMD-01). */
export const PROMPT_TARGETS: AppId[] = ["code", "ai", "terminal"];
