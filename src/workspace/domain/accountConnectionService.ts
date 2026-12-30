import type {
  AccountConnection,
  CreateAccountConnectionInput,
  WorkspaceFiles,
} from "../../types/workspace.ts";

/** Validates the account and institution IDs used by a connection. */
function validateConnectionInput(
  files: WorkspaceFiles,
  input: CreateAccountConnectionInput,
  connectionId?: string,
): CreateAccountConnectionInput {
  if (!files.accounts.some((account) => account.id === input.accountId)) {
    throw new Error("Select an existing account type.");
  }

  if (
    !files.institutions.some(
      (institution) => institution.id === input.institutionId,
    )
  ) {
    throw new Error("Select an existing institution.");
  }

  if (
    files.accountConnections.some(
      (connection) =>
        connection.id !== connectionId &&
        connection.accountId === input.accountId &&
        connection.institutionId === input.institutionId,
    )
  ) {
    throw new Error("This account type is already connected to that institution.");
  }

  return input;
}

/** Connects an account type to an institution. */
export function addAccountConnection(
  files: WorkspaceFiles,
  input: CreateAccountConnectionInput,
  connectionId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  const validInput = validateConnectionInput(files, input);
  const connection: AccountConnection = {
    id: connectionId,
    ...validInput,
    createdAt: now,
  };

  return {
    ...files,
    accountConnections: [...files.accountConnections, connection],
  };
}

/** Updates an account-to-institution connection without changing its ID. */
export function updateAccountConnection(
  files: WorkspaceFiles,
  connectionId: string,
  input: CreateAccountConnectionInput,
): WorkspaceFiles {
  if (!files.accountConnections.some((connection) => connection.id === connectionId)) {
    throw new Error("Account connection was not found.");
  }

  const validInput = validateConnectionInput(files, input, connectionId);
  return {
    ...files,
    accountConnections: files.accountConnections.map((connection) =>
      connection.id === connectionId
        ? { ...connection, ...validInput }
        : connection,
    ),
  };
}

/** Removes one account-to-institution connection. */
export function removeAccountConnection(
  files: WorkspaceFiles,
  connectionId: string,
): WorkspaceFiles {
  if (!files.accountConnections.some((connection) => connection.id === connectionId)) {
    throw new Error("Account connection was not found.");
  }

  return {
    ...files,
    accountConnections: files.accountConnections.filter(
      (connection) => connection.id !== connectionId,
    ),
  };
}
