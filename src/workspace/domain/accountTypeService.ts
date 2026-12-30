import type {
  AccountTypeRecord,
  CreateAccountTypeInput,
  WorkspaceFiles,
} from "../../types/workspace.ts";

/** Validates the name and household owners for an account type. */
function validateAccountTypeInput(
  files: WorkspaceFiles,
  input: CreateAccountTypeInput,
  accountTypeId?: string,
): CreateAccountTypeInput {
  const name = input.name.trim();
  if (!name) {
    throw new Error("Account type name is required.");
  }

  if (
    files.accountTypes.some(
      (accountType) =>
        accountType.id !== accountTypeId &&
        accountType.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
    )
  ) {
    throw new Error(`An account type named "${name}" already exists.`);
  }

  return { ...input, name };
}

/** Adds a named account type with even participant ownership. */
export function addAccountType(
  files: WorkspaceFiles,
  input: CreateAccountTypeInput,
  accountTypeId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  const validInput = validateAccountTypeInput(files, input);
  const accountType: AccountTypeRecord = {
    id: accountTypeId,
    name: validInput.name,
    accountType: validInput.accountType,
    createdAt: now,
  };

  return {
    ...files,
    accountTypes: [...files.accountTypes, accountType],
  };
}

/** Updates an account type while preserving its ID and creation timestamp. */
export function updateAccountType(
  files: WorkspaceFiles,
  accountTypeId: string,
  input: CreateAccountTypeInput,
): WorkspaceFiles {
  if (!files.accountTypes.some((accountType) => accountType.id === accountTypeId)) {
    throw new Error("Account type was not found.");
  }

  const validInput = validateAccountTypeInput(files, input, accountTypeId);
  return {
    ...files,
    accountTypes: files.accountTypes.map((accountType) =>
      accountType.id === accountTypeId
        ? {
            ...accountType,
            name: validInput.name,
            accountType: validInput.accountType,
          }
        : accountType,
    ),
  };
}

/** Removes an account type only when no account still uses it. */
export function removeAccountType(
  files: WorkspaceFiles,
  accountTypeId: string,
): WorkspaceFiles {
  if (!files.accountTypes.some((accountType) => accountType.id === accountTypeId)) {
    throw new Error("Account type was not found.");
  }

  if (files.accounts.some((account) => account.accountTypeId === accountTypeId)) {
    throw new Error("Remove this account type's accounts first.");
  }

  return {
    ...files,
    accountTypes: files.accountTypes.filter(
      (accountType) => accountType.id !== accountTypeId,
    ),
  };
}
