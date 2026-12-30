import { InvestmentTableBase } from "./InvestmentTableBase.js";
import type { InvestmentTableProps } from "./types.js";

/** Renders options entries with security, units, price, currency, and notes. */
export function OptionsTable(props: InvestmentTableProps) {
  return (
    <InvestmentTableBase
      {...props}
      fields={["security", "units", "price", "currency", "notes"]}
    />
  );
}
