import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createEmptyWorkspace } from "../src/workspace/schema/factory.ts";
import {
  createWorkspace as createWorkspaceOnDisk,
  openWorkspace,
  saveWorkspace,
  workspaceDirectory,
} from "../src/workspace/persistence/jsonRepository.ts";

test("creates and reopens the versioned workspace file set", async () => {
  const parent = await mkdtemp(join(tmpdir(), "personal-finance-"));
  const directory = workspaceDirectory(parent, "Household");
  const files = createEmptyWorkspace("Household", "CAD", "workspace-1");

  await saveWorkspace(directory, files);
  const reopened = await openWorkspace(directory);

  assert.equal(reopened.manifest.workspaceId, "workspace-1");
  assert.equal(reopened.workspace.baseCurrency, "CAD");
  assert.deepEqual(reopened.accounts, []);
  assert.match(await readFile(join(directory, "workspace.json"), "utf8"), /Household/);
});

test("rejects an unsupported schema version", async () => {
  const parent = await mkdtemp(join(tmpdir(), "personal-finance-"));
  const directory = workspaceDirectory(parent, "Broken");
  const files = createEmptyWorkspace("Broken", "CAD", "workspace-2");

  await saveWorkspace(directory, files);
  const manifestPath = join(directory, "manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as {
    schemaVersion: number;
  };
  manifest.schemaVersion = 999;
  await import("node:fs/promises").then(({ writeFile }) =>
    writeFile(manifestPath, JSON.stringify(manifest)),
  );

  await assert.rejects(openWorkspace(directory), /Unsupported or invalid workspace schema/);
});

test("does not overwrite an existing workspace directory", async () => {
  const parent = await mkdtemp(join(tmpdir(), "personal-finance-"));
  const directory = workspaceDirectory(parent, "Household");
  const files = createEmptyWorkspace("Household", "CAD", "workspace-3");

  await createWorkspaceOnDisk(directory, files);
  await assert.rejects(
    createWorkspaceOnDisk(directory, files),
    /workspace already exists/,
  );
});
