import { InvestmentTableBase } from "./InvestmentTableBase.tsx";
import type { InvestmentTableProps } from "./types.ts";

/** Renders stock entries with security, units, price, currency, and notes. */
export function StockTable(props: InvestmentTableProps) {
  return (
    <InvestmentTableBase
      {...props}
      fields={["security", "units", "price", "currency", "notes"]}
    />
  );
}
