import { useState, type SyntheticEvent } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { data as currencyData } from "currency-codes";
import { CURRENCY_FLAGS } from "../../constants/currencies.ts";
import { ProductEyebrow, SetupForm } from "../Layout.tsx";
import type { CurrencyOption } from "../../types/currency.ts";
import type { CreateWorkspaceInput } from "../../types/workspace.ts";

/** Describes the values and callback used by the workspace setup form. */
interface WorkspaceFormProps {
  initialValues: CreateWorkspaceInput;
  error: string | null;
  onSubmit: (input: CreateWorkspaceInput) => void;
  heading?: string;
  description?: string;
  submitLabel?: string;
  formId?: string;
  showSubmitButton?: boolean;
}

/** Builds the searchable currency list from the ISO 4217 package data. */
const SUPPORTED_CURRENCIES: CurrencyOption[] = currencyData
  .filter((currency) => currency.code.length === 3)
  .map((currency) => ({
    code: currency.code,
    flag: CURRENCY_FLAGS[currency.code] ?? "",
    name: currency.currency,
  }))
  .sort((left, right) => left.name.localeCompare(right.name));

/** Provides CAD as the initial currency when it exists in the ISO dataset. */
const DEFAULT_CURRENCY = SUPPORTED_CURRENCIES.find(
  (currency) => currency.code === "CAD",
) ?? SUPPORTED_CURRENCIES[0]!;

/** Renders the reusable workspace details form. */
export function WorkspaceForm({
  initialValues,
  error,
  onSubmit,
  heading = "Create a workspace",
  description = "Set up a private Personal/Household workspace to begin.",
  submitLabel = "Continue",
  formId,
  showSubmitButton = true,
}: WorkspaceFormProps) {
  const [workspaceName, setWorkspaceName] = useState(initialValues.name);
  const [baseCurrency, setBaseCurrency] = useState(initialValues.baseCurrency);

  /** Sends the current workspace settings to the setup flow. */
  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({ name: workspaceName, baseCurrency });
  }

  // Keeps the selected option synchronized with the text shown by Autocomplete.
  const selectedCurrency =
    SUPPORTED_CURRENCIES.find(
      (currency) => currency.code === baseCurrency,
    ) ?? DEFAULT_CURRENCY;

  return (
    <>
      <ProductEyebrow variant="overline">PERSONAL FINANCE</ProductEyebrow>
      <Typography component="h1" gutterBottom variant="h3">
        {heading}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }} variant="body1">
        {description}
      </Typography>
      <SetupForm id={formId} onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Workspace name"
          onChange={(event) => setWorkspaceName(event.target.value)}
          required
          value={workspaceName}
        />
        <Autocomplete
          options={SUPPORTED_CURRENCIES}
          value={selectedCurrency}
          onChange={(_, currency) => {
            if (currency) setBaseCurrency(currency.code);
          }}
          getOptionLabel={(currency) =>
            `${currency.code} — ${currency.name}`
          }
          isOptionEqualToValue={(option, value) =>
            option.code === value.code
          }
          renderOption={(props, currency) => (
            <Box component="li" {...props} key={currency.code}>
              {currency.flag && `${currency.flag} `}
              {currency.code} — {currency.name}
            </Box>
          )}
          renderInput={(params) => (
            <TextField {...params} label="Base currency" required />
          )}
        />
        {showSubmitButton && (
          <Stack direction="row" justifyContent="flex-end">
            <Button type="submit" variant="contained">
              {submitLabel}
            </Button>
          </Stack>
        )}
      </SetupForm>
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </>
  );
}
