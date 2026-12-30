import { InvestmentTableBase } from "./InvestmentTableBase.js";
import type { InvestmentTableProps } from "./types.js";

/** Renders bond entries with security, amount, currency, and notes. */
export function BondTable(props: InvestmentTableProps) {
  return (
    <InvestmentTableBase
      {...props}
      fields={["security", "amount", "currency", "notes"]}
    />
  );
}
