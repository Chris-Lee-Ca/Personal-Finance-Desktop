import type {
  CreateWorkspaceInput,
  WorkspaceFiles,
} from "../../types/workspace.ts";
import { createEmptyWorkspace } from "../schema/factory.ts";

/** Creates a validated Personal/Household workspace in memory. */
export function createWorkspace(
  input: CreateWorkspaceInput,
  existingWorkspaceNames: string[] = [],
): WorkspaceFiles {
  const name = input.name.trim();
  const baseCurrency = input.baseCurrency.trim().toUpperCase();

  if (!name) {
    throw new Error("Workspace name is required.");
  }

  if (
    existingWorkspaceNames.some(
      (existingName) =>
        existingName.trim().toLocaleLowerCase() === name.toLocaleLowerCase(),
    )
  ) {
    throw new Error(`A workspace named "${name}" already exists.`);
  }

  if (!/^[A-Z]{3}$/.test(baseCurrency)) {
    throw new Error("Base currency must be a three-letter code, such as CAD.");
  }

  return createEmptyWorkspace(name, baseCurrency);
}
