# UI Design Decision

## 1. Design direction

The application should feel like a focused Mac productivity tool: calm,
structured, keyboard-friendly, and optimized for repeated data entry. It
should not look like a trading terminal or a social dashboard.

The core design principle is:

> Edit financial records in one focused workspace, then inspect them through
> customizable reports.

## 2. Navigation

Use a persistent left sidebar:

1. Snapshot Update
2. Reports
3. Institutions
4. Accounts
5. Settings

Phase 2 adds:

6. Spending
7. Goals

The sidebar always shows the active Personal/Household workspace and provides
workspace switching. It does not expose Organization terminology in the
initial release.

## 3. Page decisions

### Snapshot Update

This is the primary working page.

- Dense editable table.
- One row per account balance or investment holding.
- Group rows by institution, then account.
- Show participant ownership where relevant.
- Allow inline editing for every user-maintained field.
- Provide Add Entry and Remove Entry actions.
- Keep Save disabled until there are changes.
- Show a clear unsaved-changes indicator.
- Keep Fetch Current Values separate from Save.
- Show a review panel before creating the snapshot.

Suggested columns:

- Institution.
- Account.
- Account type.
- Participant.
- Security.
- Units.
- Price.
- Currency.
- Converted value.
- Notes.

### Reports

Reports is a document viewer, not a live dashboard.

- A horizontal report-date tab bar sits below the page header.
- The newest saved snapshot is selected by default.
- Each widget has a title, value/content area, and overflow menu.
- Widgets use a grid and can be resized.
- The report never fetches external data.
- Empty states explain how to create the first snapshot.

### Customize Report

This is a dedicated page rather than a modal because layout customization is
a complete task.

Left side:

- Available widget catalog.
- Widget descriptions.
- Add button.

Main area:

- Reorderable report canvas.
- Resize handles.
- Drop zones.
- Hidden-widget indicators.

Right side:

- Selected widget settings.
- Grouping.
- Account/institution scope.
- Participant scope.
- Display format.
- Chart/table choice where supported.

Actions:

- Save Layout.
- Cancel Changes.
- Reset Layout.

### Institutions

Institutions are managed before accounts.

- List institutions grouped by type.
- Show institution total.
- Show account count.
- Add Institution as the primary action.
- Open institution detail to add accounts.

### Accounts

Accounts support four presentation modes:

- By Account.
- By Bank.
- By Brokerage.
- By Account Type.

The modes are view controls, not different data models. The account detail
page always shows its parent institution.

## 4. Widget design

Widgets are independent report components with a common contract:

- Widget type.
- Title.
- Position.
- Size.
- Visibility.
- Snapshot scope.
- Grouping.
- Formatting settings.

Initial widgets:

- Total Savings.
- Net Worth.
- Savings by Institution.
- Savings by Account.
- Investments by Security.
- Investments by Bank.
- Investments by Brokerage.
- Investments by Account Type.
- Holdings Table.
- Asset Allocation.
- Snapshot Comparison.
- Contribution Room.

Widget behavior:

- A widget must show the snapshot date it represents.
- A widget must state when a value is calculated.
- A widget table must support drill-down.
- A chart must have a corresponding accessible data list.
- A widget should never silently use current values for a historical report.

## 5. Visual hierarchy

Use three levels:

1. Page title and snapshot context.
2. Primary totals and key actions.
3. Detailed tables, charts, and supporting metadata.

Exact monetary values take priority over charts. Charts summarize; tables
reconcile.

## 6. Interaction rules

- Use inline editing for snapshot rows.
- Use dialogs only for creation, destructive actions, or complex settings.
- Save is explicit and visible.
- Warn before leaving Snapshot Update with unsaved edits.
- Use undo where a user action can remove or overwrite multiple records.
- Never hide the source date, currency, rate, or price behind a tooltip only.
- Use text and icons in addition to color for gains, losses, warnings, and
  stale values.
- Support keyboard navigation and copy/paste within editable tables.

## 7. States

### Empty workspace

Explain the sequence:

1. Add institution.
2. Add account.
3. Add snapshot entries.
4. Save the first report.

### Unsaved snapshot

Show:

- Number of changed rows.
- Last saved snapshot date.
- Save button.
- Discard button.

### Current-value fetch

Show:

- Fetch in progress.
- Provider response timestamp.
- Missing values.
- Manual overrides.
- Confirm and apply action.

### Historical report

Show:

- Snapshot date.
- Saved status.
- “Historical values” label.
- No refresh action inside the report.

### No report layout

Open the default layout with a prompt to customize it. Do not require layout
customization before a user can view financial data.

## 8. Responsive behavior

The initial target is a Mac desktop window. The layout should still behave
reasonably when resized:

- Sidebar can collapse.
- Report grid reduces columns.
- Snapshot table allows horizontal scrolling.
- Widget settings move below the canvas when width is limited.

Mobile layout is not a product requirement.

## 9. Accessibility

- Meet accessible contrast requirements.
- Every input has a visible label.
- Every widget has a heading.
- Keyboard focus is visible.
- Tables expose headers and row relationships.
- Charts provide a text summary or equivalent table.
- Color is never the only indicator of status.

