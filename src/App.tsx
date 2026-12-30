import { useEffect, useState } from "react";
import { WorkspaceSetupFlow } from "./components/setup/index.ts";
import { WorkspaceShell } from "./components/WorkspaceShell.tsx";
import type { WorkspacePage } from "./types/setup.ts";
import type { WorkspaceFiles } from "./types/workspace.ts";
import {
  loadStoredWorkspace,
  saveStoredWorkspace,
} from "./workspace/persistence/browserStore.ts";

/** Coordinates routing between first-run setup and the main workspace screen. */
export function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [activePage, setActivePage] =
    useState<WorkspacePage>("snapshot-update");
  const [workspace, setWorkspace] = useState<WorkspaceFiles | null>(null);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  /** Loads the saved workspace and redirects to its appropriate route. */
  useEffect(() => {
    async function initializeApplication() {
      const storedWorkspace = await loadStoredWorkspace();
      const expectedPath = storedWorkspace
        ? `/workspace/${storedWorkspace.workspace.id}`
        : "/setup";

      setWorkspace(storedWorkspace);
      if (window.location.pathname !== expectedPath) {
        window.history.replaceState({}, "", expectedPath);
        setCurrentPath(expectedPath);
      }
      setIsLoading(false);
    }

    void initializeApplication();

    /** Keeps the app screen synchronized with browser back/forward navigation. */
    function handlePopState() {
      setCurrentPath(window.location.pathname);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  /** Persists setup and navigates to the completed workspace route. */
  async function handleSetupComplete(nextWorkspace: WorkspaceFiles) {
    await saveStoredWorkspace(nextWorkspace);
    setWorkspace(nextWorkspace);
    const workspacePath = `/workspace/${nextWorkspace.workspace.id}`;
    window.history.pushState({}, "", workspacePath);
    setCurrentPath(workspacePath);
  }

  /** Persists edits made inside the main workspace. */
  async function handleWorkspaceChange(nextWorkspace: WorkspaceFiles) {
    setWorkspace(nextWorkspace);
    await saveStoredWorkspace(nextWorkspace);
  }

  if (isLoading) {
    return null;
  }

  if (!workspace || currentPath === "/setup") {
    return <WorkspaceSetupFlow onComplete={handleSetupComplete} />;
  }

  return (
    <WorkspaceShell
      workspace={workspace}
      activePage={activePage}
      onChange={handleWorkspaceChange}
      onNavigate={setActivePage}
    />
  );
}
