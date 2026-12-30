import { useState } from "react";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TableCell from "@mui/material/TableCell";
import Typography from "@mui/material/Typography";
import {
  addAccountConnection,
  removeAccountConnection,
  updateAccountConnection,
} from "../../workspace/index.ts";
import type {
  AccountConnection,
  CreateAccountConnectionInput,
  WorkspaceFiles,
} from "../../types/workspace.ts";
import { CrudTable } from "../CrudTable.tsx";

/** Describes the account connection editor inputs. */
interface AccountConnectionEditorProps {
  connection?: AccountConnection;
  workspace: WorkspaceFiles;
  onSubmit: (value: CreateAccountConnectionInput) => void;
  onCancel: () => void;
}

/** Renders the selectors used to connect an account type to an institution. */
function AccountConnectionEditor({
  connection,
  workspace,
  onSubmit,
  onCancel,
}: AccountConnectionEditorProps) {
  const [accountId, setAccountId] = useState(
    connection?.accountId ?? workspace.accounts[0]?.id ?? "",
  );
  const [institutionId, setInstitutionId] = useState(
    connection?.institutionId ?? workspace.institutions[0]?.id ?? "",
  );

  return (
    <Stack spacing={2} sx={{ pt: 1 }}>
      <FormControl fullWidth>
        <InputLabel id="connection-editor-account">Account type</InputLabel>
        <Select
          label="Account type"
          labelId="connection-editor-account"
          onChange={(event) => setAccountId(event.target.value)}
          value={accountId}
        >
          {workspace.accounts.map((account) => (
            <MenuItem key={account.id} value={account.id}>
              {workspace.accountTypes.find(
                (accountType) => accountType.id === account.accountTypeId,
              )?.name ?? "Unknown account type"}{" "}
              · {account.investmentType} · {account.currency}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl fullWidth>
        <InputLabel id="connection-editor-institution">
          Institution
        </InputLabel>
        <Select
          label="Institution"
          labelId="connection-editor-institution"
          onChange={(event) => setInstitutionId(event.target.value)}
          value={institutionId}
        >
          {workspace.institutions.map((institution) => (
            <MenuItem key={institution.id} value={institution.id}>
              {institution.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button
          onClick={() => onSubmit({ accountId, institutionId })}
          variant="contained"
        >
          Save
        </Button>
      </Stack>
    </Stack>
  );
}

/** Describes the account connection management page inputs. */
interface AccountConnectionManagementProps {
  workspace: WorkspaceFiles;
  error: string | null;
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Renders the account type and institution bridge table. */
export function AccountConnectionManagement({
  workspace,
  error,
  onChange,
}: AccountConnectionManagementProps) {
  /** Adds or updates a bridge record through the workspace service. */
  function handleSave(
    value: CreateAccountConnectionInput,
    editingId: string | null,
  ) {
    onChange(
      editingId
        ? updateAccountConnection(workspace, editingId, value)
        : addAccountConnection(workspace, value),
    );
  }

  /** Deletes selected bridge records after confirmation. */
  function handleDelete(ids: string[]) {
    onChange(
      ids.reduce(
        (currentWorkspace, connectionId) =>
          removeAccountConnection(currentWorkspace, connectionId),
        workspace,
      ),
    );
  }

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5">
        Account connections
      </Typography>
      <Typography color="text.secondary">
        Connect an account type to each institution where it exists.
      </Typography>
      <CrudTable<AccountConnection, CreateAccountConnectionInput>
        error={error}
        headers={["Account type", "Investment type", "Institution"]}
        onDelete={handleDelete}
        onSave={handleSave}
        renderCells={(connection) => {
          const account = workspace.accounts.find(
            (candidate) => candidate.id === connection.accountId,
          );
          const accountType = workspace.accountTypes.find(
            (candidate) => candidate.id === account?.accountTypeId,
          );
          return (
            <>
              <TableCell>
                {accountType?.name ?? "Unknown account type"}
              </TableCell>
              <TableCell>{account?.investmentType ?? "Unknown"}</TableCell>
              <TableCell>
                {workspace.institutions.find(
                  (institution) =>
                    institution.id === connection.institutionId,
                )?.name ?? "Unknown institution"}
              </TableCell>
            </>
          );
        }}
        renderEditor={(connection, onSubmit, onCancel) => (
          <AccountConnectionEditor
            connection={connection}
            onCancel={onCancel}
            onSubmit={onSubmit}
            workspace={workspace}
          />
        )}
        rows={workspace.accountConnections}
        title="Account connections"
      />
    </Stack>
  );
}
