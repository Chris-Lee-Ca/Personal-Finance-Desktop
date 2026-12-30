import { useState } from "react";
import { AccountManagement } from "../workspace/AccountManagement.tsx";
import { InstitutionManagement } from "../workspace/InstitutionManagement.tsx";
import { ParticipantForm } from "../workspace/ParticipantForm.tsx";
import { WorkspaceForm } from "../workspace/WorkspaceForm.tsx";
import type { SetupStep } from "../../types/setup.ts";
import type {
  CreateWorkspaceInput,
  WorkspaceFiles,
} from "../../types/workspace.ts";
import { createWorkspace } from "../../workspace/index.ts";
import { SetupCard, SetupPage } from "../Layout.tsx";
import { SetupNavigation } from "./SetupNavigation.tsx";

/** Describes the callback used when setup has been fully completed. */
interface WorkspaceSetupFlowProps {
  onComplete: (workspace: WorkspaceFiles) => void;
}

/** Coordinates the workspace, participant, institution, and account setup steps. */
export function WorkspaceSetupFlow({
  onComplete,
}: WorkspaceSetupFlowProps) {
  const [step, setStep] = useState<SetupStep>("workspace");
  const [workspace, setWorkspace] = useState<WorkspaceFiles | null>(null);
  const [workspaceDraft, setWorkspaceDraft] = useState<CreateWorkspaceInput>({
    name: "",
    baseCurrency: "CAD",
  });
  const [error, setError] = useState<string | null>(null);

  /** Creates the workspace or updates its settings during first-run setup. */
  function handleWorkspaceSubmit(input: CreateWorkspaceInput) {
    try {
      const validatedWorkspace = createWorkspace(input);
      const nextWorkspace = workspace
        ? {
            ...workspace,
            workspace: {
              ...workspace.workspace,
              name: validatedWorkspace.workspace.name,
              baseCurrency: validatedWorkspace.workspace.baseCurrency,
            },
          }
        : validatedWorkspace;

      setWorkspaceDraft({
        name: nextWorkspace.workspace.name,
        baseCurrency: nextWorkspace.workspace.baseCurrency,
      });
      setWorkspace(nextWorkspace);
      setError(null);
      setStep("participants");
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to create workspace.",
      );
    }
  }

  /** Stores participant edits without persisting an incomplete setup. */
  function handleWorkspaceChange(nextWorkspace: WorkspaceFiles) {
    setWorkspace(nextWorkspace);
    setError(null);
  }

  /** Returns to workspace settings while preserving setup edits. */
  function handleBackToWorkspace() {
    if (workspace) {
      setWorkspaceDraft({
        name: workspace.workspace.name,
        baseCurrency: workspace.workspace.baseCurrency,
      });
    }
    setError(null);
    setStep("workspace");
  }

  /** Opens institution setup after participants have been reviewed. */
  function handleContinueToInstitutions() {
    setError(null);
    setStep("institutions");
  }

  /** Opens account setup after institutions have been reviewed. */
  function handleContinueToAccounts() {
    setError(null);
    setStep("accounts");
  }

  /** Returns from institution setup to participant editing. */
  function handleBackToParticipants() {
    setError(null);
    setStep("participants");
  }

  /** Skips institution setup and opens account setup. */
  function handleSkipInstitutions() {
    setError(null);
    setStep("accounts");
  }

  /** Skips account setup and completes the workspace setup. */
  function handleSkipAccounts() {
    handleFinishSetup();
  }

  /** Finishes setup and hands the complete workspace to the application shell. */
  function handleFinishSetup() {
    if (!workspace) return;
    onComplete(workspace);
  }

  if (step === "participants" && workspace) {
    return (
      <SetupPage>
        <SetupCard>
      <ParticipantForm
            workspace={workspace}
            error={error}
            onChange={handleWorkspaceChange}
          />
          <SetupNavigation
            backLabel="Back to workspace"
            continueLabel="Continue to institutions"
            onBack={handleBackToWorkspace}
            onContinue={handleContinueToInstitutions}
          />
        </SetupCard>
      </SetupPage>
    );
  }

  if (step === "institutions" && workspace) {
    return (
      <SetupPage>
        <SetupCard>
          <InstitutionManagement
            workspace={workspace}
            error={error}
            onChange={handleWorkspaceChange}
          />
          <SetupNavigation
            backLabel="Back to participants"
            continueLabel="Continue to accounts"
            onBack={handleBackToParticipants}
            onContinue={handleContinueToAccounts}
            onSkip={handleSkipInstitutions}
          />
        </SetupCard>
      </SetupPage>
    );
  }

  if (step === "accounts" && workspace) {
    return (
      <SetupPage>
        <SetupCard>
          <AccountManagement
            workspace={workspace}
            error={error}
            onChange={handleWorkspaceChange}
          />
          <SetupNavigation
            backLabel="Back to institutions"
            continueLabel="Finish setup"
            onBack={handleContinueToInstitutions}
            onContinue={handleFinishSetup}
            onSkip={handleSkipAccounts}
          />
        </SetupCard>
      </SetupPage>
    );
  }

  return (
    <SetupPage>
      <SetupCard>
        <WorkspaceForm
          initialValues={workspaceDraft}
          error={error}
          formId="workspace-setup-form"
          onSubmit={handleWorkspaceSubmit}
          showSubmitButton={false}
        />
        <SetupNavigation
          backLabel="Back"
          continueLabel="Continue to participants"
          continueType="submit"
          formId="workspace-setup-form"
        />
      </SetupCard>
    </SetupPage>
  );
}
