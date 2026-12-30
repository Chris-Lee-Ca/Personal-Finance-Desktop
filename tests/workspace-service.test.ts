import assert from "node:assert/strict";
import test from "node:test";
import {
  addAccount,
  addInstitution,
  addParticipant,
  createWorkspace,
  removeParticipant,
} from "../src/workspace/index.ts";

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

test("requires an institution before creating an account", () => {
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
    { name: "Example Bank", type: "bank" },
    "institution-1",
  );
  const withAccount = addAccount(
    withInstitution,
    {
      institutionId: "institution-1",
      name: "Savings",
      type: "savings",
      currency: "CAD",
      participantIds: ["participant-2"],
    },
    "account-1",
  );

  assert.equal(withAccount.institutions[0]?.name, "Example Bank");
  assert.equal(withAccount.accounts[0]?.institutionId, "institution-1");
  assert.equal(withAccount.accounts[0]?.owners[0]?.ownershipPercentage, 100);
});

test("does not remove a participant who owns an account", () => {
  const workspace = createWorkspace({
    name: "Lee Household",
    baseCurrency: "CAD",
  });
  const withParticipant = addParticipant(workspace, "Chris Lee", "participant-1");
  const withInstitution = addInstitution(
    withParticipant,
    { name: "Example Bank", type: "bank" },
    "institution-1",
  );
  const withAccount = addAccount(
    withInstitution,
    {
      institutionId: "institution-1",
      name: "Savings",
      type: "savings",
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
    type: "bank",
  });

  assert.throws(
    () =>
      addInstitution(withInstitution, {
        name: " example bank ",
        type: "bank",
      }),
    /already exists/,
  );
});
