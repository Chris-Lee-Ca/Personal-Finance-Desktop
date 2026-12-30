import { useState, type ReactNode } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Snackbar from "@mui/material/Snackbar";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import {
  AddActionIcon,
  DeleteActionIcon,
  EditActionIcon,
} from "./icons/CrudActionIcons.js";

/** Describes the reusable table and dialog behavior for editable records. */
interface CrudTableProps<RecordType extends { id: string }, FormType> {
  title: string;
  headers: string[];
  rows: RecordType[];
  renderCells: (record: RecordType) => ReactNode;
  renderEditor: (
    record: RecordType | undefined,
    onSubmit: (value: FormType) => void,
    onCancel: () => void,
  ) => ReactNode;
  onSave: (value: FormType, editingId: string | null) => void;
  onDelete: (ids: string[]) => void;
  error?: string | null;
}

/** Provides shared table selection, editor dialogs, and destructive confirmation. */
export function CrudTable<RecordType extends { id: string }, FormType>({
  title,
  headers,
  rows,
  renderCells,
  renderEditor,
  onSave,
  onDelete,
  error,
}: CrudTableProps<RecordType, FormType>) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [editorError, setEditorError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const allSelected = rows.length > 0 && selectedIds.length === rows.length;
  const selectedRecord = rows.find((row) => row.id === editingId);

  /** Toggles one row in the selection set. */
  function toggleRow(id: string) {
    setSelectedIds((currentIds) =>
      currentIds.includes(id)
        ? currentIds.filter((currentId) => currentId !== id)
        : [...currentIds, id],
    );
  }

  /** Selects or clears every visible row. */
  function toggleAllRows() {
    setSelectedIds(allSelected ? [] : rows.map((row) => row.id));
  }

  /** Opens a blank editor for a new record. */
  function openCreateEditor() {
    setEditingId(null);
    setEditorError(error ?? null);
    setEditorOpen(true);
  }

  /** Opens the editor for the only selected record. */
  function openEditEditor() {
    if (selectedIds.length !== 1) return;
    setEditingId(selectedIds[0] ?? null);
    setEditorError(error ?? null);
    setEditorOpen(true);
  }

  /** Saves the editor value and closes its dialog. */
  function handleEditorSubmit(value: FormType) {
    try {
      onSave(value, editingId);
      setEditorOpen(false);
      setEditingId(null);
      setSelectedIds([]);
      setEditorError(null);
      setSuccessMessage(`${title} saved successfully.`);
    } catch (caughtError) {
      setEditorError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to save this record.",
      );
    }
  }

  /** Opens the typed confirmation dialog for selected records. */
  function openDeleteConfirmation() {
    if (selectedIds.length === 0) return;
    setDeleteText("");
    setDeleteError(null);
    setDeleteOpen(true);
  }

  /** Deletes selected records only after the exact confirmation text is entered. */
  function confirmDelete() {
    if (deleteText !== "DELETE") return;
    try {
      onDelete(selectedIds);
      setSelectedIds([]);
      setDeleteOpen(false);
      setDeleteText("");
      setDeleteError(null);
      setSuccessMessage(`${title} deleted successfully.`);
    } catch (caughtError) {
      setDeleteError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to delete these records.",
      );
    }
  }

  return (
    <Stack spacing={2}>
      <Stack alignItems="center" direction="row" justifyContent="space-between">
        <Typography component="h2" variant="h5">
          {title}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Button
            disabled={selectedIds.length !== 1}
            onClick={openEditEditor}
            size="small"
            startIcon={<EditActionIcon />}
            variant="outlined"
          >
            Edit
          </Button>
          <Button
            color="error"
            disabled={selectedIds.length === 0}
            onClick={openDeleteConfirmation}
            size="small"
            startIcon={<DeleteActionIcon />}
            variant="outlined"
          >
            Delete
          </Button>
          <Button
            onClick={openCreateEditor}
            size="small"
            startIcon={<AddActionIcon />}
            variant="contained"
          >
            New
          </Button>
        </Stack>
      </Stack>
      <TableContainer component={Paper} variant="outlined">
        <Table
          sx={{
            "& th, & td": {
              borderRight: 1,
              borderColor: "divider",
            },
            "& th:last-child, & td:last-child": {
              borderRight: 0,
            },
          }}
        >
          <TableHead
            sx={{
              "& .MuiTableCell-root": {
                backgroundColor: "primary.main",
                color: "primary.contrastText",
                fontWeight: 700,
              },
            }}
          >
            <TableRow>
              <TableCell padding="checkbox">
                <Stack alignItems="center" direction="row" spacing={0.5}>
                  <Tooltip title="Select all records">
                    <Checkbox
                      aria-label="Select all records"
                      checked={allSelected}
                      indeterminate={
                        selectedIds.length > 0 && !allSelected
                      }
                      onChange={toggleAllRows}
                      sx={{
                        color: "inherit",
                        "&.Mui-checked": { color: "inherit" },
                      }}
                    />
                  </Tooltip>
                </Stack>
              </TableCell>
              {headers.map((header) => (
                <TableCell key={header}>{header}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                hover
                key={row.id}
                selected={selectedIds.includes(row.id)}
              >
                <TableCell padding="checkbox">
                  <Checkbox
                    aria-label="Select record"
                    checked={selectedIds.includes(row.id)}
                    onChange={() => toggleRow(row.id)}
                  />
                </TableCell>
                {renderCells(row)}
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={headers.length + 1}>
                  <Typography color="text.secondary">
                    No records yet.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog
        fullWidth
        maxWidth="sm"
        onClose={() => setEditorOpen(false)}
        open={editorOpen}
      >
        <DialogTitle>{editingId ? "Edit record" : "Add record"}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {editorError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {editorError}
            </Alert>
          )}
          {renderEditor(
            selectedRecord,
            handleEditorSubmit,
            () => setEditorOpen(false),
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        fullWidth
        maxWidth="xs"
        onClose={() => setDeleteOpen(false)}
        open={deleteOpen}
      >
        <DialogTitle>Confirm deletion</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            This action cannot be undone. Type DELETE to remove the selected
            record{selectedIds.length === 1 ? "" : "s"}.
          </Typography>
          {deleteError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {deleteError}
            </Alert>
          )}
          <TextField
            autoFocus
            fullWidth
            label="Type DELETE"
            onChange={(event) => setDeleteText(event.target.value)}
            value={deleteText}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
          <Button
            color="error"
            disabled={deleteText !== "DELETE"}
            onClick={confirmDelete}
            variant="contained"
          >
            Delete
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
