import { calculateGroupBalances, calculateTotalRemainingDebt } from "./groupBalances.js";
import { generateSettlementSuggestions } from "./settlementSuggestions.js";
import { nextId } from "./nextId.js";

/** Calculate the current debt and suggested payments using the SI-10/11 utilities. */
export function calculateSettlementSummary(groupId, data) {
  try {
    const balances = calculateGroupBalances(groupId, data);
    const suggestions = generateSettlementSuggestions(balances);

    return {
      suggestions,
      remainingDebt: calculateTotalRemainingDebt(balances),
      error: "",
    };
  } catch {
    return {
      suggestions: [],
      remainingDebt: null,
      error: "Unable to calculate payments because the group balances are inconsistent.",
    };
  }
}

/**
 * Validate a full suggested payment against the latest shared data and build a record.
 * Returns { success: true, settlement } or { success: false, error }.
 * The input collections remain unchanged.
 */
export function createSettlementRecord(payment, data) {
  const { groupId, fromFriendId, toFriendId, amount } = payment ?? {};
  const { groups, friends, groupMembers, settlements, selectedGroupId } = data;

  if (groupId !== selectedGroupId || !groups.some((group) => group.id === groupId)) {
    return { success: false, error: "Select a valid group before recording a payment." };
  }

  if (fromFriendId === toFriendId) {
    return { success: false, error: "A member cannot pay themselves." };
  }

  const memberIds = new Set(
    groupMembers.filter((member) => member.groupId === groupId).map((member) => member.friendId),
  );
  if (
    !memberIds.has(fromFriendId) ||
    !memberIds.has(toFriendId) ||
    !friends.some((friend) => friend.id === fromFriendId) ||
    !friends.some((friend) => friend.id === toFriendId)
  ) {
    return { success: false, error: "Both members must belong to the selected group." };
  }

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return { success: false, error: "The payment amount must be a positive whole number in MKD." };
  }

  const { suggestions, error } = calculateSettlementSummary(groupId, data);
  if (error) {
    return { success: false, error };
  }

  const validSuggestion = suggestions.some(
    (suggestion) =>
      suggestion.fromFriendId === fromFriendId &&
      suggestion.toFriendId === toFriendId &&
      suggestion.amount === amount,
  );
  if (!validSuggestion) {
    return { success: false, error: "This payment suggestion is no longer current. Choose an updated suggestion." };
  }

  return {
    success: true,
    settlement: { id: nextId(settlements), groupId, fromFriendId, toFriendId, amount },
  };
}
