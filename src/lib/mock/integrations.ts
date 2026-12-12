// INT-02 and INT-03 mock destinations, generic names: a team chat and an issue tracker for Tinroof.

export type ChatMessage = { id: string; author: string; text: string; at: string; mine?: boolean };
export type Ticket = { id: string; title: string; description: string; status: "Todo" | "In progress" | "Done"; assignee: string; at: string; mine?: boolean };
export type Integrations = {
  chat: { connected: boolean; channels: Record<string, ChatMessage[]> };
  tracker: { connected: boolean; tickets: Ticket[] };
};

export const CHANNELS = ["eng", "design", "support"];

const ago = (now: Date, h: number) => new Date(now.getTime() - h * 36e5).toISOString();

export function seedIntegrations(now: Date, connected: boolean): Integrations {
  return {
    chat: {
      connected,
      channels: {
        eng: [
          { id: "c-e1", author: "Rafi S.", text: "Staging deploy is done. Smoke tests are green.", at: ago(now, 26) },
          { id: "c-e2", author: "Mehnaz R.", text: "Is the staging build fixed yet?", at: ago(now, 5) },
          { id: "c-e3", author: "Rafi S.", text: "Looking at it now.", at: ago(now, 4.8) },
        ],
        design: [
          { id: "c-d1", author: "Mehnaz R.", text: "New onboarding mockups are in the Tinroof design file.", at: ago(now, 30) },
          { id: "c-d2", author: "Priya N.", text: "Love the shorter steps. Can we try a progress bar?", at: ago(now, 28) },
          { id: "c-d3", author: "Mehnaz R.", text: "Added it. Feedback welcome before Thursday.", at: ago(now, 3) },
        ],
        support: [
          { id: "c-s1", author: "Diego S.", text: "Two people asked about the weekly word limit today.", at: ago(now, 20) },
          { id: "c-s2", author: "Rafi S.", text: "The help guide on pasting covers the terminal case now.", at: ago(now, 9) },
          { id: "c-s3", author: "Diego S.", text: "Thanks, linking it in replies.", at: ago(now, 8) },
          { id: "c-s4", author: "Mehnaz R.", text: "Reminder: no customer text in this channel, only links.", at: ago(now, 2) },
        ],
      },
    },
    tracker: {
      connected,
      tickets: [
        { id: "TIN-101", title: "Login fix breaks on Safari", description: "Session cookie isn't set after the redirect.", status: "In progress", assignee: "Rafi S.", at: ago(now, 72) },
        { id: "TIN-102", title: "Pricing page copy review", description: "Check the hypotheses note on every plan.", status: "Todo", assignee: "Mehnaz R.", at: ago(now, 50) },
        { id: "TIN-103", title: "Retry delay in sync.ts", description: "Retries fire too fast after a network drop.", status: "Done", assignee: "Diego S.", at: ago(now, 40) },
        { id: "TIN-104", title: "Onboarding progress bar", description: "Show which step you're on in setup.", status: "Todo", assignee: "Priya N.", at: ago(now, 12) },
      ],
    },
  };
}
