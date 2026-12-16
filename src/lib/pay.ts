// Shared by the payment form and the server, so both accept exactly the same input.
export const PURPOSES = ["Invoice", "Deposit", "Service or repair", "Other"] as const;

/** "$2,500.50" -> 250050. Null when it isn't a plain amount, so typos are never guessed at. */
export function toCents(text: string): number | null {
  const t = text.trim().replace(/^\$\s*/, "");
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(t)) return null;
  const [d, c = ""] = t.replace(/,/g, "").split(".");
  const cents = Number(d) * 100 + Number(c.padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : null;
}

export const dollars = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents % 100 ? 2 : 0 });
