import { InvestmentTableBase } from "./InvestmentTableBase.tsx";
import type { InvestmentTableProps } from "./types.ts";

/** Renders bond entries with security, amount, currency, and notes. */
export function BondTable(props: InvestmentTableProps) {
  return (
    <InvestmentTableBase
      {...props}
      fields={["security", "amount", "currency", "notes"]}
    />
  );
}
