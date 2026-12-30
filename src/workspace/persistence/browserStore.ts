import type { WorkspaceFiles } from "../../types/workspace.js";
import { invoke } from "@tauri-apps/api/core";

declare global {
  interface Window {
    __TAURI_INTERNALS__?: unknown;
  }
}

/** Identifies the browser storage entry used by the development workspace adapter. */
const WORKSPACE_STORAGE_KEY = "personal-finance.workspace";

/** Returns whether the app is running inside the native Tauri shell. */
function isTauriRuntime(): boolean {
  return Boolean(window.__TAURI_INTERNALS__);
}

/** Reads the saved workspace document set from Tauri or browser storage. */
export async function loadStoredWorkspace(): Promise<WorkspaceFiles | null> {
  if (isTauriRuntime()) {
    return invoke<WorkspaceFiles | null>("load_workspace");
  }

  const serializedWorkspace = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);

  if (!serializedWorkspace) {
    return null;
  }

  return JSON.parse(serializedWorkspace) as WorkspaceFiles;
}

/** Saves the workspace as repo-local JSON in Tauri or browser storage in Vite. */
export async function saveStoredWorkspace(workspace: WorkspaceFiles): Promise<void> {
  if (isTauriRuntime()) {
    await invoke("save_workspace", { workspace });
    return;
  }

  window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
}
