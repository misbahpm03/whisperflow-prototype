// NOT-02 and NOT-03: the six email templates, filled with real values. Plain data the outbox renders.
export type EmailType = "welcome" | "trialEnding" | "paymentFailed" | "receipt" | "planChanged" | "summary";
export type EmailBody = {
  greeting: string;
  paragraphs: string[];
  rows?: [string, string][];
  buttons?: { label: string; href: string }[];
  footnote?: string;
};
export type EmailDraft = { key: string; type: EmailType; subject: string; body: EmailBody };

export const EMAIL_LABEL: Record<EmailType, string> = {
  welcome: "Welcome",
  trialEnding: "Trial ends in 3 days",
  paymentFailed: "Payment failed",
  receipt: "Receipt",
  planChanged: "Plan changed",
  summary: "Summary",
};

/** Billing emails always stay on (NOT-04). */
export const BILLING_EMAILS: EmailType[] = ["paymentFailed", "receipt", "planChanged"];

export const NAMES: Record<string, string> = { "demo@whisperflow.app": "there", "pro@whisperflow.app": "Sam" };

export const welcome = (name: string, plan: string): EmailDraft => ({
  key: "welcome",
  type: "welcome",
  subject: "Welcome to WhisperFlow",
  body: {
    greeting: `Hi ${name},`,
    paragraphs: [
      `You're on ${plan}. Hold your hotkey, speak, and let go: your words land where your cursor is.`,
      "Clean-up never changes a not, a number, a date or a name. If it tries, that sentence keeps your words.",
    ],
    buttons: [{ label: "Start dictating", href: "/dictate" }],
  },
});

export const trialEnding = (name: string, end: string): EmailDraft => ({
  key: "",
  type: "trialEnding",
  subject: "Your Pro trial ends in 3 days",
  body: {
    greeting: `Hi ${name},`,
    paragraphs: [`Your 14-day Pro trial ends on ${end}. Pick a plan to keep Pro, or continue on Free. Nothing is deleted either way.`],
    buttons: [{ label: "Choose a plan", href: "/billing" }],
  },
});

export const paymentFailed = (name: string, graceEnd: string): EmailDraft => ({
  key: "",
  type: "paymentFailed",
  subject: "We couldn't charge your card",
  body: {
    greeting: `Hi ${name},`,
    paragraphs: [`Your renewal didn't go through. You keep Pro while we retry for 7 days, until ${graceEnd}.`, "Update your card to keep things running."],
    buttons: [{ label: "Update card", href: "/billing" }],
  },
});

export const receipt = (name: string, r: { number: string; date: string; description: string; amount: string; tax: string; taxNote: string; total: string }): EmailDraft => ({
  key: "",
  type: "receipt",
  subject: `Receipt ${r.number}`,
  body: {
    greeting: `Hi ${name},`,
    paragraphs: ["Thanks for your payment. This is a test-mode receipt: no money moved."],
    rows: [
      ["Invoice", r.number],
      ["Date", r.date],
      ["Item", r.description],
      ["Amount", r.amount],
      [r.taxNote || "Tax", r.tax],
      ["Total", r.total],
    ],
    buttons: [{ label: "See invoices", href: "/billing/portal" }],
  },
});

export const planChanged = (name: string, what: string, detail: string): EmailDraft => ({
  key: "",
  type: "planChanged",
  subject: `Your plan changed: ${what}`,
  body: { greeting: `Hi ${name},`, paragraphs: [detail], buttons: [{ label: "Plan and billing", href: "/billing" }] },
});

export const summary = (name: string, weekly: boolean, n: { words: number; minutes: number; prompts: number; guardSaves: number }): EmailDraft => ({
  key: "",
  type: "summary",
  subject: weekly ? "Your week with WhisperFlow" : "Your first 11 days with WhisperFlow",
  body: {
    greeting: `Hi ${name},`,
    paragraphs: [weekly ? "Here's your last 7 days." : "Here's what you did in your first 11 days of Pro."],
    rows: [
      ["Words dictated", n.words.toLocaleString("en-US")],
      ["Minutes saved", n.minutes.toLocaleString("en-US")],
      ["Prompts sent", String(n.prompts)],
      ["Meaning guard saves", String(n.guardSaves)],
    ],
    buttons: weekly ? [{ label: "Open WhisperFlow", href: "/dictate" }] : [{ label: "Keep Pro", href: "/billing" }, { label: "Compare plans", href: "/billing" }],
    footnote: "Minutes saved = words ÷ 40 (typing speed in words a minute) minus words ÷ 150 (speaking speed), rounded.",
  },
});
