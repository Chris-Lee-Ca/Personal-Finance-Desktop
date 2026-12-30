import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { INVESTMENT_TYPES } from "../../constants/accounts.ts";
import type {
  SnapshotEntry,
  SnapshotEntryField,
} from "../../types/snapshot.ts";
import type {
  InvestmentType,
  WorkspaceFiles,
} from "../../types/workspace.ts";
import { AddActionIcon } from "../icons/CrudActionIcons.tsx";
import { SnapshotInvestmentTable } from "./SnapshotInvestmentTable.tsx";
import { createInvestmentEntry } from "./investmentType/entryFactory.ts";
import type { SnapshotViewMode } from "./snapshotView.ts";

/** Describes the workspace data and persistence callback used by this page. */
interface SnapshotUpdatePageProps {
  workspace: WorkspaceFiles;
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Returns the most recently saved entries or one row per account connection. */
function getInitialEntries(workspace: WorkspaceFiles): SnapshotEntry[] {
  const latestSnapshot = [...(workspace.snapshots ?? [])].sort((left, right) =>
    right.date.localeCompare(left.date),
  )[0];
  if (latestSnapshot) {
    return latestSnapshot.entries.map((entry) => ({
      ...entry,
      participantId:
        entry.participantId ||
        workspace.accounts
          .find(
            (account) =>
              account.id ===
              workspace.accountConnections.find(
                (connection) =>
                  connection.id === entry.accountConnectionId,
              )?.accountId,
          )
          ?.owners[0]?.participantId ||
        "",
    }));
  }

  return workspace.accountConnections.map((connection) => {
    const account = workspace.accounts.find(
      (candidate) => candidate.id === connection.accountId,
    );
    return createInvestmentEntry(
      workspace,
      account?.owners[0]?.participantId ??
        workspace.participants[0]?.id ??
        "",
      account?.investmentType ?? "Cash",
    );
  });
}

/** Renders the editable dated snapshot workflow. */
export function SnapshotUpdatePage({
  workspace,
  onChange,
}: SnapshotUpdatePageProps) {
  const [snapshotDate, setSnapshotDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [entries, setEntries] = useState(() => getInitialEntries(workspace));
  const [dirty, setDirty] = useState(false);
  const [unsavedSince, setUnsavedSince] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<SnapshotViewMode>("participant");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newParticipantId, setNewParticipantId] = useState(
    workspace.participants[0]?.id ?? "",
  );
  const [newInvestmentType, setNewInvestmentType] =
    useState<InvestmentType>("Cash");

  /** Records the first time the current snapshot draft became unsaved. */
  function markDirty() {
    setDirty(true);
    setUnsavedSince((currentValue) => currentValue ?? new Date().toISOString());
  }

  /** Updates one field and marks the draft as having unsaved changes. */
  function updateEntry(
    entryId: string,
    field: SnapshotEntryField,
    value: string | number | null,
  ) {
    setEntries((currentEntries) =>
      currentEntries.map((entry) =>
        entry.id === entryId ? { ...entry, [field]: value } : entry,
      ),
    );
    markDirty();
  }

  /** Opens the add-entry dialog with sensible defaults for the selected view. */
  function openAddEntry() {
    setNewParticipantId(
      workspace.participants[0]?.id ?? "",
    );
    setNewInvestmentType("Cash");
    setAddDialogOpen(true);
  }

  /** Adds a row after the participant and investment type are selected. */
  function confirmAddEntry() {
    setEntries((currentEntries) => [
      ...currentEntries,
      createInvestmentEntry(workspace, newParticipantId, newInvestmentType),
    ]);
    setAddDialogOpen(false);
    markDirty();
  }

  /** Removes one value row from the draft. */
  function removeEntry(entryId: string) {
    setEntries((currentEntries) =>
      currentEntries.filter((entry) => entry.id !== entryId),
    );
    markDirty();
  }

  /** Saves the current draft as a new immutable dated snapshot. */
  function saveSnapshot() {
    onChange({
      ...workspace,
      snapshots: [
        ...(workspace.snapshots ?? []),
        {
          id: crypto.randomUUID(),
          date: snapshotDate,
          entries,
          createdAt: new Date().toISOString(),
        },
      ],
    });
    setDirty(false);
    setUnsavedSince(null);
    setSuccessMessage("Snapshot saved successfully.");
  }

  /** Groups rows by participant or account type for separate table sections. */
  function getEntryGroups(): Array<[string, SnapshotEntry[]]> {
    const groups = new Map<string, SnapshotEntry[]>();
    entries.forEach((entry) => {
      const connection = workspace.accountConnections.find(
        (candidate) => candidate.id === entry.accountConnectionId,
      );
      const account = workspace.accounts.find(
        (candidate) => candidate.id === connection?.accountId,
      );
      const accountType = workspace.accountTypes.find(
        (candidate) => candidate.id === account?.accountTypeId,
      );
      const groupName =
        viewMode === "participant"
          ? workspace.participants.find(
              (participant) => participant.id === entry.participantId,
            )?.name ?? "Unassigned"
          : accountType?.name ?? "Unknown account type";
      groups.set(groupName, [...(groups.get(groupName) ?? []), entry]);
    });
    return [...groups.entries()];
  }

  /** Groups one participant or account-type section into investment tables. */
  function getInvestmentGroups(
    groupEntries: SnapshotEntry[],
  ): Array<[InvestmentType, SnapshotEntry[]]> {
    const groups = new Map<InvestmentType, SnapshotEntry[]>();
    groupEntries.forEach((entry) => {
      groups.set(entry.investmentType, [
        ...(groups.get(entry.investmentType) ?? []),
        entry,
      ]);
    });
    return [...groups.entries()];
  }

  const reviewTotal = entries.reduce(
    (total, entry) =>
      total + ("amount" in entry ? (entry.amount ?? 0) : 0),
    0,
  );

  return (
    <Stack spacing={3}>
      <Stack
        alignItems={{ sm: "center" }}
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography component="h1" gutterBottom variant="h4">
            Snapshot Update
          </Typography>
          <Typography color="text.secondary">
            Enter balances and investment values for this snapshot date.
          </Typography>
        </Box>
        <TextField
          label="Snapshot date"
          onChange={(event) => {
            setSnapshotDate(event.target.value);
            markDirty();
          }}
          type="date"
          value={snapshotDate}
        />
      </Stack>
      <Typography color="text.secondary" variant="caption">
        {dirty
          ? `Unsaved since ${new Date(
              unsavedSince ?? "",
            ).toLocaleTimeString()}`
          : "All changes saved"}
      </Typography>
      {workspace.accountConnections.length === 0 && (
        <Alert severity="info">
          Add an account connection before entering snapshot values.
        </Alert>
      )}
      <Stack direction="row">
        <Button
          disabled={workspace.accountConnections.length === 0}
          onClick={openAddEntry}
          startIcon={<AddActionIcon />}
          variant="outlined"
        >
          Add Entry
        </Button>
      </Stack>
      <Tabs
        onChange={(_, nextMode: SnapshotViewMode) => setViewMode(nextMode)}
        value={viewMode}
      >
        <Tab label="By participant" value="participant" />
        <Tab label="By account type" value="accountType" />
      </Tabs>
      <Stack spacing={3}>
        {getEntryGroups().map(([groupName, groupEntries]) => (
          <Box key={groupName}>
            <Typography component="h2" sx={{ mb: 1 }} variant="h6">
              {groupName}
            </Typography>
            <Stack spacing={2}>
              {getInvestmentGroups(groupEntries).map(
                ([investmentType, investmentEntries]) => (
                  <Box key={`${groupName}-${investmentType}`}>
                    <Typography color="text.secondary" sx={{ mb: 1 }} variant="subtitle1">
                      {investmentType}
                    </Typography>
                    <SnapshotInvestmentTable
                      entries={investmentEntries}
                      investmentType={investmentType}
                      onChange={updateEntry}
                      onRemove={removeEntry}
                      viewMode={viewMode}
                      workspace={workspace}
                    />
                  </Box>
                ),
              )}
            </Stack>
          </Box>
        ))}
        {entries.length === 0 && (
          <Typography color="text.secondary">
            No entries yet. Add an entry to begin.
          </Typography>
        )}
      </Stack>
      <PaperReview
        disabled={!dirty || entries.length === 0}
        onSave={saveSnapshot}
        total={reviewTotal}
        currency={workspace.workspace.baseCurrency}
      />
      <Dialog
        fullWidth
        maxWidth="xs"
        onClose={() => setAddDialogOpen(false)}
        open={addDialogOpen}
      >
        <DialogTitle>Add snapshot entry</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {viewMode === "participant" && (
              <TextField
                fullWidth
                label="Participant"
                onChange={(event) => setNewParticipantId(event.target.value)}
                select
                value={newParticipantId}
              >
                {workspace.participants.map((participant) => (
                  <MenuItem key={participant.id} value={participant.id}>
                    {participant.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
            <TextField
              fullWidth
              label="Investment type"
              onChange={(event) =>
                setNewInvestmentType(event.target.value as InvestmentType)
              }
              select
              value={newInvestmentType}
            >
              {INVESTMENT_TYPES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button onClick={confirmAddEntry} variant="contained">
            Add
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        autoHideDuration={4000}
        onClose={() => setSuccessMessage(null)}
        open={Boolean(successMessage)}
      >
        <Alert
          onClose={() => setSuccessMessage(null)}
          severity="success"
          variant="filled"
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Stack>
  );
}

/** Renders the review total and save action for the current snapshot draft. */
function PaperReview({
  disabled,
  onSave,
  total,
  currency,
}: {
  disabled: boolean;
  onSave: () => void;
  total: number;
  currency: string;
}) {
  return (
    <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1, p: 2 }}>
      <Typography component="h2" gutterBottom variant="h6">
        Review
      </Typography>
      <Typography color="text.secondary">
        Entered total: {total.toFixed(2)} {currency}
      </Typography>
      <Stack direction="row" justifyContent="flex-end" sx={{ mt: 2 }}>
        <Button disabled={disabled} onClick={onSave} variant="contained">
          Save Snapshot
        </Button>
      </Stack>
    </Box>
  );
}
