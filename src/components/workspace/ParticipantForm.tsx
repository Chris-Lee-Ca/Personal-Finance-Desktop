import { useState, type SyntheticEvent } from "react";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  addParticipant,
  removeParticipant,
} from "../../workspace/service.js";
import type { WorkspaceFiles } from "../../types/workspace.js";
import { SetupForm } from "../Layout.js";

/** Describes the values and callbacks used by the participant setup form. */
interface ParticipantFormProps {
  workspace: WorkspaceFiles;
  error: string | null;
  onChange: (workspace: WorkspaceFiles) => void;
  showHeader?: boolean;
}

/** Renders the reusable participant editor for setup and Settings. */
export function ParticipantForm({
  workspace,
  error,
  onChange,
  showHeader = true,
}: ParticipantFormProps) {
  const [participantName, setParticipantName] = useState("");
  const [participantError, setParticipantError] = useState<string | null>(null);

  /** Adds a participant after validating that the name is unique. */
  function handleAddParticipant(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      onChange(addParticipant(workspace, participantName));
      setParticipantName("");
      setParticipantError(null);
    } catch (caughtError) {
      setParticipantError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to add participant.",
      );
    }
  }

  /** Removes a participant so the user can correct the setup list. */
  function handleRemoveParticipant(participantId: string) {
    onChange(removeParticipant(workspace, participantId));
    setParticipantError(null);
  }

  // Shows the most specific error currently affecting this form.
  const visibleError = participantError ?? error;

  return (
    <>
      {showHeader && (
        <>
        <Typography component="h1" gutterBottom variant="h3">
          {workspace.workspace.name}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }} variant="body1">
          Personal/Household · Base currency: {workspace.workspace.baseCurrency}
        </Typography>
        </>
      )}
        <Typography component="h2" gutterBottom variant="h5">
          Household members
        </Typography>
        {workspace.participants.length === 0 ? (
          <Typography color="text.secondary" sx={{ mb: 2 }} variant="body2">
            No household members added yet.
          </Typography>
        ) : (
          <List disablePadding sx={{ mb: 2 }}>
            {workspace.participants.map((participant) => (
              <ListItem
                disableGutters
                divider
                key={participant.id}
                secondaryAction={
                  <Button
                    onClick={() => handleRemoveParticipant(participant.id)}
                    size="small"
                    variant="text"
                  >
                    Remove
                  </Button>
                }
              >
                <ListItemText primary={participant.name} />
              </ListItem>
            ))}
          </List>
        )}
        <Divider sx={{ mb: 2 }} />
        <SetupForm onSubmit={handleAddParticipant}>
          <TextField
            fullWidth
            label="Member name"
            onChange={(event) => setParticipantName(event.target.value)}
            required
            value={participantName}
          />
          <Stack direction="row" justifyContent="flex-end">
            <Button type="submit" variant="contained">
              Add member
            </Button>
          </Stack>
        </SetupForm>
        {visibleError && (
          <Typography color="error" role="alert" sx={{ mt: 2 }} variant="body2">
            {visibleError}
          </Typography>
        )}
    </>
  );
}
