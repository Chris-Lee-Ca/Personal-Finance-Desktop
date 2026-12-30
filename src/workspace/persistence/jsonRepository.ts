import { join } from "node:path";
import { mkdir, open, readFile, rename } from "node:fs/promises";
import { CURRENT_SCHEMA_VERSION, WORKSPACE_DIRECTORY_SUFFIX } from "../../constants/workspace.ts";
import type { WorkspaceFiles } from "../../types/workspace.ts";

/** Maps each workspace document to its on-disk JSON filename. */
const JSON_FILES = {
  manifest: "manifest.json",
  workspace: "workspace.json",
  participants: "participants.json",
  institutions: "institutions.json",
  accountTypes: "account-types.json",
  accounts: "accounts.json",
  accountConnections: "account-connections.json",
  securities: "securities.json",
  holdings: "holdings.json",
  policies: "policies.json",
  snapshots: "snapshots.json",
} as const;

/** Returns the standard directory path for a named workspace. */
export function workspaceDirectory(parent: string, name: string): string {
  return join(parent, `${name}${WORKSPACE_DIRECTORY_SUFFIX}`);
}

/** Creates a workspace directory without replacing an existing workspace. */
export async function createWorkspace(
  directory: string,
  files: WorkspaceFiles,
): Promise<void> {
  try {
    await mkdir(directory);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      throw new Error(`A workspace already exists at ${directory}.`);
    }
    throw error;
  }

  await saveWorkspace(directory, files);
}

/** Writes every workspace document using atomic file replacement. */
export async function saveWorkspace(
  directory: string,
  files: WorkspaceFiles,
): Promise<void> {
  await mkdir(directory, { recursive: true });

  // Updates only the manifest timestamp while preserving the workspace data.
  const updatedFiles: WorkspaceFiles = {
    ...files,
    manifest: {
      ...files.manifest,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    },
  };

  for (const [key, fileName] of Object.entries(JSON_FILES) as Array<
    [keyof WorkspaceFiles, string]
  >) {
    await writeJsonAtomically(join(directory, fileName), updatedFiles[key]);
  }
}

/** Reads and validates every JSON document in an existing workspace. */
export async function openWorkspace(directory: string): Promise<WorkspaceFiles> {
  const entries = await Promise.all(
    Object.entries(JSON_FILES).map(async ([key, fileName]) => {
      try {
        return [
          key,
          JSON.parse(await readFile(join(directory, fileName), "utf8")) as unknown,
        ];
      } catch (error) {
        if (
          (key === "snapshots" ||
            key === "accountTypes" ||
            key === "accountConnections") &&
          (error as NodeJS.ErrnoException).code === "ENOENT"
        ) {
          return [key, []];
        }
        throw error;
      }
    }),
  );
  const files = Object.fromEntries(entries) as Partial<WorkspaceFiles>;

  if (
    !files.manifest ||
    files.manifest.schemaVersion !== CURRENT_SCHEMA_VERSION ||
    !files.workspace
  ) {
    throw new Error(
      `Unsupported or invalid workspace schema in ${directory}.`,
    );
  }

  return files as WorkspaceFiles;
}

/** Writes one JSON document through a temporary file and atomic rename. */
async function writeJsonAtomically(filePath: string, value: unknown): Promise<void> {
  // Uses a neighboring temporary file so a failed write cannot corrupt the original.
  const temporaryPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  // Keeps the file handle open until the data has been flushed to disk.
  const handle = await open(temporaryPath, "w");

  try {
    await handle.writeFile(`${JSON.stringify(value, null, 2)}\n`, "utf8");
    await handle.sync();
  } finally {
    await handle.close();
  }

  await rename(temporaryPath, filePath);
}
