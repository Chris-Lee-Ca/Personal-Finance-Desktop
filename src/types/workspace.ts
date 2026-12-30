import type { SavedSnapshot } from "./snapshot.js";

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
  | "Bank"
  | "Brokerage"
  | "Insurer"
  | "Lender"
  | "Custom";

/** Stores a registered bank, brokerage, or other institution. */
export interface Institution {
  id: string;
  name: string;
  type: InstitutionType;
  createdAt: string;
}

/** Identifies the registered account type used by an account type record. */
export type AccountTypeCode =
  | "RRSP"
  | "TFSA"
  | "FHSA"
  | "Margin"
  | "Other";

/** Identifies the kind of investment value recorded in an account. */
export type InvestmentType = "Cash" | "Stock" | "GIC" | "Bond" | "Options";

/** Stores one participant's ownership share in an account. */
export interface AccountOwner {
  participantId: string;
  ownershipPercentage: number;
}

/** Stores a named account type such as a household RRSP. */
export interface AccountTypeRecord {
  id: string;
  name: string;
  accountType: AccountTypeCode;
  createdAt: string;
}

/** Stores an investment position and its currency under an account type. */
export interface Account {
  id: string;
  accountTypeId: string;
  investmentType: InvestmentType;
  currency: string;
  owners: AccountOwner[];
  createdAt: string;
}

/** Connects an account type to one institution. */
export interface AccountConnection {
  id: string;
  accountId: string;
  institutionId: string;
  createdAt: string;
}

/** Represents every JSON document that makes up a workspace. */
export interface WorkspaceFiles {
  manifest: WorkspaceManifest;
  workspace: Workspace;
  participants: Participant[];
  institutions: Institution[];
  accountTypes: AccountTypeRecord[];
  accounts: Account[];
  accountConnections: AccountConnection[];
  securities: unknown[];
  holdings: unknown[];
  policies: unknown[];
  snapshots: SavedSnapshot[];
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

/** Contains the values needed to register an account type. */
export interface CreateAccountTypeInput {
  name: string;
  accountType: AccountTypeCode;
}

/** Contains the values needed to register an account under an account type. */
export interface CreateAccountInput {
  accountTypeId: string;
  investmentType: InvestmentType;
  currency: string;
  participantIds: string[];
}

/** Contains the IDs needed to connect an account type to an institution. */
export interface CreateAccountConnectionInput {
  accountId: string;
  institutionId: string;
}
