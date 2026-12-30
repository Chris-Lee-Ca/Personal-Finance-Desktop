import assert from "node:assert/strict";
import test from "node:test";
import {
  getInvestmentFields,
  getSnapshotTableColumns,
} from "../src/components/snapshot/snapshotView.ts";
import {
  addAccount,
  addAccountConnection,
  addAccountType,
  addInstitution,
  addParticipant,
  createWorkspace,
  removeParticipant,
} from "../src/workspace/index.ts";

test("uses account columns for participant tables and participant columns for account-type tables", () => {
  const participantColumns = getSnapshotTableColumns("participant");
  const accountTypeColumns = getSnapshotTableColumns("accountType");

  assert.ok(participantColumns.includes("account"));
  assert.ok(!participantColumns.includes("participant"));
  assert.ok(accountTypeColumns.includes("participant"));
  assert.ok(!accountTypeColumns.includes("account"));
});

test("uses investment-specific fields for snapshot tables", () => {
  assert.deepEqual(getInvestmentFields("Cash"), ["amount", "currency", "notes"]);
  assert.deepEqual(getInvestmentFields("Stock"), [
    "security",
    "units",
    "price",
    "currency",
    "notes",
  ]);
});

test("creates a normalized Personal/Household workspace", () => {
  const workspace = createWorkspace({
    name: "  Lee Household ",
    baseCurrency: "cad",
  });

  assert.equal(workspace.workspace.name, "Lee Household");
  assert.equal(workspace.workspace.baseCurrency, "CAD");
  assert.equal(workspace.manifest.profile, "personal-household");
});

test("adds and removes household participants", () => {
  const workspace = createWorkspace({
    name: "Lee Household",
    baseCurrency: "CAD",
  });
  const withParticipant = addParticipant(
    workspace,
    "  Chris Lee ",
    "participant-1",
    "2026-12-29T00:00:00.000Z",
  );

  assert.deepEqual(withParticipant.participants, [
    {
      id: "participant-1",
      name: "Chris Lee",
      createdAt: "2026-12-29T00:00:00.000Z",
    },
  ]);
  assert.deepEqual(removeParticipant(withParticipant, "participant-1").participants, []);
});

test("rejects incomplete workspace setup", () => {
  assert.throws(
    () => createWorkspace({ name: "Household", baseCurrency: "Canadian dollars" }),
    /three-letter code/,
  );
  assert.throws(
    () => createWorkspace({ name: " ", baseCurrency: "CAD" }),
    /Workspace name is required/,
  );
});

test("rejects a duplicate workspace name without regard to case", () => {
  assert.throws(
    () =>
      createWorkspace(
        { name: "Lee Household", baseCurrency: "CAD" },
        [" lee household "],
      ),
    /already exists/,
  );
});

test("rejects a duplicate participant name without regard to case", () => {
  const workspace = createWorkspace({
    name: "Lee Household",
    baseCurrency: "CAD",
  });
  const withParticipant = addParticipant(
    workspace,
    "Chris Lee",
    "participant-1",
  );

  assert.throws(
    () => addParticipant(withParticipant, " chris lee "),
    /participant named "chris lee" already exists/,
  );
});

test("creates an account type and connects it to an institution", () => {
  const workspace = createWorkspace({
    name: "Lee Household",
    baseCurrency: "CAD",
  });
  const withParticipant = addParticipant(
    workspace,
    "Chris Lee",
    "participant-2",
  );
  const withInstitution = addInstitution(
    withParticipant,
    { name: "Example Bank", type: "Bank" },
    "institution-1",
  );
  const withAccountType = addAccountType(
    withInstitution,
    {
      name: "Retirement savings",
      accountType: "RRSP",
    },
    "account-type-1",
  );
  const withAccount = addAccount(
    withAccountType,
    {
      accountTypeId: "account-type-1",
      investmentType: "Cash",
      currency: "CAD",
      participantIds: ["participant-2"],
    },
    "account-1",
  );
  const withConnection = addAccountConnection(
    withAccount,
    { accountId: "account-1", institutionId: "institution-1" },
    "connection-1",
  );

  assert.equal(withConnection.institutions[0]?.name, "Example Bank");
  assert.equal(withConnection.accounts[0]?.investmentType, "Cash");
  assert.equal(withConnection.accountConnections[0]?.institutionId, "institution-1");
  assert.equal(withConnection.accounts[0]?.owners[0]?.ownershipPercentage, 100);
});

test("does not remove a participant who owns an account", () => {
  const workspace = createWorkspace({
    name: "Lee Household",
    baseCurrency: "CAD",
  });
  const withParticipant = addParticipant(workspace, "Chris Lee", "participant-1");
  const withInstitution = addInstitution(
    withParticipant,
    { name: "Example Bank", type: "Bank" },
    "institution-1",
  );
  const withAccountType = addAccountType(
    withParticipant,
    {
      name: "Retirement savings",
      accountType: "RRSP",
    },
    "account-type-1",
  );
  const withAccount = addAccount(
    withAccountType,
    {
      accountTypeId: "account-type-1",
      investmentType: "Cash",
      currency: "CAD",
      participantIds: ["participant-1"],
    },
    "account-1",
  );

  assert.throws(
    () => removeParticipant(withAccount, "participant-1"),
    /Remove this participant from their accounts/,
  );
});

test("rejects duplicate institution names", () => {
  const workspace = createWorkspace({
    name: "Lee Household",
    baseCurrency: "CAD",
  });
  const withInstitution = addInstitution(workspace, {
    name: "Example Bank",
    type: "Bank",
  });

  assert.throws(
    () =>
      addInstitution(withInstitution, {
        name: " example bank ",
        type: "Bank",
      }),
    /already exists/,
  );
});
