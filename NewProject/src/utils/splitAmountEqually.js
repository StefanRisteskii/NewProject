export function splitAmountEqually(amount, friendIds) {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new RangeError("amount must be a non-negative safe integer");
  }

  if (!Array.isArray(friendIds) || friendIds.length === 0) {
    throw new TypeError("friendIds must be a non-empty array");
  }

  if (
    friendIds.some((friendId) => !Number.isSafeInteger(friendId) || friendId < 1)
  ) {
    throw new TypeError("friendIds must contain positive safe integers");
  }

  if (new Set(friendIds).size !== friendIds.length) {
    throw new TypeError("friendIds must be unique");
  }

  const sortedFriendIds = [...friendIds].sort((a, b) => a - b);
  const baseShare = Math.floor(amount / sortedFriendIds.length);
  const remainder = amount % sortedFriendIds.length;

  return sortedFriendIds.map((friendId, index) => ({
    friendId,
    amount: baseShare + (index < remainder ? 1 : 0),
  }));
}
