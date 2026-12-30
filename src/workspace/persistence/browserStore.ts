import { invoke } from "@tauri-apps/api/core";
import type { SnapshotEntry } from "../../types/snapshot.ts";
import type {
  Account,
  AccountConnection,
  AccountOwner,
  AccountTypeRecord,
  WorkspaceFiles,
} from "../../types/workspace.ts";

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

/** Returns whether the app is running inside the native Tauri shell. */
function isTauriRuntime(): boolean {
  return Boolean(window.__TAURI_INTERNALS__);
}

/** Converts the previous combined account format to the three-table model. */
function normalizeWorkspace(workspace: WorkspaceFiles): WorkspaceFiles {
  const rawAccounts = workspace.accounts as Array<
    Account & {
      institutionId?: string;
      name?: string;
      type?: string;
      accountType?: string;
      owners?: AccountOwner[];
    }
  >;
  const legacyAccounts = rawAccounts.some(
    (account) => account.institutionId !== undefined || account.name !== undefined,
  );
  const generatedAccountTypes: AccountTypeRecord[] = [];
  const legacyConnections: AccountConnection[] = [];

  const accounts = rawAccounts.map((account) => {
    if (!legacyAccounts) return account;

    const accountTypeId = account.id;
    generatedAccountTypes.push({
      id: accountTypeId,
      name: account.name ?? "Account type",
      accountType:
        account.accountType === "custom" || account.accountType === undefined
          ? "Other"
          : (account.accountType.toUpperCase() as AccountTypeRecord["accountType"]),
      createdAt: account.createdAt,
    });
    if (account.institutionId) {
      legacyConnections.push({
        id: crypto.randomUUID(),
        accountId: account.id,
        institutionId: account.institutionId,
        createdAt: account.createdAt,
      });
    }

    return {
      id: account.id,
      accountTypeId,
      investmentType:
        account.investmentType ??
        (account.type === "investment" ? "Stock" : "Cash"),
      currency: account.currency,
      owners: account.owners ?? [],
      createdAt: account.createdAt,
    };
  });
  const accountConnections = [
    ...(workspace.accountConnections ?? []),
    ...legacyConnections,
  ];
  const accountTypes = legacyAccounts
    ? generatedAccountTypes
    : workspace.accountTypes ?? [];

  return {
    ...workspace,
    institutions: workspace.institutions.map((institution) => ({
      ...institution,
      type:
        String(institution.type).toLowerCase() === "bank"
          ? "Bank"
          : String(institution.type).toLowerCase() === "brokerage"
            ? "Brokerage"
            : String(institution.type).toLowerCase() === "insurer"
              ? "Insurer"
              : String(institution.type).toLowerCase() === "lender"
                ? "Lender"
                : institution.type,
    })),
    accountTypes,
    accounts,
    accountConnections,
    snapshots: (workspace.snapshots ?? []).map((snapshot) => ({
      ...snapshot,
      entries: snapshot.entries.map((entry) => {
        const legacyEntry = entry as typeof entry & { accountId?: string };
        return {
          ...legacyEntry,
          accountConnectionId:
            entry.accountConnectionId ??
            accountConnections.find(
              (connection) => connection.accountId === legacyEntry.accountId,
            )?.id ??
            "",
          investmentType:
            entry.investmentType === undefined
              ? "Cash"
              : (entry.investmentType.toUpperCase() as Account["investmentType"]),
        } as SnapshotEntry;
      }),
    })),
  };
}

/** Reads the saved workspace document set from Tauri or the Vite JSON adapter. */
export async function loadStoredWorkspace(): Promise<WorkspaceFiles | null> {
  if (isTauriRuntime()) {
    const workspace = await invoke<WorkspaceFiles | null>("load_workspace");
    return workspace ? normalizeWorkspace(workspace) : null;
  }

  const response = await fetch("/api/workspace");
  if (!response.ok) {
    throw new Error(`Unable to load workspace data (${response.status}).`);
  }

  const workspace = (await response.json()) as WorkspaceFiles | null;
  return workspace ? normalizeWorkspace(workspace) : null;
}

/** Saves the workspace as repo-local JSON in Tauri or through Vite in development. */
export async function saveStoredWorkspace(workspace: WorkspaceFiles): Promise<void> {
  if (isTauriRuntime()) {
    await invoke("save_workspace", { workspace });
    return;
  }

  const response = await fetch("/api/workspace", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(workspace, null, 2),
  });
  if (!response.ok) {
    throw new Error(`Unable to save workspace data (${response.status}).`);
  }
}
