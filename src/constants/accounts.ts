import type {
  AccountTypeCode,
  InstitutionType,
  InvestmentType,
} from "../types/workspace.js";

/** Provides the institution types available during registration. */
export const INSTITUTION_TYPES: Array<{
  value: InstitutionType;
  label: string;
}> = [
  { value: "Bank", label: "Bank" },
  { value: "Brokerage", label: "Brokerage" },
  { value: "Insurer", label: "Insurer" },
  { value: "Lender", label: "Lender" },
  { value: "Custom", label: "Custom" },
];

/** Provides the registered account types available during registration. */
export const ACCOUNT_TYPES: Array<{ value: AccountTypeCode; label: string }> = [
  { value: "RRSP", label: "RRSP" },
  { value: "TFSA", label: "TFSA" },
  { value: "FHSA", label: "FHSA" },
  { value: "Margin", label: "Margin" },
  { value: "Other", label: "Other" },
];

/** Provides the investment types available for snapshot values. */
export const INVESTMENT_TYPES: Array<{
  value: InvestmentType;
  label: string;
}> = [
  { value: "Cash", label: "Cash" },
  { value: "Stock", label: "Stock" },
  { value: "GIC", label: "GIC" },
  { value: "Bond", label: "Bond" },
  { value: "Options", label: "Options" },
];
