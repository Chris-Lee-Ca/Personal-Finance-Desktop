import { InvestmentTableBase } from "./InvestmentTableBase.js";
import type { InvestmentTableProps } from "./types.js";

/** Renders GIC entries with security, amount, currency, and notes. */
export function GicTable(props: InvestmentTableProps) {
  return (
    <InvestmentTableBase
      {...props}
      fields={["security", "amount", "currency", "notes"]}
    />
  );
}
