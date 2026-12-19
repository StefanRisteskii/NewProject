import { calculateTotalRemainingDebt } from "./groupBalances.js";

/**
 * Generate payment suggestions from the calculated balances of one group.
 * @param {object[]} balances - SI-10 records with unique numeric friendId values
 *   and integer balance amounts in MKD. The total balance must be zero.
 * @returns {object[]} Suggestions with fromFriendId, toFriendId and amount,
 *   ordered by debtor ID and creditor ID. The input records are unchanged.
 * @throws {TypeError} If the balance records or friend IDs are invalid.
 * @throws {RangeError} If debt and credit totals differ or exceed the safe integer range.
 */
export function generateSettlementSuggestions(balances) {
  if (!Array.isArray(balances)) {
    throw new TypeError("balances must be an array");
  }

  const debtors = [];
  const creditors = [];
  const friendIds = new Set();

  for (const member of balances) {
    if (
      !member ||
      !Number.isSafeInteger(member.friendId) ||
      member.friendId < 1 ||
      friendIds.has(member.friendId) ||
      !Number.isSafeInteger(member.balance)
    ) {
      throw new TypeError("Balances require unique positive friend IDs and safe integer amounts");
    }

    friendIds.add(member.friendId);

    if (member.balance < 0) {
      debtors.push({ friendId: member.friendId, remaining: -member.balance });
    } else if (member.balance > 0) {
      creditors.push({ friendId: member.friendId, remaining: member.balance });
    }
  }

  const totalDebt = debtors.reduce((total, debtor) => total + debtor.remaining, 0);
  const totalCredit = calculateTotalRemainingDebt(balances);

  if (!Number.isSafeInteger(totalDebt) || !Number.isSafeInteger(totalCredit)) {
    throw new RangeError("Total debt and credit must be safe integers");
  }

  if (totalDebt !== totalCredit) {
    throw new RangeError("Total debt must equal total credit");
  }

  debtors.sort((a, b) => a.friendId - b.friendId);
  creditors.sort((a, b) => a.friendId - b.friendId);

  const suggestions = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = Math.min(debtor.remaining, creditor.remaining);

    suggestions.push({
      fromFriendId: debtor.friendId,
      toFriendId: creditor.friendId,
      amount,
    });

    debtor.remaining -= amount;
    creditor.remaining -= amount;

    if (debtor.remaining === 0) {
      debtorIndex++;
    }
    if (creditor.remaining === 0) {
      creditorIndex++;
    }
  }

  return suggestions;
}
