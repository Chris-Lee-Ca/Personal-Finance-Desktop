import type {
  Participant,
  WorkspaceFiles,
} from "../../types/workspace.js";

/** Adds a uniquely named household participant to a workspace. */
export function addParticipant(
  files: WorkspaceFiles,
  name: string,
  participantId: string = crypto.randomUUID(),
  now = new Date().toISOString(),
): WorkspaceFiles {
  const participantName = name.trim();

  if (!participantName) {
    throw new Error("Participant name is required.");
  }

  const duplicateParticipant = files.participants.some(
    (participant) =>
      participant.name.trim().toLocaleLowerCase() ===
      participantName.toLocaleLowerCase(),
  );

  if (duplicateParticipant) {
    throw new Error(`A participant named "${participantName}" already exists.`);
  }

  const participant: Participant = {
    id: participantId,
    name: participantName,
    createdAt: now,
  };

  return {
    ...files,
    participants: [...files.participants, participant],
  };
}

/** Removes one participant from a workspace by ID. */
export function removeParticipant(
  files: WorkspaceFiles,
  participantId: string,
): WorkspaceFiles {
  if (!files.participants.some((participant) => participant.id === participantId)) {
    throw new Error("Participant was not found.");
  }

  if (
    files.accounts.some((account) =>
      account.owners.some((owner) => owner.participantId === participantId),
    )
  ) {
    throw new Error(
      "Remove this participant from their accounts before deleting them.",
    );
  }

  return {
    ...files,
    participants: files.participants.filter(
      (participant) => participant.id !== participantId,
    ),
  };
}

/** Updates a participant while preserving its ID and creation timestamp. */
export function updateParticipant(
  files: WorkspaceFiles,
  participantId: string,
  name: string,
): WorkspaceFiles {
  const participantName = name.trim();
  const participant = files.participants.find(
    (candidate) => candidate.id === participantId,
  );

  if (!participant) {
    throw new Error("Participant was not found.");
  }

  if (!participantName) {
    throw new Error("Participant name is required.");
  }

  if (
    files.participants.some(
      (candidate) =>
        candidate.id !== participantId &&
        candidate.name.toLocaleLowerCase() ===
          participantName.toLocaleLowerCase(),
    )
  ) {
    throw new Error(`A participant named "${participantName}" already exists.`);
  }

  return {
    ...files,
    participants: files.participants.map((candidate) =>
      candidate.id === participantId
        ? { ...candidate, name: participantName }
        : candidate,
    ),
  };
}
