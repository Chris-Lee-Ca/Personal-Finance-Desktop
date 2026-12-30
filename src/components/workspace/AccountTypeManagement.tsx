import { useState } from "react";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TableCell from "@mui/material/TableCell";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ACCOUNT_TYPES } from "../../constants/accounts.ts";
import {
  addAccountType,
  removeAccountType,
  updateAccountType,
} from "../../workspace/index.ts";
import type {
  AccountTypeRecord,
  CreateAccountTypeInput,
  WorkspaceFiles,
} from "../../types/workspace.ts";
import { CrudTable } from "../CrudTable.tsx";

/** Describes the account type editor inputs. */
interface AccountTypeEditorProps {
  accountType?: AccountTypeRecord;
  onSubmit: (value: CreateAccountTypeInput) => void;
  onCancel: () => void;
}

/** Renders the name, registered type, and owner fields for an account type. */
function AccountTypeEditor({
  accountType,
  onSubmit,
  onCancel,
}: AccountTypeEditorProps) {
  const [name, setName] = useState(accountType?.name ?? "");
  const [type, setType] = useState<CreateAccountTypeInput["accountType"]>(
    accountType?.accountType ?? "RRSP",
  );

  return (
    <Stack spacing={2} sx={{ pt: 1 }}>
      <TextField
        autoFocus
        fullWidth
        label="Account type name"
        onChange={(event) => setName(event.target.value)}
        required
        value={name}
      />
      <FormControl fullWidth>
        <InputLabel id="account-type-editor-type">Account type</InputLabel>
        <Select
          label="Account type"
          labelId="account-type-editor-type"
          onChange={(event) =>
            setType(event.target.value as CreateAccountTypeInput["accountType"])
          }
          value={type}
        >
          {ACCOUNT_TYPES.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button
          onClick={() => onSubmit({ name, accountType: type })}
          variant="contained"
        >
          Save
        </Button>
      </Stack>
    </Stack>
  );
}

/** Describes the account type management page inputs. */
interface AccountTypeManagementProps {
  workspace: WorkspaceFiles;
  error: string | null;
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Renders the account type definition table. */
export function AccountTypeManagement({
  workspace,
  error,
  onChange,
}: AccountTypeManagementProps) {
  /** Adds or updates an account type through the workspace service. */
  function handleSave(value: CreateAccountTypeInput, editingId: string | null) {
    onChange(
      editingId
        ? updateAccountType(workspace, editingId, value)
        : addAccountType(workspace, value),
    );
  }

  /** Deletes selected account types after checking their dependent accounts. */
  function handleDelete(ids: string[]) {
    onChange(
      ids.reduce(
        (currentWorkspace, accountTypeId) =>
          removeAccountType(currentWorkspace, accountTypeId),
        workspace,
      ),
    );
  }

  return (
    <Stack spacing={2}>
      <Typography component="h2" variant="h5">
        Account types
      </Typography>
      <Typography color="text.secondary">
        Define names such as Retirement Savings before adding investments.
      </Typography>
      <CrudTable<AccountTypeRecord, CreateAccountTypeInput>
        error={error}
        headers={["Name", "Account type"]}
        onDelete={handleDelete}
        onSave={handleSave}
        renderCells={(accountType) => (
          <>
            <TableCell>{accountType.name}</TableCell>
            <TableCell>{accountType.accountType}</TableCell>
          </>
        )}
        renderEditor={(accountType, onSubmit, onCancel) => (
          <AccountTypeEditor
            accountType={accountType}
            onCancel={onCancel}
            onSubmit={onSubmit}
          />
        )}
        rows={workspace.accountTypes}
        title="Account types"
      />
    </Stack>
  );
}
