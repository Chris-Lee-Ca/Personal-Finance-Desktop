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
import { INSTITUTION_TYPES } from "../../constants/accounts.ts";
import {
  addInstitution,
  removeInstitution,
  updateInstitution,
} from "../../workspace/index.ts";
import type {
  CreateInstitutionInput,
  Institution,
  WorkspaceFiles,
} from "../../types/workspace.ts";
import { CrudTable } from "../CrudTable.tsx";

/** Describes the values and callbacks used by the institution editor. */
interface InstitutionEditorProps {
  institution?: Institution;
  onSubmit: (value: CreateInstitutionInput) => void;
  onCancel: () => void;
}

/** Renders institution fields inside the shared record dialog. */
function InstitutionEditor({
  institution,
  onSubmit,
  onCancel,
}: InstitutionEditorProps) {
  const [name, setName] = useState(institution?.name ?? "");
  const [type, setType] = useState<CreateInstitutionInput["type"]>(
    institution?.type ?? "Bank",
  );

  return (
    <Stack spacing={2} sx={{ pt: 1 }}>
      <TextField
        autoFocus
        fullWidth
        label="Institution name"
        onChange={(event) => setName(event.target.value)}
        required
        value={name}
      />
      <FormControl fullWidth>
        <InputLabel id="institution-editor-type">Institution type</InputLabel>
        <Select
          label="Institution type"
          labelId="institution-editor-type"
          onChange={(event) =>
            setType(event.target.value as CreateInstitutionInput["type"])
          }
          value={type}
        >
          {INSTITUTION_TYPES.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Stack direction="row" justifyContent="flex-end" spacing={1}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button onClick={() => onSubmit({ name, type })} variant="contained">
          Save
        </Button>
      </Stack>
    </Stack>
  );
}

/** Describes the institution management page inputs. */
interface InstitutionManagementProps {
  workspace: WorkspaceFiles;
  error: string | null;
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Renders institution CRUD behavior and its table. */
export function InstitutionManagement({
  workspace,
  error,
  onChange,
}: InstitutionManagementProps) {
  /** Adds or updates an institution through the workspace service. */
  function handleSave(
    value: CreateInstitutionInput,
    editingId: string | null,
  ) {
    onChange(
      editingId
        ? updateInstitution(workspace, editingId, value)
        : addInstitution(workspace, value),
    );
  }

  /** Deletes selected institutions after shared confirmation. */
  function handleDelete(ids: string[]) {
    onChange(
      ids.reduce(
        (currentWorkspace, institutionId) =>
          removeInstitution(currentWorkspace, institutionId),
        workspace,
      ),
    );
  }

  return (
    <Stack spacing={2}>
      <Typography component="h1" gutterBottom variant="h3">
        Institutions
      </Typography>
      <Typography color="text.secondary" variant="body1">
        Register the banks, brokerages, and other institutions you use.
      </Typography>
      <CrudTable<Institution, CreateInstitutionInput>
        error={error}
        headers={["Name", "Type"]}
        onDelete={handleDelete}
        onSave={handleSave}
        renderCells={(institution) => (
          <>
            <TableCell>{institution.name}</TableCell>
            <TableCell>{institution.type}</TableCell>
          </>
        )}
        renderEditor={(institution, onSubmit, onCancel) => (
          <InstitutionEditor
            institution={institution}
            onCancel={onCancel}
            onSubmit={onSubmit}
          />
        )}
        rows={workspace.institutions}
        title="Institutions"
      />
    </Stack>
  );
}
