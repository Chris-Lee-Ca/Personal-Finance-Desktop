import { useState, type ReactNode, type SyntheticEvent } from "react";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import type { SettingsTab } from "../types/setup.ts";
import type { WorkspaceFiles } from "../types/workspace.ts";
import { SetupCard } from "./Layout.tsx";
import { ParticipantForm } from "./workspace/ParticipantForm.tsx";
import { WorkspaceForm } from "./workspace/WorkspaceForm.tsx";

/** Describes the workspace data callback used by Settings. */
interface SettingsPageProps {
  workspace: WorkspaceFiles;
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Renders Settings tabs and delegates each tab to its reusable component. */
export function SettingsPage({ workspace, onChange }: SettingsPageProps) {
  const [tab, setTab] = useState<SettingsTab>("general");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  /** Changes the selected Settings tab. */
  function handleTabChange(_event: SyntheticEvent, nextTab: SettingsTab) {
    setTab(nextTab);
  }

  /** Chooses the reusable component that owns the selected Settings content. */
  function renderSettingsContent(): ReactNode {
    switch (tab) {
      case "general":
        return (
          <WorkspaceForm
            description="Update the workspace details used throughout your reports."
            error={error}
            heading="Workspace details"
            initialValues={{
              name: workspace.workspace.name,
              baseCurrency: workspace.workspace.baseCurrency,
            }}
            onSubmit={(input) => {
              const name = input.name.trim();
              if (!name) {
                setError("Workspace name is required.");
                return;
              }

              onChange({
                ...workspace,
                workspace: {
                  ...workspace.workspace,
                  name,
                },
              });
              setError(null);
              setSuccessMessage("Workspace details updated successfully.");
            }}
            submitLabel="Update"
          />
        );
      case "participants":
        return (
          <ParticipantForm
            error={null}
            onChange={onChange}
            showHeader={false}
            workspace={workspace}
          />
        );
      default:
        return null;
    }
  }

  return (
    <SetupCard sx={{ maxWidth: 720 }}>
      <Typography component="h1" gutterBottom variant="h3">
        Settings
      </Typography>
      <Tabs
        onChange={handleTabChange}
        sx={{ mb: 3 }}
        value={tab ?? false}
        variant="fullWidth"
      >
        <Tab label="General" value="general" />
        <Tab label="Participants" value="participants" />
      </Tabs>
      {renderSettingsContent()}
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
    </SetupCard>
  );
}
