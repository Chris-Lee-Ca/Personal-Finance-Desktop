import { useState, type SyntheticEvent } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import Select, { type SelectChangeEvent } from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { ACCOUNT_TYPES, INSTITUTION_TYPES } from "../../constants/accounts.js";
import { data as currencyData } from "currency-codes";
import {
  addAccount,
  addInstitution,
} from "../../workspace/service.js";
import type {
  CreateAccountInput,
  CreateInstitutionInput,
  WorkspaceFiles,
} from "../../types/workspace.js";
import { SetupForm } from "../Layout.js";

/** Describes the values and callbacks used by institution management. */
interface InstitutionManagementFormProps {
  workspace: WorkspaceFiles;
  error: string | null;
  mode: "institutions" | "accounts";
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Provides the searchable currency options used by account creation. */
const ACCOUNT_CURRENCIES = currencyData
  .filter((currency) => currency.code.length === 3)
  .map((currency) => ({
    code: currency.code,
    name: currency.currency,
  }))
  .sort((left, right) => left.name.localeCompare(right.name));

/** Renders institution registration and account creation under each institution. */
export function InstitutionManagementForm({
  workspace,
  error,
  mode,
  onChange,
}: InstitutionManagementFormProps) {
  const [institutionName, setInstitutionName] = useState("");
  const [institutionType, setInstitutionType] =
    useState<CreateInstitutionInput["type"]>("bank");
  const [accountName, setAccountName] = useState("");
  const [accountType, setAccountType] =
    useState<CreateAccountInput["type"]>("savings");
  const [accountCurrency, setAccountCurrency] = useState("CAD");
  const [selectedInstitutionId, setSelectedInstitutionId] = useState(
    workspace.institutions[0]?.id ?? "",
  );
  const [ownerIds, setOwnerIds] = useState<string[]>(
    workspace.participants.map((participant) => participant.id),
  );
  const [formError, setFormError] = useState<string | null>(null);

  /** Registers a new institution before any account can be added. */
  function handleAddInstitution(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const nextWorkspace = addInstitution(workspace, {
        name: institutionName,
        type: institutionType,
      });
      const newInstitution =
        nextWorkspace.institutions[nextWorkspace.institutions.length - 1]!;

      setInstitutionName("");
      setSelectedInstitutionId(newInstitution.id);
      setFormError(null);
      onChange(nextWorkspace);
    } catch (caughtError) {
      setFormError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to add institution.",
      );
    }
  }

  /** Registers an account under the selected institution. */
  function handleAddAccount(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      onChange(
        addAccount(workspace, {
          institutionId: selectedInstitutionId,
          name: accountName,
          type: accountType,
          currency: accountCurrency,
          participantIds: ownerIds,
        }),
      );
      setAccountName("");
      setFormError(null);
    } catch (caughtError) {
      setFormError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to add account.",
      );
    }
  }

  /** Updates the selected institution used by the account form. */
  function handleInstitutionChange(event: SelectChangeEvent) {
    setSelectedInstitutionId(event.target.value);
  }

  const visibleError = formError ?? error;

  return (
    <>
        <Typography component="h1" gutterBottom variant="h3">
          {mode === "institutions" ? "Institutions" : "Accounts"}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }} variant="body1">
          {mode === "institutions"
            ? "Register the banks, brokerages, and other institutions you use."
            : "Add accounts under the institutions you have registered."}
        </Typography>

        {mode === "institutions" && (
          <>
            <Typography component="h2" gutterBottom variant="h5">
              Institutions
            </Typography>
            {workspace.institutions.length > 0 && (
              <List disablePadding sx={{ mb: 2 }}>
                {workspace.institutions.map((institution) => (
                  <ListItem divider key={institution.id}>
                    <ListItemText
                      primary={institution.name}
                      secondary={institution.type}
                    />
                  </ListItem>
                ))}
              </List>
            )}
            <SetupForm onSubmit={handleAddInstitution}>
              <TextField
                fullWidth
                label="Institution name"
                onChange={(event) => setInstitutionName(event.target.value)}
                required
                value={institutionName}
              />
              <FormControl fullWidth>
                <InputLabel id="institution-type-label">
                  Institution type
                </InputLabel>
                <Select
                  label="Institution type"
                  labelId="institution-type-label"
                  onChange={(event) =>
                    setInstitutionType(
                      event.target.value as CreateInstitutionInput["type"],
                    )
                  }
                  value={institutionType}
                >
                  {INSTITUTION_TYPES.map((type) => (
                    <MenuItem key={type.value} value={type.value}>
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Stack direction="row" justifyContent="flex-end">
                <Button type="submit" variant="contained">
                  Add institution
                </Button>
              </Stack>
            </SetupForm>
          </>
        )}

        {mode === "accounts" && (
          <>
            <Divider sx={{ my: 4 }} />
            <Typography component="h2" gutterBottom variant="h5">
              Accounts
            </Typography>
            <SetupForm onSubmit={handleAddAccount}>
          <FormControl disabled={workspace.institutions.length === 0} fullWidth>
            <InputLabel id="account-institution-label">
              Institution
            </InputLabel>
            <Select
              label="Institution"
              labelId="account-institution-label"
              onChange={handleInstitutionChange}
              value={selectedInstitutionId}
            >
              {workspace.institutions.map((institution) => (
                <MenuItem key={institution.id} value={institution.id}>
                  {institution.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Account name"
            onChange={(event) => setAccountName(event.target.value)}
            required
            value={accountName}
          />
          <FormControl fullWidth>
            <InputLabel id="account-type-label">Account type</InputLabel>
            <Select
              label="Account type"
              labelId="account-type-label"
              onChange={(event) =>
                setAccountType(event.target.value as CreateAccountInput["type"])
              }
              value={accountType}
            >
              {ACCOUNT_TYPES.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Autocomplete
            options={ACCOUNT_CURRENCIES}
            value={
              ACCOUNT_CURRENCIES.find(
                (currency) => currency.code === accountCurrency,
              ) ?? null
            }
            onChange={(_, currency) => {
              if (currency) setAccountCurrency(currency.code);
            }}
            getOptionLabel={(currency) =>
              `${currency.code} — ${currency.name}`
            }
            renderInput={(params) => (
              <TextField {...params} label="Account currency" required />
            )}
          />
          <FormControl fullWidth>
            <InputLabel id="account-owners-label">Account owners</InputLabel>
            <Select
              multiple
              label="Account owners"
              labelId="account-owners-label"
              onChange={(event) =>
                setOwnerIds(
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
              value={ownerIds}
            >
              {workspace.participants.map((participant) => (
                <MenuItem key={participant.id} value={participant.id}>
                  {participant.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Stack direction="row" justifyContent="flex-end">
            <Button
              disabled={workspace.institutions.length === 0}
              type="submit"
              variant="contained"
            >
              Add account
            </Button>
          </Stack>
            </SetupForm>
          </>
        )}
        {visibleError && (
          <Typography color="error" role="alert" sx={{ mt: 2 }} variant="body2">
            {visibleError}
          </Typography>
        )}
    </>
  );
}
