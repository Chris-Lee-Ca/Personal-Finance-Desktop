import type {
  SnapshotEntry,
  SnapshotEntryField,
} from "../../../types/snapshot.ts";
import type {
  InvestmentType,
  WorkspaceFiles,
} from "../../../types/workspace.ts";
import type { SnapshotViewMode } from "../snapshotView.ts";

/** Lists the editable fields supported by an investment table. */
export type InvestmentTableField =
  | "security"
  | "units"
  | "price"
  | "amount"
  | "currency"
  | "notes";

/** Describes the shared inputs used by every investment type table. */
export interface InvestmentTableProps {
  entries: SnapshotEntry[];
  investmentType: InvestmentType;
  viewMode: SnapshotViewMode;
  workspace: WorkspaceFiles;
  onChange: (
    entryId: string,
    field: SnapshotEntryField,
    value: string | number | null,
  ) => void;
  onRemove: (entryId: string) => void;
}
