# Personal Finance Desktop  (Under Development)

A local macOS desktop application for manually recording household accounts,
investment values, and dated financial snapshots.

The project is intentionally local-first:

- Personal/Household workspaces
- Manual data entry
- JSON workspace persistence
- Immutable dated snapshots
- No bank synchronization or automatic trading

## Current status

The application has completed the workspace foundation, setup flow, account
management, and the first Snapshot Update implementation. It is still under
active development and does not yet provide reports, market-price fetching, or
exchange-rate conversion.

## Finished

### Application foundation

- Tauri 2 macOS shell
- React, Vite, TypeScript, and Material UI
- Modular React component structure
- Workspace routing between `/setup` and `/workspace/:workspaceId`
- Local JSON persistence during `npm run dev`
- Tauri persistence through the native command bridge
- Versioned workspace schema and repository utilities

### Workspace setup and settings

- Personal/Household workspace creation
- Base currency selection with searchable currency options and flags
- Participant creation, editing, duplicate validation, and deletion guards
- Back/continue setup navigation
- Skippable institution and account setup
- Settings for workspace name and participants
- Material UI alerts and success snackbars

### Institutions and accounts

The data model is separated into three concepts:

1. Account type
   - User-defined name
   - Registered type: RRSP, TFSA, FHSA, Margin, or Other

2. Account
   - Belongs to an account type
   - Investment type: Cash, Stock, GIC, Bond, or Options
   - Currency and participant ownership

3. Account connection
   - Connects an account to an institution
   - Allows one account to connect to multiple institutions

The UI includes separate CRUD tables for:

- Institutions
- Account types
- Accounts
- Account connections

CRUD dialogs support add, edit, multi-delete, typed `DELETE` confirmation,
validation errors, and success snackbars.

### Snapshot Update

- Snapshot date selection
- Add-entry flow with participant and investment type selection
- Separate tables by participant or account type
- Separate tables for Cash, Stock, GIC, Bond, and Options
- Investment-specific TypeScript entry shapes
- Investment-specific fields:
  - Cash: amount, currency, notes
  - Stock/Options: security, units, price, currency, notes
  - GIC/Bond: security, amount, currency, notes
- Unsaved-change timestamp
- Review total
- Explicit save into immutable dated snapshots
- Dedicated components and entry factories for future investment types

## Data storage

When running with Vite, workspace data is stored in:

```text
.workspace-data/workspace.json
```

The directory is hidden and gitignored. The Vite development server writes the
file through `/api/workspace`; the browser does not write files directly.

The repository layer also supports a multi-file workspace format:

```text
Household.pfinance/
├── manifest.json
├── workspace.json
├── participants.json
├── institutions.json
├── account-types.json
├── accounts.json
├── account-connections.json
├── securities.json
├── holdings.json
├── policies.json
├── snapshots.json
├── current-status/
├── reports/
└── audit/
```

## Remaining work

The following items from `planning/PRODUCT_PROPOSAL.md` are not complete:

1. Current Status calculation and save flow
   - One-time exchange-rate and market-price provider calls
   - Normalized observations with source and timestamp
   - Converted totals and calculation review

2. Reports and historical snapshots
   - Latest and historical report tabs
   - Read-only historical snapshot views
   - Report widgets and calculated totals

3. Widget registry and layout customization
   - Widget catalog
   - Reordering and resizing
   - Widget settings and filters

4. Contribution-room policy and widget

5. XLSX export

6. Phase 2 Spending and Goals

The current Snapshot Update page is therefore a manual-entry foundation; it
does not yet fetch live values or generate the final Current Status report.

## Development

Install dependencies:

```sh
npm install
```

Run the browser development app:

```sh
npm run dev
```

Run the native Tauri development app:

```sh
npx tauri dev
```

Run type checking:

```sh
npm run build
```

Run tests:

```sh
npm test
```

## Planning documents

- [Product proposal](planning/PRODUCT_PROPOSAL.md)
- [Engineering components](planning/ENGINEERING_COMPONENTS.md)
- [User stories and flows](planning/USER_STORIES_AND_FLOWS.md)
- [UI design](planning/UI_DESIGN.md)
