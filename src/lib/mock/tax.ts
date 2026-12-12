// BIL-11: sample tax rates for the demo. Real rates come from a tax service; these are labelled as samples.
export type TaxRate = { rate: number; label: string; note?: string };

export const TAX_RATES: Record<string, TaxRate> = {
  US: { rate: 0, label: "Sales tax", note: "Sales tax varies by state. 0% in this demo." },
  GB: { rate: 0.2, label: "VAT" },
  DE: { rate: 0.19, label: "VAT" },
  BD: { rate: 0.15, label: "VAT" },
};

export const TAX_NOTE = "Sample rates for this demo";
