import type {
  Account,
  CreateAccountInput,
  WorkspaceFiles,
} from "../../types/workspace.js";

/** Validates the account input shared by create and update operations. */
function validateAccountInput(
  files: WorkspaceFiles,
  input: CreateAccountInput,
  accountId?: string,
): CreateAccountInput {
  const name = input.name.trim();
  const currency = input.currency.trim().toUpperCase();

  if (!files.institutions.some((institution) => institution.id === input.institutionId)) {
    throw new Error("Select an existing institution before adding an account.");
  }

  if (!name) {
    throw new Error("Account name is required.");
  }

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new Error("Account currency must be a three-letter code.");
  }

  if (input.participantIds.length === 0) {
    throw new Error("Assign at least one household member to the account.");
  }

  const participantIds = new Set(
    files.participants.map((participant) => participant.id),
  );
  if (input.participantIds.some((participantId) => !participantIds.has(participantId))) {
    throw new Error("Every account owner must be a household member.");
  }

  if (
    files.accounts.some(
      (account) =>
        account.id !== accountId &&
        account.institutionId === input.institutionId &&
        account.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
    )
  ) {
    throw new Error(`An account named "${name}" already exists here.`);
  }

  return {
    ...input,
    name,
    currency,
  };
}

/** Adds an account under an existing institution with even initial ownership. */
export function addAccount(
  files: WorkspaceFiles,
  input: CreateAccountInput,
  accountId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  const validInput = validateAccountInput(files, input);
  const ownershipPercentage = 100 / validInput.participantIds.length;
  const account: Account = {
    id: accountId,
    institutionId: validInput.institutionId,
    name: validInput.name,
    type: validInput.type,
    currency: validInput.currency,
    owners: validInput.participantIds.map((participantId) => ({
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

/** Updates an account while keeping its ID stable for reports and snapshots. */
export function updateAccount(
  files: WorkspaceFiles,
  accountId: string,
  input: CreateAccountInput,
): WorkspaceFiles {
  const account = files.accounts.find((candidate) => candidate.id === accountId);
  if (!account) {
    throw new Error("Account was not found.");
  }

  const validInput = validateAccountInput(files, input, accountId);
  const ownershipPercentage = 100 / validInput.participantIds.length;

  return {
    ...files,
    accounts: files.accounts.map((candidate) =>
      candidate.id === accountId
        ? {
            ...candidate,
            institutionId: validInput.institutionId,
            name: validInput.name,
            type: validInput.type,
            currency: validInput.currency,
            owners: validInput.participantIds.map((participantId) => ({
              participantId,
              ownershipPercentage,
            })),
          }
        : candidate,
    ),
  };
}

/** Removes an account from its institution. */
export function removeAccount(
  files: WorkspaceFiles,
  accountId: string,
): WorkspaceFiles {
  if (!files.accounts.some((account) => account.id === accountId)) {
    throw new Error("Account was not found.");
  }

  return {
    ...files,
    accounts: files.accounts.filter((account) => account.id !== accountId),
  };
}
