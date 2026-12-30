import type {
  BondSnapshotEntry,
  CashSnapshotEntry,
  GicSnapshotEntry,
  OptionsSnapshotEntry,
  SnapshotEntry,
  StockSnapshotEntry,
} from "../../../types/snapshot.js";
import type {
  InvestmentType,
  WorkspaceFiles,
} from "../../../types/workspace.js";

/** Resolves the connection and currency shared by a new investment entry. */
function resolveEntryContext(workspace: WorkspaceFiles, participantId: string) {
  const connection = workspace.accountConnections.find((candidate) =>
    workspace.accounts
      .find((account) => account.id === candidate.accountId)
      ?.owners.some((owner) => owner.participantId === participantId),
  ) ?? workspace.accountConnections[0];
  const account = workspace.accounts.find(
    (candidate) => candidate.id === connection?.accountId,
  );
  return {
    accountConnectionId: connection?.id ?? "",
    currency: account?.currency ?? workspace.workspace.baseCurrency,
  };
}

/** Creates a cash entry with only amount-specific fields. */
function createCashEntry(
  workspace: WorkspaceFiles,
  participantId: string,
): CashSnapshotEntry {
  return {
    id: crypto.randomUUID(),
    participantId,
    investmentType: "Cash",
    ...resolveEntryContext(workspace, participantId),
    amount: null,
    notes: "",
  };
}

/** Creates a stock entry with security, units, and price fields. */
function createStockEntry(
  workspace: WorkspaceFiles,
  participantId: string,
): StockSnapshotEntry {
  return {
    id: crypto.randomUUID(),
    participantId,
    investmentType: "Stock",
    ...resolveEntryContext(workspace, participantId),
    security: "",
    units: null,
    price: null,
    notes: "",
  };
}

/** Creates a GIC entry with security and amount fields. */
function createGicEntry(
  workspace: WorkspaceFiles,
  participantId: string,
): GicSnapshotEntry {
  return {
    id: crypto.randomUUID(),
    participantId,
    investmentType: "GIC",
    ...resolveEntryContext(workspace, participantId),
    security: "",
    amount: null,
    notes: "",
  };
}

/** Creates a bond entry with security and amount fields. */
function createBondEntry(
  workspace: WorkspaceFiles,
  participantId: string,
): BondSnapshotEntry {
  return {
    id: crypto.randomUUID(),
    participantId,
    investmentType: "Bond",
    ...resolveEntryContext(workspace, participantId),
    security: "",
    amount: null,
    notes: "",
  };
}

/** Creates an options entry with security, units, and price fields. */
function createOptionsEntry(
  workspace: WorkspaceFiles,
  participantId: string,
): OptionsSnapshotEntry {
  return {
    id: crypto.randomUUID(),
    participantId,
    investmentType: "Options",
    ...resolveEntryContext(workspace, participantId),
    security: "",
    units: null,
    price: null,
    notes: "",
  };
}

/** Creates the correctly shaped entry for the selected investment type. */
export function createInvestmentEntry(
  workspace: WorkspaceFiles,
  participantId: string,
  investmentType: InvestmentType,
): SnapshotEntry {
  switch (investmentType) {
    case "Cash":
      return createCashEntry(workspace, participantId);
    case "Stock":
      return createStockEntry(workspace, participantId);
    case "GIC":
      return createGicEntry(workspace, participantId);
    case "Bond":
      return createBondEntry(workspace, participantId);
    case "Options":
      return createOptionsEntry(workspace, participantId);
  }
}
