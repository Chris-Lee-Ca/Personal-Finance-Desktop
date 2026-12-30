# Engineering Component Relationships

This document describes the implementation structure for the Personal/Household
release. Organization workspaces are intentionally excluded from the first
implementation.

## 1. Runtime architecture

```mermaid
flowchart TD
  shell[TauriMacShell] --> ui[ReactUI]
  ui --> commands[ApplicationCommands]
  commands --> domain[DomainServices]
  domain --> repos[TypedRepositories]
  repos --> json[WorkspaceJsonFiles]
  domain --> snapshot[SnapshotService]
  snapshot --> valuation[ValuationService]
  valuation --> rates[ExchangeRateProvider]
  valuation --> prices[MarketPriceProvider]
  domain --> report[ReportService]
  report --> widgets[WidgetRegistry]
  report --> layouts[ReportLayoutStore]
  commands --> export[XlsxExportService]
```

The UI never reads JSON files directly and never calls an external provider.
Commands validate intent, domain services perform calculations, repositories
persist data, and providers are called only by the explicit Current Status
flow.

## 2. Application layers

### Mac shell

Responsibilities:

- Create/open the application window.
- Provide native file and folder selection.
- Provide application menu and quit behavior.
- Expose a narrow bridge to the TypeScript application layer.
- Package and sign the macOS application.

The shell does not contain financial calculations.

### React UI

Responsibilities:

- Render navigation and page layouts.
- Collect and validate user input.
- Display loading, saved, warning, and error states.
- Render editable snapshot rows.
- Render report widgets and customization controls.

Primary pages:

- Workspace picker.
- Institutions.
- Accounts.
- Snapshot Update.
- Reports.
- Customize Report.
- Settings.
- Spending and Goals in phase 2.

### Application commands

Commands are user-intent operations with explicit input and output types:

- `createWorkspace`
- `openWorkspace`
- `createInstitution`
- `createAccount`
- `updateSnapshotEntry`
- `generateCurrentStatus`
- `saveSnapshot`
- `listSnapshots`
- `openReport`
- `saveReportLayout`
- `exportReport`
- `configurePolicy`

Commands coordinate services but do not contain complex financial formulas.

### Domain services

Core services:

- `WorkspaceService`: create, open, close, and validate a workspace.
- `InstitutionService`: register and edit institutions.
- `AccountService`: register accounts under institutions.
- `SnapshotService`: create, validate, and persist snapshots.
- `ValuationService`: calculate converted values and totals.
- `CurrentStatusService`: perform the one-time current-value fetch.
- `ReportService`: build a report from a saved snapshot and layout.
- `WidgetService`: resolve widget configuration and data.
- `PolicyService`: evaluate configurable contribution-room policies.
- `ExportService`: create XLSX output from report data.

## 3. Core relationships

```mermaid
erDiagram
  Workspace ||--o{ Participant : contains
  Workspace ||--o{ Institution : registers
  Institution ||--o{ Account : owns
  Account ||--o{ AccountOwner : has
  Participant ||--o{ AccountOwner : assigned
  Account ||--o{ SnapshotEntry : valued
  Snapshot ||--o{ SnapshotEntry : contains
  Snapshot ||--o{ SnapshotRate : uses
  Snapshot ||--o{ SnapshotPrice : uses
  Workspace ||--o{ Snapshot : saves
  Workspace ||--o{ ReportLayout : configures
  ReportLayout ||--o{ WidgetInstance : places
  WidgetDefinition ||--o{ WidgetInstance : implements
```

Important rules:

- An institution must exist before an account can be created.
- An institution can have many accounts.
- An account belongs to exactly one institution within a workspace.
- A snapshot entry references an account and, when applicable, a security.
- A saved snapshot contains the exact rates and prices used to calculate it.
- A report never recalculates a historical snapshot with current market data.
- A report layout belongs to a workspace and is independent from snapshot data.

## 4. Workspace JSON files

```text
<workspace>.pfinance/
  manifest.json
  workspace.json
  participants.json
  institutions.json
  accounts.json
  securities.json
  holdings.json
  policies.json
  current-status/
    latest.json
  snapshots/
    2027-08-20.json
  reports/
    layouts.json
  audit/
    events.json
```

The file names are implementation details behind repositories. A future schema
change must migrate files by version, validate the result, write a temporary
file, flush it, and atomically rename it.

## 5. Snapshot lifecycle

```mermaid
sequenceDiagram
  participant U as User
  participant UI as SnapshotUpdate
  participant S as SnapshotService
  participant V as ValuationService
  participant P as MarketAndRateProviders
  participant R as JsonRepositories

  U->>UI: Open snapshot update
  UI->>S: Load current editable entries
  S->>R: Read institutions, accounts, and latest entries
  R-->>S: Editable snapshot model
  S-->>UI: Render all savings and investments
  U->>UI: Edit fields
  U->>UI: Request current values
  UI->>S: Generate current status
  S->>P: Fetch rates and prices once
  P-->>S: Values with source and timestamp
  S->>V: Calculate converted totals
  V-->>S: Preview totals
  S-->>UI: Show review state
  U->>UI: Click Save
  UI->>S: Save dated snapshot
  S->>R: Write snapshot JSON
  R-->>S: Persisted snapshot
  S-->>UI: Show saved confirmation
```

Saving is explicit. Editing a field does not create a snapshot until the user
clicks Save. The user chooses the snapshot date; daily and monthly records use
the same mechanism.

## 6. Report and widget relationships

`ReportsPage` selects a snapshot and a `ReportLayout`. The layout contains
ordered `WidgetInstance` records. Each instance references a registered widget
definition and stores its size, position, visibility, grouping, and settings.

Initial widget definitions:

- Total savings.
- Net worth.
- Cash by account.
- Investments by security.
- Investments by account.
- Investments by bank.
- Investments by brokerage.
- Investments by account type.
- Holdings list.
- Asset allocation.
- Snapshot comparison.
- Contribution room.

The contribution-room widget reads a configured policy. RRSP, TFSA, and FHSA
are prefilled policy templates, not special domain types.

## 7. Provider boundaries

`CurrentStatusService` is the only service allowed to call market-price or
exchange-rate providers. It receives the symbols and currencies required by
the editable snapshot, then returns normalized observations. Providers never
receive the user's full workspace or transaction history.

Historical reports do not call providers. They use the saved observations
inside their snapshot JSON.

## 8. Phase boundaries

### Initial core

- Personal/Household workspace.
- Institutions and accounts.
- Participants and ownership.
- Snapshot Update.
- Current Status generation.
- JSON snapshots.
- Reports and widget customization.
- XLSX export.

### Phase 2

- Spending.
- Savings goals.
- Planned-versus-actual analysis.

### Later

- Organization workspace profile.
- Additional analysis widgets.
- Additional provider adapters.

