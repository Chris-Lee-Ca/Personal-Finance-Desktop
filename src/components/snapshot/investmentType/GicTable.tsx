import { InvestmentTableBase } from "./InvestmentTableBase.tsx";
import type { InvestmentTableProps } from "./types.ts";

/** Renders GIC entries with security, amount, currency, and notes. */
export function GicTable(props: InvestmentTableProps) {
  return (
    <InvestmentTableBase
      {...props}
      fields={["security", "amount", "currency", "notes"]}
    />
  );
}
