import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { WorkspacePage } from "../types/setup.ts";
import type { WorkspaceFiles } from "../types/workspace.ts";
import { AccountManagement } from "./workspace/AccountManagement.tsx";
import { InstitutionManagement } from "./workspace/InstitutionManagement.tsx";
import { SettingsPage } from "./SettingsPage.tsx";
import { SetupCard } from "./Layout.tsx";
import { SnapshotUpdatePage } from "./snapshot/index.ts";

/** Describes the workspace shell state and navigation callbacks. */
interface WorkspaceShellProps {
  workspace: WorkspaceFiles;
  activePage: WorkspacePage;
  onChange: (workspace: WorkspaceFiles) => void;
  onNavigate: (page: WorkspacePage) => void;
}

/** Provides the main application frame after initial workspace setup. */
export function WorkspaceShell({
  workspace,
  activePage,
  onChange,
  onNavigate,
}: WorkspaceShellProps) {
  const navigationItems: Array<{ page: WorkspacePage; label: string }> = [
    { page: "snapshot-update", label: "Snapshot Update" },
    { page: "reports", label: "Reports" },
    { page: "institutions", label: "Institutions" },
    { page: "accounts", label: "Accounts" },
    { page: "settings", label: "Settings" },
  ];

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Paper
        component="aside"
        square
        sx={{
          borderRight: 1,
          borderColor: "divider",
          p: 2,
          width: 248,
        }}
      >
        <Typography sx={{ px: 1, py: 1 }} variant="h6">
          Personal Finance
        </Typography>
        <Typography color="text.secondary" sx={{ px: 1, mb: 3 }} variant="body2">
          {workspace.workspace.name}
        </Typography>
        <Stack component="nav" spacing={0.5}>
          {navigationItems.map((item) => (
            <Button
              key={item.page}
              onClick={() => onNavigate(item.page)}
              sx={{ justifyContent: "flex-start", textAlign: "left" }}
              variant={activePage === item.page ? "contained" : "text"}
            >
              {item.label}
            </Button>
          ))}
        </Stack>
      </Paper>
      <Box component="main" sx={{ bgcolor: "grey.100", flex: 1, p: 4 }}>
        {activePage === "snapshot-update" ? (
          <SnapshotUpdatePage workspace={workspace} onChange={onChange} />
        ) : activePage === "institutions" || activePage === "accounts" ? (
          <SetupCard sx={{ maxWidth: 720 }}>
            {activePage === "institutions" ? (
              <InstitutionManagement
                workspace={workspace}
                error={null}
                onChange={onChange}
              />
            ) : (
              <AccountManagement
                workspace={workspace}
                error={null}
                onChange={onChange}
              />
            )}
          </SetupCard>
        ) : activePage === "settings" ? (
          <SettingsPage workspace={workspace} onChange={onChange} />
        ) : (
          <Box component="section">
            <Typography component="h1" gutterBottom variant="h4">
              {navigationItems.find((item) => item.page === activePage)?.label}
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography color="text.secondary">
              This area will be available in the next implementation step.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
