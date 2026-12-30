import type { InvestmentType } from "../../types/workspace.ts";

/** Identifies the two ways users can organize snapshot values. */
export type SnapshotViewMode = "participant" | "accountType";

/** Identifies the columns available in a snapshot table. */
export type SnapshotTableColumn =
  | "institution"
  | "account"
  | "participant"
  | "investmentType"
  | "security"
  | "units"
  | "price"
  | "amount"
  | "currency"
  | "notes"
  | "actions";

/** Returns the table columns required by the selected snapshot view. */
export function getSnapshotTableColumns(
  viewMode: SnapshotViewMode,
): SnapshotTableColumn[] {
  const sharedColumns: SnapshotTableColumn[] = [
    "institution",
    "investmentType",
    "security",
    "units",
    "price",
    "amount",
    "currency",
    "notes",
    "actions",
  ];

  return viewMode === "participant"
    ? ["institution", "account", ...sharedColumns.slice(1)]
    : ["institution", "participant", ...sharedColumns.slice(1)];
}

/** Returns the editable fields shown for one investment type table. */
export function getInvestmentFields(investmentType: InvestmentType): Array<
  "security" | "units" | "price" | "amount" | "currency" | "notes"
> {
  switch (investmentType) {
    case "Cash":
      return ["amount", "currency", "notes"];
    case "Stock":
    case "Options":
      return ["security", "units", "price", "currency", "notes"];
    case "GIC":
    case "Bond":
      return ["security", "amount", "currency", "notes"];
  }
}
