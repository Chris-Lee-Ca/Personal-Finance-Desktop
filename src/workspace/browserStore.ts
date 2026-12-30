import type { WorkspaceFiles } from "../types/workspace.js";

/** Identifies the browser storage entry used by the development workspace adapter. */
const WORKSPACE_STORAGE_KEY = "personal-finance.workspace";

/** Reads the saved workspace document set from browser storage. */
export function loadStoredWorkspace(): WorkspaceFiles | null {
  const serializedWorkspace = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);

  if (!serializedWorkspace) {
    return null;
  }

  return JSON.parse(serializedWorkspace) as WorkspaceFiles;
}

/** Saves the workspace document set until the native Rust repository is connected. */
export function saveStoredWorkspace(workspace: WorkspaceFiles): void {
  window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
}
