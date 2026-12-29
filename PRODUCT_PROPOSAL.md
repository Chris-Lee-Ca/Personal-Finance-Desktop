# Personal Finance Desktop

Core product proposal

Status: Proposed  
Platform: macOS desktop  
Initial profile: Personal/Household  
Storage: Local workspace folder containing JSON files  
Data entry: Manual entry only  
External data: One-time exchange-rate and stock-price fetches when generating a current status

## 1. Product goal

Replace a manually maintained household finance spreadsheet with a focused Mac
application for managing institutions, accounts, savings, investments, and
historical financial snapshots.

The application is a local desktop document application. It does not use cloud
accounts, bank login, account aggregation, automatic syncing, or real-time
market updates.

## 2. Core workflow

1. Create a Personal/Household workspace.
2. Register financial institutions.
3. Register one or more accounts under each institution.
4. Open Snapshot Update.
5. Edit all household savings and investment entries from one page.
6. Fetch current exchange rates and stock prices once when needed.
7. Review the calculated values.
8. Click Save.
9. Create a new dated JSON snapshot. 
10. Open Reports to view the latest or a previous snapshot.
11. Customize Reports using configurable widgets.

## 3. Product boundaries

### Included in the initial core

- Personal/Household workspace.
- Household members and ownership.
- Institutions with multiple accounts.
- Account types, currencies, cash, investments, securities, and holdings.
- One-page snapshot update workflow.
- Saved daily or monthly snapshots.
- Current Status generation using one-time external data fetches.
- Reports with historical snapshot tabs.
- Customizable report widgets and layouts.
- Views grouped by account, bank, brokerage, and account type.
- Configurable contribution-room policies consumed by a report widget.
- JSON workspace persistence.
- XLSX report export.

### Phase 2

- Spending tracking.
- Savings goals.
- Planned-versus-actual analysis.

### Later product phase

- Organization workspaces such as corporations, partnerships, and
  non-profits.
- Additional analysis widgets.

### Permanently out of scope

- Direct bank login or account aggregation.
- Automatic transaction syncing.
- Automatic tax filing.
- Investment trading.
- Bill payment.
- Financial advice presented as authoritative advice.
- Cloud sync.
- Mobile applications.
- Automatic sharing with another person.
- Background API polling.
- Spreadsheet or CSV import.

## 4. Document map

Detailed requirements are maintained in separate documents. Each document is
the source of truth for its corresponding section.

### Engineering architecture and relationships

See [ENGINEERING_COMPONENTS.md](ENGINEERING_COMPONENTS.md) for:

- Runtime layers and component responsibilities.
- JSON workspace files and schema relationships.
- Institution, account, participant, snapshot, and report relationships.
- Snapshot save lifecycle.
- Current-value provider boundaries.
- Report widget contracts.
- Implementation phase boundaries.

### User stories and flows

See [USER_STORIES_AND_FLOWS.md](USER_STORIES_AND_FLOWS.md) for:

- Workspace setup.
- Institution registration.
- Account registration.
- Snapshot editing and saving.
- Current Status generation.
- Monthly and daily report browsing.
- Report customization.
- Account, bank, brokerage, and account-type grouping.
- Contribution-room widget behavior.
- Mermaid user-flow diagrams.

### UI design

See [UI_DESIGN.md](UI_DESIGN.md) for:

- Navigation structure.
- Snapshot Update page.
- Reports page and historical report tabs.
- Report customization page.
- Institution and account management views.
- Widget design and interaction rules.
- Loading, saving, error, and empty states.
- Accessibility and responsive behavior.

## 5. Key product decisions

### Institutions before accounts

An institution is created first. Accounts are created under an institution.
One institution can contain multiple bank, brokerage, registered, GIC, cash,
investment, or liability accounts.

### Snapshot-based records

Saving changes creates a new immutable snapshot. Historical snapshots contain
the exact balances, prices, exchange rates, totals, and metadata used at that
time.

Opening a historical report never fetches new market data.

### Current Status versus Reports

Current Status is the only flow that fetches current rates or prices. It fetches
once, generates a calculation, and waits for the user to save it.

Reports display saved snapshots. Reports do not continuously update.

### Widget-based reports

A report is a saved layout of widgets. Widgets can be added, removed, moved,
resized, and configured. A widget may show investments grouped by:

- Account.
- Bank.
- Brokerage.
- Account type.
- Security.
- Participant.

### Contribution-room policies

Contribution room is a general configurable policy system. RRSP, TFSA, and
FHSA are prefilled policy templates, not special hard-coded policy types.
Policies are displayed through a report widget.

## 6. Initial release success criteria

The initial release is successful when a user can:

- Register an institution and multiple accounts under it.
- Enter all household savings and investment values on one page.
- Save a new dated snapshot.
- Generate current values with one-time rate and price fetches.
- Open the latest or any previous report.
- Customize the report layout with widgets.
- View investments by account, bank, brokerage, or account type.
- Reopen a historical report without changing its saved values.
- Export a report to XLSX.

## 7. Recommended implementation order

1. Mac shell and JSON workspace format.
2. Personal/Household workspace and participants.
3. Institution and account management.
4. Snapshot Update page.
5. Current Status calculation and save flow.
6. Reports and historical snapshot tabs.
7. Widget registry and layout customization.
8. Contribution-room policy and widget.
9. XLSX export.
10. Phase 2 Spending and Goals.

