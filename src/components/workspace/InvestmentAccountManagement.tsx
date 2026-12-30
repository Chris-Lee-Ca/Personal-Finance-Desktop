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
import { INVESTMENT_TYPES } from "../../constants/accounts.ts";
import { data as currencyData } from "currency-codes";
import {
  addAccount,
  removeAccount,
  updateAccount,
} from "../../workspace/index.ts";
import type {
  Account,
  CreateAccountInput,
  WorkspaceFiles,
} from "../../types/workspace.ts";
import { CrudTable } from "../CrudTable.tsx";

/** Provides searchable currency choices for investment account creation. */
const ACCOUNT_CURRENCIES = currencyData
  .filter((currency) => currency.code.length === 3)
  .map((currency) => ({
    code: currency.code,
    name: currency.currency,
  }))
  .sort((left, right) => left.name.localeCompare(right.name));

/** Describes the investment account editor inputs. */
interface InvestmentAccountEditorProps {
  account?: Account;
  workspace: WorkspaceFiles;
  onSubmit: (value: CreateAccountInput) => void;
  onCancel: () => void;
}

/** Renders the account type, investment type, and currency fields. */
function InvestmentAccountEditor({
  account,
  workspace,
  onSubmit,
  onCancel,
}: InvestmentAccountEditorProps) {
  const [accountTypeId, setAccountTypeId] = useState(
    account?.accountTypeId ?? workspace.accountTypes[0]?.id ?? "",
  );
  const [investmentType, setInvestmentType] = useState<
    CreateAccountInput["investmentType"]
  >(account?.investmentType ?? "Cash");
  const [currency, setCurrency] = useState(account?.currency ?? "CAD");
  const [participantIds, setParticipantIds] = useState<string[]>(
    account?.owners.map((owner) => owner.participantId) ??
      workspace.participants.map((participant) => participant.id),
  );

  return (
    <Stack spacing={2} sx={{ pt: 1 }}>
      <FormControl fullWidth>
        <InputLabel id="investment-account-editor-type">
          Account type
        </InputLabel>
        <Select
          label="Account type"
          labelId="investment-account-editor-type"
          onChange={(event) => setAccountTypeId(event.target.value)}
          value={accountTypeId}
        >
          {workspace.accountTypes.map((option) => (
            <MenuItem key={option.id} value={option.id}>
              {option.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl fullWidth>
        <InputLabel id="investment-account-editor-investment">
          Investment type
        </InputLabel>
        <Select
          label="Investment type"
          labelId="investment-account-editor-investment"
          onChange={(event) =>
            setInvestmentType(
              event.target.value as CreateAccountInput["investmentType"],
            )
          }
          value={investmentType}
        >
          {INVESTMENT_TYPES.map((option) => (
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
          <TextField {...params} label="Currency" required />
        )}
      />
      <FormControl fullWidth>
        <InputLabel id="investment-account-editor-owners">
          Account owners
        </InputLabel>
        <Select
          multiple
          label="Account owners"
          labelId="investment-account-editor-owners"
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
              accountTypeId,
              investmentType,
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

/** Describes the investment account management page inputs. */
interface InvestmentAccountManagementProps {
  workspace: WorkspaceFiles;
  error: string | null;
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Renders the account table beneath the account type definitions. */
export function InvestmentAccountManagement({
  workspace,
  error,
  onChange,
}: InvestmentAccountManagementProps) {
  /** Adds or updates an investment account through the workspace service. */
  function handleSave(value: CreateAccountInput, editingId: string | null) {
    onChange(
      editingId
        ? updateAccount(workspace, editingId, value)
        : addAccount(workspace, value),
    );
  }

  /** Deletes selected investment accounts after connection validation. */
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
      <Typography component="h2" variant="h5">
        Accounts
      </Typography>
      <Typography color="text.secondary">
        Add the investment and currency records under each account type.
      </Typography>
      <CrudTable<Account, CreateAccountInput>
        error={error}
        headers={["Account type", "Investment type", "Currency"]}
        onDelete={handleDelete}
        onSave={handleSave}
        renderCells={(account) => (
          <>
            <TableCell>
              {workspace.accountTypes.find(
                (accountType) => accountType.id === account.accountTypeId,
              )?.name ?? "Unknown account type"}
            </TableCell>
            <TableCell>{account.investmentType}</TableCell>
            <TableCell>{account.currency}</TableCell>
          </>
        )}
        renderEditor={(account, onSubmit, onCancel) => (
          <InvestmentAccountEditor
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
