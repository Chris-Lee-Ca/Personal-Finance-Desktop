import type { AccountType, InstitutionType } from "../types/workspace.js";

/** Provides the institution types available during registration. */
export const INSTITUTION_TYPES: Array<{
  value: InstitutionType;
  label: string;
}> = [
  { value: "bank", label: "Bank" },
  { value: "brokerage", label: "Brokerage" },
  { value: "insurer", label: "Insurer" },
  { value: "lender", label: "Lender" },
  { value: "custom", label: "Custom" },
];

/** Provides the account types available during registration. */
export const ACCOUNT_TYPES: Array<{ value: AccountType; label: string }> = [
  { value: "chequing", label: "Chequing" },
  { value: "savings", label: "Savings" },
  { value: "registered", label: "Registered" },
  { value: "gic", label: "GIC" },
  { value: "cash", label: "Cash" },
  { value: "investment", label: "Investment" },
  { value: "liability", label: "Liability" },
  { value: "custom", label: "Custom" },
];
