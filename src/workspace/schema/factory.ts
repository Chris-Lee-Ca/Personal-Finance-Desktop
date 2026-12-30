import { CURRENT_SCHEMA_VERSION } from "../../constants/workspace.js";
import type {
  WorkspaceFiles,
  WorkspaceManifest,
} from "../../types/workspace.js";

/** Builds the empty JSON document set used for a new workspace. */
export function createEmptyWorkspace(
  name: string,
  baseCurrency: string,
  workspaceId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  // Stores creation metadata once so every new document uses the same timestamp.
  const manifest: WorkspaceManifest = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    workspaceId,
    profile: "personal-household",
    createdAt: now,
    updatedAt: now,
  };

  return {
    manifest,
    workspace: {
      id: workspaceId,
      name,
      profile: "personal-household",
      baseCurrency,
    },
    participants: [],
    institutions: [],
    accountTypes: [],
    accounts: [],
    accountConnections: [],
    securities: [],
    holdings: [],
    policies: [],
    snapshots: [],
  };
}
