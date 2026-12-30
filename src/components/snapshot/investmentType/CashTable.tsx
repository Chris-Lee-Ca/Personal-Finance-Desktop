import { InvestmentTableBase } from "./InvestmentTableBase.tsx";
import type { InvestmentTableProps } from "./types.ts";

/** Renders cash entries with amount, currency, and notes fields. */
export function CashTable(props: InvestmentTableProps) {
  return (
    <InvestmentTableBase
      {...props}
      fields={["amount", "currency", "notes"]}
    />
  );
}
