# User Stories and Application Flows

This document describes how a Personal/Household user accomplishes the core
tasks. Organization workflows are not included in the initial release.

## 1. Core user flow

```mermaid
sequenceDiagram
  actor User
  participant App as MacApplication
  participant Institutions as InstitutionAccountPages
  participant Snapshot as SnapshotUpdatePage
  participant Providers as RateAndPriceProviders
  participant Storage as JsonWorkspace
  participant Reports as ReportsPage

  User->>App: Open application
  App-->>User: Show workspace picker
  User->>App: Select or create Personal/Household workspace
  App->>Storage: Open workspace JSON files
  Storage-->>App: Return workspace data
  App-->>User: Show workspace
  User->>Institutions: Open institution management
  User->>Institutions: Register institutions
  User->>Institutions: Register accounts under institutions
  Institutions->>Storage: Save institution and account records
  Storage-->>Institutions: Confirm saved records
  User->>Snapshot: Open Snapshot Update
  Snapshot->>Storage: Load savings and investment entries
  Storage-->>Snapshot: Return editable entries
  User->>Snapshot: Edit savings and investment fields
  User->>Snapshot: Request current rates and prices
  Snapshot->>Providers: Fetch rates and prices once
  Providers-->>Snapshot: Return values with source and timestamp
  Snapshot-->>User: Show calculated values for review
  User->>Snapshot: Click Save
  Snapshot->>Storage: Create dated JSON snapshot
  Storage-->>Snapshot: Confirm new snapshot
  User->>Reports: Open Reports
  Reports->>Storage: Load latest or selected snapshot
  Storage-->>Reports: Return saved snapshot
  Reports-->>User: Show report widgets
  User->>Reports: Choose report date or customize widgets
```

## 2. First-time setup

### Story

As a person managing my household finances, I want to create a private
Personal/Household workspace so that I can record my family's institutions,
accounts, savings, and investments.

### Flow

1. Open the application.
2. Select Create Workspace.
3. Select Personal/Household.
4. Enter workspace name and base currency.
5. Add household members.
6. Finish setup and open Institutions.

### Expected result

The workspace exists as a JSON folder and contains no accounts until the user
creates them.

## 3. Register an institution

### Story

As a user, I want to register a bank or brokerage before creating accounts so
that my accounts are organized under the correct institution.

### Flow

1. Open Institutions.
2. Select Add Institution.
3. Enter institution name.
4. Select institution type: bank, brokerage, insurer, lender, or custom.
5. Save.
6. View the institution detail page.

### Expected result

The institution appears in the institution list with zero or more accounts.
The user can add multiple accounts to it.

## 4. Register an account

### Story

As a user, I want to create multiple accounts under one institution so that
my chequing, savings, registered, GIC, and investment accounts are separated
but still grouped correctly.

### Flow

1. Open an institution.
2. Select Add Account.
3. Enter account name.
4. Select account type.
5. Select currency.
6. Assign one or more household members and ownership percentages.
7. Save.
8. Repeat for every account at the institution.

### Expected result

The account appears under the institution and in account-level views. The
institution total is calculated from its accounts.

## 5. Update a snapshot

### Story

As a user, I want one page containing every savings and investment entry for
my household so that I can update my financial position efficiently.

### Flow

1. Open Snapshot Update.
2. Choose a snapshot date.
3. Review all accounts and investment entries in one editable list.
4. Edit balances, security units, cost basis, prices, currencies, or notes.
5. Add a missing entry if required.
6. Select Fetch Current Values when current prices or rates are needed.
7. Review provider values, timestamps, and manual overrides.
8. Review calculated totals.
9. Select Save.

### Expected result

A new JSON snapshot is created. Existing snapshots are not overwritten. The
snapshot date can be daily, monthly, or any date the user chooses.

## 6. View the latest report

### Story

As a user, I want Reports to open on my latest saved snapshot so that I can
quickly understand my current financial position.

### Flow

1. Open Reports.
2. The latest saved snapshot is selected automatically.
3. The selected report layout renders its widgets.
4. Review total savings, investments, allocation, and account summaries.
5. Select a widget to open its detail view.

### Expected result

The report uses only the saved snapshot values. It does not fetch current
prices merely because the user opened Reports.

## 7. Browse previous reports

### Story

As a user, I want to switch between saved reports like browser tabs so that I
can compare different dates without losing my place.

### Flow

1. Open Reports.
2. See a horizontal report-date tab bar at the top.
3. Select the latest report or any previous report date.
4. The report widgets re-render using that snapshot.
5. Select another date to compare manually.

### Expected result

Each report tab identifies its snapshot date. Switching tabs never fetches
external data and never changes saved records.

## 8. Customize report layout

### Story

As a user, I want to choose which widgets appear and where they appear so that
Reports matches my priorities.

### Flow

1. Open Reports.
2. Select Customize Report.
3. View the available widget list.
4. Add a widget.
5. Drag the widget to a position.
6. Resize the widget.
7. Configure its grouping and filters.
8. Hide or remove widgets that are not useful.
9. Save the layout.
10. Return to Reports.

### Expected result

The layout is saved separately from financial snapshots. The same layout can
display different snapshot dates.

## 9. Analyze investments by different grouping

### Story

As a user, I want to see my investments by account, bank, brokerage, or
account type so that I can understand the same data from different angles.

### Flow

1. Open the Investments widget.
2. Open the grouping control.
3. Select Account, Bank, Brokerage, or Account Type.
4. Review the grouped values and percentages.
5. Select a group to drill into its accounts or holdings.

### Expected result

Only the presentation grouping changes. Holdings and ownership records remain
unchanged.

## 10. Configure contribution-room widget

### Story

As a user, I want contribution-room rules to be configured once and shown in
a report widget.

### Flow

1. Open Settings.
2. Open Contribution Policies.
3. Select a prefilled RRSP, TFSA, or FHSA template, or create a custom policy.
4. Edit annual room, carry-forward, contributions, withdrawals, and
   adjustments.
5. Save the policy.
6. Open Reports.
7. Add or configure the Contribution Room widget.

### Expected result

The widget displays a calculation breakdown from the selected policy. The
policy is not a special hard-coded account type.

## 11. Phase 2 stories

Spending and goals are deliberately outside the core snapshot workflow.

### Spending

As a user, I want to categorize income and expenses so that I can understand
cash flow and saving behavior.

### Goals

As a user, I want to define a travel, support, or other target so that I can
track progress independently from account valuation.

These features can consume snapshot and transaction data but must not block the
initial institutions, accounts, snapshots, and Reports release.

