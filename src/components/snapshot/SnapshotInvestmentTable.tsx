import type { InvestmentType } from "../../types/workspace.js";
import {
  BondTable,
  CashTable,
  GicTable,
  OptionsTable,
  StockTable,
} from "./investmentType/index.js";
import type { InvestmentTableProps } from "./investmentType/types.js";

/** Chooses the dedicated table component for the selected investment type. */
export function SnapshotInvestmentTable({
  investmentType,
  ...props
}: InvestmentTableProps) {
  switch (investmentType as InvestmentType) {
    case "Cash":
      return <CashTable {...props} investmentType="Cash" />;
    case "Stock":
      return <StockTable {...props} investmentType="Stock" />;
    case "GIC":
      return <GicTable {...props} investmentType="GIC" />;
    case "Bond":
      return <BondTable {...props} investmentType="Bond" />;
    case "Options":
      return <OptionsTable {...props} investmentType="Options" />;
  }
}
