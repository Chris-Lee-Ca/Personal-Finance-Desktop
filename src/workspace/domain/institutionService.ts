import type {
  CreateInstitutionInput,
  Institution,
  WorkspaceFiles,
} from "../../types/workspace.ts";

/** Registers an institution with a unique name. */
export function addInstitution(
  files: WorkspaceFiles,
  input: CreateInstitutionInput,
  institutionId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  const institutionName = input.name.trim();

  if (!institutionName) {
    throw new Error("Institution name is required.");
  }

  if (
    files.institutions.some(
      (institution) =>
        institution.name.toLocaleLowerCase() ===
        institutionName.toLocaleLowerCase(),
    )
  ) {
    throw new Error(`An institution named "${institutionName}" already exists.`);
  }

  const institution: Institution = {
    id: institutionId,
    name: institutionName,
    type: input.type,
    createdAt: now,
  };

  return {
    ...files,
    institutions: [...files.institutions, institution],
  };
}

/** Updates an institution while keeping its ID stable for existing references. */
export function updateInstitution(
  files: WorkspaceFiles,
  institutionId: string,
  input: CreateInstitutionInput,
): WorkspaceFiles {
  const institutionName = input.name.trim();
  const institution = files.institutions.find(
    (candidate) => candidate.id === institutionId,
  );

  if (!institution) {
    throw new Error("Institution was not found.");
  }

  if (!institutionName) {
    throw new Error("Institution name is required.");
  }

  if (
    files.institutions.some(
      (candidate) =>
        candidate.id !== institutionId &&
        candidate.name.toLocaleLowerCase() ===
          institutionName.toLocaleLowerCase(),
    )
  ) {
    throw new Error(`An institution named "${institutionName}" already exists.`);
  }

  return {
    ...files,
    institutions: files.institutions.map((candidate) =>
      candidate.id === institutionId
        ? { ...candidate, name: institutionName, type: input.type }
        : candidate,
    ),
  };
}

/** Removes an institution only when no account connection still references it. */
export function removeInstitution(
  files: WorkspaceFiles,
  institutionId: string,
): WorkspaceFiles {
  if (!files.institutions.some((institution) => institution.id === institutionId)) {
    throw new Error("Institution was not found.");
  }

  if (
    files.accountConnections.some(
      (connection) => connection.institutionId === institutionId,
    )
  ) {
    throw new Error("Remove the institution's account connections first.");
  }

  return {
    ...files,
    institutions: files.institutions.filter(
      (institution) => institution.id !== institutionId,
    ),
  };
}
