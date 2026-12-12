// BIL-12: regional Pro pricing for a few countries, about $6 a month. A hypothesis, like every price here.
import { CHARGE, type PlanId } from "./plans.ts";

export const REGIONAL: Record<string, string> = { BD: "Bangladesh", IN: "India", PK: "Pakistan", ID: "Indonesia" };

const PRO_REGIONAL: Partial<Record<PlanId, { cents: number; label: string }>> = {
  pro_monthly: { cents: 600, label: "Pro, monthly, regional price" },
  pro_annual: { cents: 6000, label: "Pro, billed annually, regional price ($5 a month)" },
};

/** The price of a plan for a billing country: the regional Pro price where there is one. */
export function priceFor(plan: PlanId, country: string) {
  const base = CHARGE[plan];
  const regional = REGIONAL[country] ? PRO_REGIONAL[plan] : undefined;
  return regional ? { ...base, ...regional, regional: true } : { ...base, regional: false };
}

export const REGIONAL_MONTHLY = "$6";
