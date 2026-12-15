import type { Entry } from "@repo/api/payments/payments.dto";
export function compareStatement(rows: Entry[], text: string) {
  const [head, ...lines] = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  if (head?.trim() !== "reference,amount_rial" || !lines.length)
    throw Error("format");
  const ledger = new Map(
    rows
      .filter((r) => r.reference && r.channel !== "wallet")
      .map((r) => [r.reference!, r.rial]),
  );
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const raw of lines) {
    const [key, amount, ...extra] = raw.trim().split(",");
    if (!key || !/^\d+$/.test(amount) || extra.length) throw Error("format");
    if (seen.has(key)) problems.push("مرجع تکراری در فایل • " + key);
    else if (!ledger.has(key)) problems.push("فاقد تراکنش در نتایج • " + key);
    else if (BigInt(ledger.get(key)!) !== BigInt(amount))
      problems.push("اختلاف مبلغ • " + key);
    seen.add(key);
  }
  for (const ref of ledger.keys())
    if (!seen.has(ref)) problems.push("فاقد ردیف بانکی • " + ref);
  return { count: lines.length, problems };
}
