// BIL-02 test checkout: real format checks (Luhn, a future expiry), then the three test cards decide what happens.
// Plain module, no app imports.

export const TEST_CARDS = [
  { number: "4242 4242 4242 4242", outcome: "success" as const, label: "Succeeds" },
  { number: "4000 0000 0000 0002", outcome: "declined" as const, label: "Declined" },
  { number: "4000 0027 6000 3184", outcome: "3ds" as const, label: "Asks your bank to confirm (3-D Secure)" },
];

export const digits = (s: string) => s.replace(/\D/g, "");

/** 4242 4242 4242 4242 as you type. */
export const formatCard = (s: string) => digits(s).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");

/** MM/YY as you type. */
export function formatExpiry(s: string) {
  const d = digits(s).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function luhn(number: string) {
  const d = digits(number);
  if (d.length < 12 || d.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

export type CardInput = { number: string; expiry: string; cvc: string; name: string };
export type CardErrors = Partial<Record<keyof CardInput, string>>;

export function validateCard(c: CardInput, now: Date): CardErrors {
  const e: CardErrors = {};
  if (!digits(c.number)) e.number = "Enter a card number.";
  else if (!luhn(c.number)) e.number = "This card number isn't valid. Check the digits.";
  const m = c.expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!m) e.expiry = "Enter the expiry as MM/YY.";
  else {
    const month = Number(m[1]);
    const year = 2000 + Number(m[2]);
    // a card works until the end of its expiry month
    if (month < 1 || month > 12) e.expiry = "The month must be 01 to 12.";
    else if (new Date(year, month, 1) <= now) e.expiry = "This card has expired.";
  }
  if (!/^\d{3,4}$/.test(c.cvc)) e.cvc = "Enter the 3 or 4 digits on the back.";
  if (!c.name.trim()) e.name = "Enter the name on the card.";
  return e;
}

/** What the fake payment network does with a valid card. Any other valid card is declined, as in test mode. */
export function outcomeFor(number: string): "success" | "declined" | "3ds" {
  return TEST_CARDS.find((t) => digits(t.number) === digits(number))?.outcome ?? "declined";
}
