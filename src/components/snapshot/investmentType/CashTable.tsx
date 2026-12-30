import { InvestmentTableBase } from "./InvestmentTableBase.js";
import type { InvestmentTableProps } from "./types.js";

/** Renders cash entries with amount, currency, and notes fields. */
export function CashTable(props: InvestmentTableProps) {
  return (
    <InvestmentTableBase
      {...props}
      fields={["amount", "currency", "notes"]}
    />
  );
}
