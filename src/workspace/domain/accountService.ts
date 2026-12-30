import type {
  Account,
  CreateAccountInput,
  WorkspaceFiles,
} from "../../types/workspace.ts";

/** Validates the investment details shared by account create and update. */
function validateAccountInput(
  files: WorkspaceFiles,
  input: CreateAccountInput,
  accountId?: string,
): CreateAccountInput {
  const currency = input.currency.trim().toUpperCase();

  if (!files.accountTypes.some((accountType) => accountType.id === input.accountTypeId)) {
    throw new Error("Select an existing account type.");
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
  if (input.participantIds.some((id) => !participantIds.has(id))) {
    throw new Error("Every account owner must be a household member.");
  }

  if (
    files.accounts.some(
      (account) =>
        account.id !== accountId &&
        account.accountTypeId === input.accountTypeId &&
        account.investmentType === input.investmentType &&
        account.currency === currency,
    )
  ) {
    throw new Error("This account already exists under the account type.");
  }

  return { ...input, currency };
}

/** Adds an investment account under an existing account type. */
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
    accountTypeId: validInput.accountTypeId,
    investmentType: validInput.investmentType,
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

/** Updates an investment account while preserving its ID. */
export function updateAccount(
  files: WorkspaceFiles,
  accountId: string,
  input: CreateAccountInput,
): WorkspaceFiles {
  if (!files.accounts.some((account) => account.id === accountId)) {
    throw new Error("Account was not found.");
  }

  const validInput = validateAccountInput(files, input, accountId);
  const ownershipPercentage = 100 / validInput.participantIds.length;
  return {
    ...files,
    accounts: files.accounts.map((account) =>
      account.id === accountId
        ? {
            ...account,
            accountTypeId: validInput.accountTypeId,
            investmentType: validInput.investmentType,
            currency: validInput.currency,
            owners: validInput.participantIds.map((participantId) => ({
              participantId,
              ownershipPercentage,
            })),
          }
        : account,
    ),
  };
}

/** Removes an account only when no institution connection uses it. */
export function removeAccount(
  files: WorkspaceFiles,
  accountId: string,
): WorkspaceFiles {
  if (!files.accounts.some((account) => account.id === accountId)) {
    throw new Error("Account was not found.");
  }

  if (files.accountConnections.some((connection) => connection.accountId === accountId)) {
    throw new Error("Remove this account's institution connections first.");
  }

  return {
    ...files,
    accounts: files.accounts.filter((account) => account.id !== accountId),
  };
}
