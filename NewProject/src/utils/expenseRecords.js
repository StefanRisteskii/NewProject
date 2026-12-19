import { nextId } from "./nextId.js";
import { splitAmountEqually } from "./splitAmountEqually.js";

/**
 * Validate an expense input against the current groups, friends and memberships.
 * @param {object} expenseInput - groupId, description, amount, paidById and participantIds.
 * @param {object} data - Shared groups, friends and groupMembers collections.
 * @returns {object} Field-specific error messages, or an empty object on success.
 */
export function validateExpense(expenseInput, data = {}) {
  const { groups, friends, groupMembers } = data ?? {};
  const availableGroups = Array.isArray(groups) ? groups : [];
  const availableFriends = Array.isArray(friends) ? friends : [];
  const availableGroupMembers = Array.isArray(groupMembers) ? groupMembers : [];
  const input =
    expenseInput && typeof expenseInput === "object" && !Array.isArray(expenseInput)
      ? expenseInput
      : {};
  const errors = {};

  if (input.groupId === undefined || input.groupId === null) {
    errors.groupId = "Select a group";
  }

  const groupExists =
    Number.isSafeInteger(input.groupId) &&
    input.groupId > 0 &&
    availableGroups.some((group) => group.id === input.groupId);
  if (!errors.groupId && !groupExists) {
    errors.groupId = "Selected group does not exist";
  }

  if (typeof input.description !== "string" || !input.description.trim()) {
    errors.description = "Description is required";
  } else if (input.description.trim().length < 3) {
    errors.description = "Description must be at least 3 characters";
  }

  const validAmount = Number.isSafeInteger(input.amount) && input.amount > 0;
  if (!validAmount) {
    errors.amount = "Amount must be a positive safe integer";
  }

  const payerExists =
    Number.isSafeInteger(input.paidById) &&
    input.paidById > 0 &&
    availableFriends.some((friend) => friend.id === input.paidById);
  if (input.paidById === undefined || input.paidById === null || !payerExists) {
    errors.paidById = "Select an existing payer";
  } else if (
    groupExists &&
    !availableGroupMembers.some(
      (member) =>
        member.groupId === input.groupId && member.friendId === input.paidById,
    )
  ) {
    errors.paidById = "Payer must belong to the selected group";
  }

  if (!Array.isArray(input.participantIds)) {
    errors.participantIds = "Select at least two participants";
  } else {
    const participantIds = [...input.participantIds];
    const distinctParticipantIds = new Set(participantIds);

    if (distinctParticipantIds.size < 2) {
      errors.participantIds =
        participantIds.length !== distinctParticipantIds.size
          ? "Select at least two distinct participants; duplicates are not allowed"
          : "Select at least two distinct participants";
    } else if (distinctParticipantIds.size !== participantIds.length) {
      errors.participantIds = "Duplicate participants are not allowed";
    }

    if (!errors.participantIds) {
      if (
        participantIds.some(
          (friendId) =>
            !Number.isSafeInteger(friendId) ||
            friendId < 1 ||
            !availableFriends.some((friend) => friend.id === friendId),
        )
      ) {
        errors.participantIds = "All participants must be existing friends";
      } else if (
        groupExists &&
        participantIds.some(
          (friendId) =>
            !availableGroupMembers.some(
              (member) =>
                member.groupId === input.groupId && member.friendId === friendId,
            ),
        )
      ) {
        errors.participantIds =
          "All participants must belong to the selected group";
      }
    }

    if (validAmount && input.amount < participantIds.length) {
      errors.amount = "Amount must be at least 1 MKD per participant";
    }
  }

  return errors;
}

/**
 * Build an expense and its shares using the next IDs from the current records.
 * @param {object} expenseInput - Input accepted by validateExpense.
 * @param {object[]} expenses - Current expense collection.
 * @param {object[]} expenseShares - Current expense share collection.
 * @returns {object} New expense and expenseShares records for a single save.
 */
export function createExpenseRecords(expenseInput, expenses, expenseShares) {
  const expenseId = nextId(expenses);
  const firstShareId = nextId(expenseShares);
  const shares = splitAmountEqually(
    expenseInput.amount,
    expenseInput.participantIds,
  );

  return {
    expense: {
      id: expenseId,
      groupId: expenseInput.groupId,
      description: expenseInput.description.trim(),
      amount: expenseInput.amount,
      paidById: expenseInput.paidById,
    },
    expenseShares: shares.map((share, index) => ({
      id: firstShareId + index,
      expenseId,
      friendId: share.friendId,
      amount: share.amount,
    })),
  };
}
