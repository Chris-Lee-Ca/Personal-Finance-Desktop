import Alert from "@mui/material/Alert";
import FormControl from "@mui/material/FormControl";
import IconButton from "@mui/material/IconButton";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import { DeleteActionIcon } from "../../icons/CrudActionIcons.tsx";
import type { InvestmentTableField, InvestmentTableProps } from "./types.ts";
import type { SnapshotEntry } from "../../../types/snapshot.ts";
import type { SnapshotViewMode } from "../snapshotView.ts";

/** Adds the fields and title needed to render one investment-specific table. */
interface InvestmentTableBaseProps extends InvestmentTableProps {
  fields: InvestmentTableField[];
}

/** Reads a field only when that field belongs to the entry's class. */
function getEntryFieldValue(
  entry: SnapshotEntry,
  field: InvestmentTableField,
): string | number | null {
  switch (field) {
    case "security":
      return "security" in entry ? entry.security : "";
    case "units":
      return "units" in entry ? entry.units : null;
    case "price":
      return "price" in entry ? entry.price : null;
    case "amount":
      return "amount" in entry ? entry.amount : null;
    case "currency":
      return entry.currency;
    case "notes":
      return entry.notes;
  }
}

/** Returns the context column title for the selected snapshot view. */
function getContextColumnLabel(viewMode: SnapshotViewMode): string {
  switch (viewMode) {
    case "participant":
      return "Account";
    case "accountType":
      return "Participant";
  }
}

/** Describes the inputs used to render a view-specific context cell. */
interface ContextCellProps {
  entry: SnapshotEntry;
  viewMode: SnapshotViewMode;
  workspace: InvestmentTableProps["workspace"];
  onChange: InvestmentTableProps["onChange"];
}

/** Renders the account or participant cell based on the selected view. */
function renderContextCell({
  entry,
  viewMode,
  workspace,
  onChange,
}: ContextCellProps) {
  switch (viewMode) {
    case "participant":
      return (
        <TableCell>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel id={`${entry.id}-connection`}>Account</InputLabel>
            <Select
              label="Account"
              labelId={`${entry.id}-connection`}
              onChange={(event) => {
                // Changing the connection also updates the default currency.
                const nextConnection = workspace.accountConnections.find(
                  (candidate) => candidate.id === event.target.value,
                );
                const nextAccount = workspace.accounts.find(
                  (candidate) => candidate.id === nextConnection?.accountId,
                );
                onChange(entry.id, "accountConnectionId", event.target.value);
                if (nextAccount) {
                  onChange(entry.id, "currency", nextAccount.currency);
                }
              }}
              value={entry.accountConnectionId}
            >
              {workspace.accountConnections.map((option) => (
                <MenuItem key={option.id} value={option.id}>
                  {workspace.accountTypes.find(
                    (candidate) =>
                      candidate.id ===
                      workspace.accounts.find(
                        (candidateAccount) =>
                          candidateAccount.id === option.accountId,
                      )?.accountTypeId,
                  )?.name ?? "Unknown account type"}{" "}
                  ·{" "}
                  {workspace.institutions.find(
                    (institution) => institution.id === option.institutionId,
                  )?.name ?? "Unknown institution"}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </TableCell>
      );
    case "accountType":
      return (
        <TableCell>
          {workspace.participants.find(
            (participant) => participant.id === entry.participantId,
          )?.name ?? "Unassigned"}
        </TableCell>
      );
  }
}

/** Returns a readable label for one investment-specific field. */
function getFieldLabel(field: InvestmentTableField): string {
  switch (field) {
    case "security":
      return "Security";
    case "units":
      return "Units";
    case "price":
      return "Price";
    case "amount":
      return "Amount";
    case "currency":
      return "Currency";
    case "notes":
      return "Notes";
  }
}

/** Renders shared editable table behavior for a specific investment type. */
export function InvestmentTableBase({
  entries,
  fields,
  viewMode,
  workspace,
  onChange,
  onRemove,
}: InvestmentTableBaseProps) {
  /** Renders one editable field in the current investment table. */
  function renderField(entry: (typeof entries)[number], field: InvestmentTableField) {
    // Numeric fields become numbers before they reach the snapshot draft.
    const numeric = field === "units" || field === "price" || field === "amount";
    return (
      <TableCell key={field}>
        <TextField
          onChange={(event) => {
            const value = numeric
              ? event.target.value === ""
                ? null
                : Number(event.target.value)
              : event.target.value;
            onChange(entry.id, field, value);
          }}
          size="small"
          type={numeric ? "number" : "text"}
          value={getEntryFieldValue(entry, field) ?? ""}
        />
      </TableCell>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Institution</TableCell>
            <TableCell>{getContextColumnLabel(viewMode)}</TableCell>
            {fields.map((field) => (
              <TableCell key={field}>{getFieldLabel(field)}</TableCell>
            ))}
            <TableCell />
          </TableRow>
        </TableHead>
        <TableBody>
          {entries.map((entry) => {
            // Resolve the connection once so the row can display its institution.
            const connection = workspace.accountConnections.find(
              (candidate) => candidate.id === entry.accountConnectionId,
            );
            return (
              <TableRow key={entry.id}>
                <TableCell>
                  {workspace.institutions.find(
                    (institution) =>
                      institution.id === connection?.institutionId,
                  )?.name ?? "Unknown"}
                </TableCell>
                {renderContextCell({ entry, viewMode, workspace, onChange })}
                {fields.map((field) => renderField(entry, field))}
                <TableCell>
                  <IconButton
                    aria-label="Remove entry"
                    onClick={() => onRemove(entry.id)}
                  >
                    <DeleteActionIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            );
          })}
          {entries.length === 0 && (
            // Keep an explicit empty state inside each investment table.
            <TableRow>
              <TableCell colSpan={fields.length + 3}>
                <Alert severity="info">No entries in this table.</Alert>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
