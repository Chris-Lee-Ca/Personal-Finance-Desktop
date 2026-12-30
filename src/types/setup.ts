/** Identifies the current screen in the workspace setup flow. */
export type SetupStep = "workspace" | "participants" | "institutions" | "accounts";

/** Identifies the page selected in the workspace sidebar. */
export type WorkspacePage =
  | "snapshot-update"
  | "reports"
  | "institutions"
  | "accounts"
  | "settings";

/** Identifies the selected tab inside Settings. */
export type SettingsTab = "general" | "participants";
