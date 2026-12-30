import { useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TableCell from "@mui/material/TableCell";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ACCOUNT_TYPES } from "../../constants/accounts.js";
import { data as currencyData } from "currency-codes";
import {
  addAccount,
  removeAccount,
  updateAccount,
} from "../../workspace/index.js";
import type {
  Account,
  CreateAccountInput,
  WorkspaceFiles,
} from "../../types/workspace.js";
import { CrudTable } from "../CrudTable.js";

/** Provides the searchable currency options used by account creation. */
const ACCOUNT_CURRENCIES = currencyData
  .filter((currency) => currency.code.length === 3)
  .map((currency) => ({
    code: currency.code,
    name: currency.currency,
  }))
  .sort((left, right) => left.name.localeCompare(right.name));

/** Describes the values and callbacks used by the account editor. */
interface AccountEditorProps {
  account?: Account;
  workspace: WorkspaceFiles;
  onSubmit: (value: CreateAccountInput) => void;
  onCancel: () => void;
}

/** Renders account fields inside the shared record dialog. */
function AccountEditor({
  account,
  workspace,
  onSubmit,
  onCancel,
}: AccountEditorProps) {
  const [institutionId, setInstitutionId] = useState(
    account?.institutionId ?? workspace.institutions[0]?.id ?? "",
  );
  const [name, setName] = useState(account?.name ?? "");
  const [type, setType] = useState<CreateAccountInput["type"]>(
    account?.type ?? "savings",
  );
  const [currency, setCurrency] = useState(account?.currency ?? "CAD");
  const [participantIds, setParticipantIds] = useState<string[]>(
    account?.owners.map((owner) => owner.participantId) ??
      workspace.participants.map((participant) => participant.id),
  );

  return (
    <Stack spacing={2} sx={{ pt: 1 }}>
      <FormControl fullWidth>
        <InputLabel id="account-editor-institution">Institution</InputLabel>
        <Select
          label="Institution"
          labelId="account-editor-institution"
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
      <TextField
        autoFocus
        fullWidth
        label="Account name"
        onChange={(event) => setName(event.target.value)}
        required
        value={name}
      />
      <FormControl fullWidth>
        <InputLabel id="account-editor-type">Account type</InputLabel>
        <Select
          label="Account type"
          labelId="account-editor-type"
          onChange={(event) =>
            setType(event.target.value as CreateAccountInput["type"])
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
      <Autocomplete
        options={ACCOUNT_CURRENCIES}
        value={
          ACCOUNT_CURRENCIES.find((option) => option.code === currency) ?? null
        }
        onChange={(_, option) => {
          if (option) setCurrency(option.code);
        }}
        getOptionLabel={(option) => `${option.code} — ${option.name}`}
        renderInput={(params) => (
          <TextField {...params} label="Account currency" required />
        )}
      />
      <FormControl fullWidth>
        <InputLabel id="account-editor-owners">Account owners</InputLabel>
        <Select
          multiple
          label="Account owners"
          labelId="account-editor-owners"
          onChange={(event) =>
            setParticipantIds(
              typeof event.target.value === "string"
                ? event.target.value.split(",")
                : event.target.value,
            )
          }
          renderValue={(selected) =>
            selected
              .map(
                (participantId) =>
                  workspace.participants.find(
                    (participant) => participant.id === participantId,
                  )?.name ?? participantId,
              )
              .join(", ")
          }
          value={participantIds}
        >
          {workspace.participants.map((participant) => (
            <MenuItem key={participant.id} value={participant.id}>
              {participant.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button
          onClick={() =>
            onSubmit({
              institutionId,
              name,
              type,
              currency,
              participantIds,
            })
          }
          variant="contained"
        >
          Save
        </Button>
      </Stack>
    </Stack>
  );
}

/** Describes the account management page inputs. */
interface AccountManagementProps {
  workspace: WorkspaceFiles;
  error: string | null;
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Renders account CRUD behavior and its table. */
export function AccountManagement({
  workspace,
  error,
  onChange,
}: AccountManagementProps) {
  /** Adds or updates an account through the workspace service. */
  function handleSave(value: CreateAccountInput, editingId: string | null) {
    onChange(
      editingId
        ? updateAccount(workspace, editingId, value)
        : addAccount(workspace, value),
    );
  }

  /** Deletes selected accounts after shared confirmation. */
  function handleDelete(ids: string[]) {
    onChange(
      ids.reduce(
        (currentWorkspace, accountId) =>
          removeAccount(currentWorkspace, accountId),
        workspace,
      ),
    );
  }

  return (
    <Stack spacing={2}>
      <Typography component="h1" gutterBottom variant="h3">
        Accounts
      </Typography>
      <Typography color="text.secondary" variant="body1">
        Add accounts under the institutions you have registered.
      </Typography>
      <CrudTable<Account, CreateAccountInput>
        error={error}
        headers={["Name", "Institution", "Type", "Currency"]}
        onDelete={handleDelete}
        onSave={handleSave}
        renderCells={(account) => (
          <>
            <TableCell>{account.name}</TableCell>
            <TableCell>
              {workspace.institutions.find(
                (institution) => institution.id === account.institutionId,
              )?.name ?? "Unknown institution"}
            </TableCell>
            <TableCell>{account.type}</TableCell>
            <TableCell>{account.currency}</TableCell>
          </>
        )}
        renderEditor={(account, onSubmit, onCancel) => (
          <AccountEditor
            account={account}
            onCancel={onCancel}
            onSubmit={onSubmit}
            workspace={workspace}
          />
        )}
        rows={workspace.accounts}
        title="Accounts"
      />
    </Stack>
  );
}
