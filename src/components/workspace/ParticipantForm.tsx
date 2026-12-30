import { useState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TableCell from "@mui/material/TableCell";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  addParticipant,
  removeParticipant,
  updateParticipant,
} from "../../workspace/index.ts";
import type { Participant, WorkspaceFiles } from "../../types/workspace.ts";
import { CrudTable } from "../CrudTable.tsx";

/** Describes the values and callbacks used by the participant editor. */
interface ParticipantEditorProps {
  participant?: Participant;
  onSubmit: (value: { name: string }) => void;
  onCancel: () => void;
}

/** Renders the participant fields inside the shared record dialog. */
function ParticipantEditor({
  participant,
  onSubmit,
  onCancel,
}: ParticipantEditorProps) {
  const [name, setName] = useState(participant?.name ?? "");

  return (
    <Stack spacing={2} sx={{ pt: 1 }}>
      <TextField
        autoFocus
        fullWidth
        label="Participant name"
        onChange={(event) => setName(event.target.value)}
        required
        value={name}
      />
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSubmit({ name })} variant="contained">
          Save
        </Button>
      </Stack>
    </Stack>
  );
}

/** Describes the reusable participant editor page. */
interface ParticipantFormProps {
  workspace: WorkspaceFiles;
  error: string | null;
  onChange: (workspace: WorkspaceFiles) => void;
  showHeader?: boolean;
}

/** Renders the participant table for setup and Settings. */
export function ParticipantForm({
  workspace,
  error,
  onChange,
  showHeader = true,
}: ParticipantFormProps) {
  /** Adds or updates a participant through the workspace service. */
  function handleSave(
    value: { name: string },
    editingId: string | null,
  ) {
    onChange(
      editingId
        ? updateParticipant(workspace, editingId, value.name)
        : addParticipant(workspace, value.name),
    );
  }

  /** Deletes selected participants after the shared confirmation dialog. */
  function handleDelete(ids: string[]) {
    onChange(
      ids.reduce(
        (currentWorkspace, participantId) =>
          removeParticipant(currentWorkspace, participantId),
        workspace,
      ),
    );
  }

  return (
    <Stack spacing={showHeader ? 3 : 2}>
      {showHeader && (
        <>
          <Typography component="h1" gutterBottom variant="h3">
            {workspace.workspace.name}
          </Typography>
          <Typography color="text.secondary" variant="body1">
            Personal/Household · Base currency: {workspace.workspace.baseCurrency}
          </Typography>
        </>
      )}
      <CrudTable<Participant, { name: string }>
        error={error}
        headers={["Name"]}
        onDelete={handleDelete}
        onSave={handleSave}
        renderCells={(participant) => (
          <TableCell>{participant.name}</TableCell>
        )}
        renderEditor={(participant, onSubmit, onCancel) => (
          <ParticipantEditor
            onCancel={onCancel}
            onSubmit={onSubmit}
            participant={participant}
          />
        )}
        rows={workspace.participants}
        title="Household members"
      />
    </Stack>
  );
}
