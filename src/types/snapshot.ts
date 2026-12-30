import type { InvestmentType } from "./workspace.ts";

/** Stores the fields shared by every snapshot investment entry. */
interface SnapshotEntryBase {
  id: string;
  accountConnectionId: string;
  participantId: string;
  currency: string;
  notes: string;
}

/** Stores a cash balance without stock-only fields. */
export interface CashSnapshotEntry extends SnapshotEntryBase {
  investmentType: "Cash";
  amount: number | null;
}

/** Stores a stock position with security, units, and price. */
export interface StockSnapshotEntry extends SnapshotEntryBase {
  investmentType: "Stock";
  security: string;
  units: number | null;
  price: number | null;
}

/** Stores a GIC value with its security and amount. */
export interface GicSnapshotEntry extends SnapshotEntryBase {
  investmentType: "GIC";
  security: string;
  amount: number | null;
}

/** Stores a bond value with its security and amount. */
export interface BondSnapshotEntry extends SnapshotEntryBase {
  investmentType: "Bond";
  security: string;
  amount: number | null;
}

/** Stores an options position with security, units, and price. */
export interface OptionsSnapshotEntry extends SnapshotEntryBase {
  investmentType: "Options";
  security: string;
  units: number | null;
  price: number | null;
}

/** Stores one investment entry using the fields required by its type. */
export type SnapshotEntry =
  | CashSnapshotEntry
  | StockSnapshotEntry
  | GicSnapshotEntry
  | BondSnapshotEntry
  | OptionsSnapshotEntry;

/** Identifies fields that can be edited across the investment entry union. */
export type SnapshotEntryField =
  | "accountConnectionId"
  | "security"
  | "units"
  | "price"
  | "amount"
  | "currency"
  | "notes";

/** Stores an immutable set of values captured for one date. */
export interface SavedSnapshot {
  id: string;
  date: string;
  entries: SnapshotEntry[];
  createdAt: string;
}
