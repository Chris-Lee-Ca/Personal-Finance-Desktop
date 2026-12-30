import type {
  Account,
  CreateAccountInput,
  CreateInstitutionInput,
  Institution,
  Participant,
  WorkspaceFiles,
} from "../types/workspace.js";
import type { CreateWorkspaceInput } from "../types/workspace.js";
import { createEmptyWorkspace } from "./schema.js";

/** Creates a validated Personal/Household workspace in memory. */
export function createWorkspace(
  input: CreateWorkspaceInput,
  existingWorkspaceNames: string[] = [],
): WorkspaceFiles {
  // Normalizes the values before validation and storage.
  const name = input.name.trim();
  const baseCurrency = input.baseCurrency.trim().toUpperCase();

  if (name.length === 0) {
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

/** Registers an institution with a unique name. */
export function addInstitution(
  files: WorkspaceFiles,
  input: CreateInstitutionInput,
  institutionId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  const institutionName = input.name.trim();

  if (institutionName.length === 0) {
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

  // Creates the institution record before any account can reference it.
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

/** Registers an account under an existing institution. */
export function addAccount(
  files: WorkspaceFiles,
  input: CreateAccountInput,
  accountId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  const accountName = input.name.trim();
  const currency = input.currency.trim().toUpperCase();
  const institutionExists = files.institutions.some(
    (institution) => institution.id === input.institutionId,
  );

  if (!institutionExists) {
    throw new Error("Select an existing institution before adding an account.");
  }

  if (accountName.length === 0) {
    throw new Error("Account name is required.");
  }

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new Error("Account currency must be a three-letter code.");
  }

  if (input.participantIds.length === 0) {
    throw new Error("Assign at least one household member to the account.");
  }

  const participantIds = new Set(files.participants.map((participant) => participant.id));
  if (input.participantIds.some((participantId) => !participantIds.has(participantId))) {
    throw new Error("Every account owner must be a household member.");
  }

  if (
    files.accounts.some(
      (account) =>
        account.institutionId === input.institutionId &&
        account.name.toLocaleLowerCase() === accountName.toLocaleLowerCase(),
    )
  ) {
    throw new Error(`An account named "${accountName}" already exists here.`);
  }

  // Splits ownership evenly until a detailed ownership editor is added.
  const ownershipPercentage = 100 / input.participantIds.length;
  const account: Account = {
    id: accountId,
    institutionId: input.institutionId,
    name: accountName,
    type: input.type,
    currency,
    owners: input.participantIds.map((participantId) => ({
      participantId,
      ownershipPercentage,
    })),
    createdAt: now,
  };

  return {
    ...files,
    accounts: [...files.accounts, account],
  };
}

/** Adds a uniquely named household participant to a workspace. */
export function addParticipant(
  files: WorkspaceFiles,
  name: string,
  participantId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  const participantName = name.trim();

  if (participantName.length === 0) {
    throw new Error("Participant name is required.");
  }

  // Checks names case-insensitively so "Chris" and "chris" cannot coexist.
  const duplicateParticipant = files.participants.some(
    (participant) =>
      participant.name.trim().toLocaleLowerCase() ===
      participantName.toLocaleLowerCase(),
  );

  if (duplicateParticipant) {
    throw new Error(`A participant named "${participantName}" already exists.`);
  }

  // Creates the participant record that will be stored in the workspace.
  const participant: Participant = {
    id: participantId,
    name: participantName,
    createdAt: now,
  };

  return {
    ...files,
    participants: [...files.participants, participant],
  };
}

/** Removes one participant from a workspace by ID. */
export function removeParticipant(
  files: WorkspaceFiles,
  participantId: string,
): WorkspaceFiles {
  return {
    ...files,
    participants: files.participants.filter(
      (participant) => participant.id !== participantId,
    ),
  };
}
