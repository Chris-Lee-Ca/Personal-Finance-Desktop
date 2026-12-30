import Stack from "@mui/material/Stack";
import type { WorkspaceFiles } from "../../types/workspace.ts";
import { AccountConnectionManagement } from "./AccountConnectionManagement.tsx";
import { AccountTypeManagement } from "./AccountTypeManagement.tsx";
import { InvestmentAccountManagement } from "./InvestmentAccountManagement.tsx";

/** Describes the account management page inputs. */
interface AccountManagementProps {
  workspace: WorkspaceFiles;
  error: string | null;
  onChange: (workspace: WorkspaceFiles) => void;
}

/** Renders separate account type and institution connection tables. */
export function AccountManagement({
  workspace,
  error,
  onChange,
}: AccountManagementProps) {
  return (
    <Stack spacing={4}>
      <AccountTypeManagement
        error={error}
        onChange={onChange}
        workspace={workspace}
      />
      <InvestmentAccountManagement
        error={error}
        onChange={onChange}
        workspace={workspace}
      />
      <AccountConnectionManagement
        error={error}
        onChange={onChange}
        workspace={workspace}
      />
    </Stack>
  );
}
