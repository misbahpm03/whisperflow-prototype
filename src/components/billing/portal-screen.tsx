"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { field } from "@/components/settings/parts";
import { Button } from "@/components/ui/button";
import { COUNTRIES, invoices, longDate, money, taxIdProblem, type BillingDetails, type Invoice } from "@/lib/billing";
import { notify } from "@/lib/notify";
import { useAccount, useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

// BIL-04: a billing portal look-alike, in test mode. Card, invoices you can download, and the details on them.

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** A simple HTML invoice, made in the browser and saved as a file. */
function downloadInvoice(inv: Invoice, email: string, d: BillingDetails) {
  const country = COUNTRIES.find((c) => c.code === d.country)?.name ?? "";
  const billTo = [d.company, d.address, country, d.taxId && `Tax ID: ${d.taxId}`, email].filter(Boolean).map((l) => esc(String(l))).join("<br>");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Invoice ${inv.number}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;color:#14233b;max-width:640px;margin:40px auto;padding:0 16px}table{width:100%;border-collapse:collapse;margin-top:24px}td,th{text-align:left;padding:8px 0;border-bottom:1px solid #d5e0ec}.r{text-align:right}.note{margin-top:32px;color:#50627a;font-size:13px}</style></head>
<body><h1>Invoice ${inv.number}</h1><p>WhisperFlow. Test mode: no money moved.</p>
<p><strong>Date:</strong> ${esc(longDate(inv.at))}<br><strong>Status:</strong> ${inv.status}</p>
<p><strong>Billed to</strong><br>${billTo}</p>
<table><thead><tr><th>Description</th><th class="r">Amount</th></tr></thead><tbody><tr><td>${esc(inv.description)}</td><td class="r">${money(inv.cents - inv.taxCents)}</td></tr>
<tr><td>${esc(inv.taxNote || "Tax")}</td><td class="r">${money(inv.taxCents)}</td></tr></tbody>
<tfoot><tr><th>Total</th><th class="r">${money(inv.cents)}</th></tr></tfoot></table>
<p class="note">A prototype invoice for a demo account. Prices are hypotheses. Tax uses sample rates for this demo.</p></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `whisperflow-invoice-${inv.number}.html`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PortalScreen() {
  const account = useAccount();
  const openCheckout = useAppStore((s) => s.openCheckout);
  if (!account) return null;
  const b = account.billing;
  const me = account.team?.members.find((m) => m.you);
  // the owner pays for the team, so its invoices are theirs too
  const list = invoices(b, me?.role === "owner" ? account.team!.sub.lines : []);

  return (
    <div className="max-w-4xl">
      <p className="rounded-xl bg-[#f6e3c6] px-4 py-2 text-center text-sm font-semibold text-ink">Test mode portal. No money moves.</p>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-4xl text-ink">Manage billing</h1>
        <Link href="/billing" className="m-link min-h-11 text-ink">
          Back to WhisperFlow
        </Link>
      </div>

      <section aria-labelledby="pm-title" className="mt-8 rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6">
        <h2 id="pm-title" className="font-serif text-2xl text-ink">
          Payment method
        </h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          {b.card ? (
            <p className="text-ink">
              <span className="font-medium">{b.card.brand}</span> ending <span className="font-mono">{b.card.last4}</span>
              <span className="text-muted-foreground">, expires {b.card.expiry}</span>
            </p>
          ) : (
            <p className="text-muted-foreground">No card saved yet.</p>
          )}
          <Button type="button" variant="quiet" className="h-11 px-5" onClick={() => openCheckout("card")}>
            {b.card ? "Update card" : "Add a card"}
          </Button>
        </div>
        {/* BIL-07 */}
        {b.scheduled && (
          <p role="status" className="mt-3 rounded-xl bg-[#f6e3c6] px-4 py-2 text-sm text-ink">
            Scheduled change: {b.scheduled.label} from {longDate(b.scheduled.at)}. Change it on Plan and billing.
          </p>
        )}
      </section>

      <section aria-labelledby="inv-title" className="mt-6 overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
        <h2 id="inv-title" className="px-5 pt-5 font-serif text-2xl text-ink sm:px-6">
          Invoices
        </h2>
        {list.length === 0 ? (
          <p className="px-5 py-4 text-muted-foreground sm:px-6">No invoices yet.</p>
        ) : (
          <div className="relative mt-3 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm">
              <caption className="sr-only">Invoices, newest first</caption>
              <thead className="border-y border-line bg-sky/60">
                <tr>
                  {["Date", "Number", "Description", "Tax", "Amount", "Status", "File"].map((h) => (
                    <th key={h} scope="col" className={cn("px-3 py-2 text-left font-medium text-ink first:pl-6", (h === "Amount" || h === "Tax") && "text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-3 py-3 pl-6 whitespace-nowrap text-ink">{longDate(inv.at)}</td>
                    <th scope="row" className="px-3 py-3 text-left font-mono font-normal whitespace-nowrap text-ink">
                      {inv.number}
                    </th>
                    <td className="px-3 py-3 text-ink">{inv.description}</td>
                    <td className="px-3 py-3 text-right text-ink">
                      <span className="font-mono whitespace-nowrap">{money(inv.taxCents)}</span>
                      {inv.taxNote && <span className="block text-xs text-muted-foreground">{inv.taxNote}</span>}
                    </td>
                    <td className="px-3 py-3 text-right font-mono whitespace-nowrap text-ink">{money(inv.cents)}</td>
                    <td className="px-3 py-3 text-ink">{inv.status}</td>
                    <td className="px-3 py-3 pr-6">
                      <button
                        type="button"
                        className="m-link min-h-11 text-ink"
                        aria-label={`Download invoice ${inv.number}`}
                        onClick={() => {
                          downloadInvoice(inv, account.email, b.details);
                          notify.success("Invoice downloaded", { description: `${inv.number}, as an HTML file.` });
                        }}
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <DetailsForm />
    </div>
  );
}

function DetailsForm() {
  const account = useAccount()!;
  const updateBilling = useAppStore((s) => s.updateBilling);
  const [d, setD] = useState<BillingDetails>(account.billing.details);
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (d.taxId.trim() && !d.country) return setError("Pick a country first, so the tax ID can be checked.");
    const problem = taxIdProblem(d.country, d.taxId);
    if (problem) return setError(problem);
    setError(null);
    const clean = { company: d.company.trim(), address: d.address.trim(), country: d.country, taxId: d.taxId.replace(/[\s.-]/g, "").toUpperCase() };
    setD(clean);
    updateBilling((b) => ({ ...b, details: clean }));
    notify.success("Billing details saved", { description: "They show on every invoice you download." });
  };

  const text = (k: "company" | "address", label: string) => (
    <div>
      <label htmlFor={`${id}-${k}`} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input id={`${id}-${k}`} value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} className={cn(field, "mt-1.5")} />
    </div>
  );

  return (
    <section aria-labelledby="bd-title" className="mt-6 rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6">
      <h2 id="bd-title" className="font-serif text-2xl text-ink">
        Billing details
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">Optional. They show on your invoices.</p>
      <form onSubmit={save} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
        {text("company", "Company name")}
        {text("address", "Address")}
        <div>
          <label htmlFor={`${id}-country`} className="text-sm font-medium text-ink">
            Country
          </label>
          <select id={`${id}-country`} value={d.country} onChange={(e) => setD({ ...d, country: e.target.value })} className={cn(field, "mt-1.5")}>
            <option value="">Choose a country</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-tax`} className="text-sm font-medium text-ink">
            Tax ID <span className="font-normal text-muted-foreground">(VAT or EIN)</span>
          </label>
          <input
            id={`${id}-tax`}
            value={d.taxId}
            onChange={(e) => setD({ ...d, taxId: e.target.value })}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-e` : undefined}
            placeholder="DE123456789"
            autoComplete="off"
            className={cn(field, "mt-1.5")}
          />
        </div>
        {error && (
          <p id={`${id}-e`} role="alert" className="text-sm font-medium text-[#8f1c15] sm:col-span-2">
            {error}
          </p>
        )}
        <div className="sm:col-span-2">
          <Button type="submit" className="h-11 px-5">
            Save details
          </Button>
        </div>
      </form>
    </section>
  );
}
