# Personal Finance Desktop (Under Development)

A local macOS desktop application for managing household institutions,
accounts, savings, investments, and historical financial snapshots.

The application is designed around:

- Personal/Household workspaces
- Manual financial data entry
- Local JSON workspace files
- Immutable dated snapshots
- One-time exchange-rate and market-price lookups
- Historical reports and configurable widgets

Bank connections, automatic syncing, trading, cloud storage, mobile apps, and
financial advice are out of scope.

## Status

The project is currently establishing the macOS shell and workspace
persistence foundation:

- Tauri 2 macOS shell
- React and Vite frontend
- Versioned workspace JSON schema
- Atomic JSON file writes
- Workspace create/open tests
- Personal/Household setup and participant management
- Institution-first account registration

## Workspace format

Workspaces use the `<name>.pfinance` directory format:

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
├── current-status/
├── snapshots/
├── reports/
└── audit/
```

Historical snapshots contain the rates, prices, and values used at the time
they were saved. Opening a historical report never fetches new market data.

## Development

Install dependencies:

```sh
npm install
```

Run the frontend:

```sh
npm run dev
```

Run type checks:

```sh
npm run build
```

Run tests:

```sh
npm test
```

Build the macOS application with Tauri:

```sh
npx tauri build
```

## Planning documents

- [Product proposal](planning/PRODUCT_PROPOSAL.md)
- [Engineering components](planning/ENGINEERING_COMPONENTS.md)
- [User stories and flows](planning/USER_STORIES_AND_FLOWS.md)
- [UI design](planning/UI_DESIGN.md)
