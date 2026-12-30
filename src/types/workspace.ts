/** Identifies the kind of workspace the application supports. */
export type WorkspaceProfile = "personal-household";

/** Stores metadata used to validate and migrate a workspace. */
export interface WorkspaceManifest {
  schemaVersion: number;
  workspaceId: string;
  profile: WorkspaceProfile;
  createdAt: string;
  updatedAt: string;
}

/** Stores the settings a user chooses when creating a workspace. */
export interface Workspace {
  id: string;
  name: string;
  profile: WorkspaceProfile;
  baseCurrency: string;
}

/** Represents one person in a household workspace. */
export interface Participant {
  id: string;
  name: string;
  createdAt: string;
}

/** Identifies the kind of financial institution. */
export type InstitutionType =
  | "bank"
  | "brokerage"
  | "insurer"
  | "lender"
  | "custom";

/** Stores a registered bank, brokerage, or other institution. */
export interface Institution {
  id: string;
  name: string;
  type: InstitutionType;
  createdAt: string;
}

/** Identifies the kind of account held at an institution. */
export type AccountType =
  | "chequing"
  | "savings"
  | "registered"
  | "gic"
  | "cash"
  | "investment"
  | "liability"
  | "custom";

/** Stores one participant's ownership share in an account. */
export interface AccountOwner {
  participantId: string;
  ownershipPercentage: number;
}

/** Stores an account and the institution that owns it. */
export interface Account {
  id: string;
  institutionId: string;
  name: string;
  type: AccountType;
  currency: string;
  owners: AccountOwner[];
  createdAt: string;
}

/** Represents every JSON document that makes up a workspace. */
export interface WorkspaceFiles {
  manifest: WorkspaceManifest;
  workspace: Workspace;
  participants: Participant[];
  institutions: Institution[];
  accounts: Account[];
  securities: unknown[];
  holdings: unknown[];
  policies: unknown[];
}

/** Contains the values entered during workspace setup. */
export interface CreateWorkspaceInput {
  name: string;
  baseCurrency: string;
}

/** Contains the values needed to register an institution. */
export interface CreateInstitutionInput {
  name: string;
  type: InstitutionType;
}

/** Contains the values needed to register an account. */
export interface CreateAccountInput {
  institutionId: string;
  name: string;
  type: AccountType;
  currency: string;
  participantIds: string[];
}
