/**
 * Calculate each member's balance for a group using the shared data collections.
 * @param {number} groupId - ID of the selected group.
 * @param {object} data - Collections from shared state.
 * @param {object[]} data.groupMembers - Memberships with groupId and friendId.
 * @param {object[]} data.expenses - Expenses with id, groupId, paidById and amount.
 * @param {object[]} data.expenseShares - Shares with expenseId, friendId and amount.
 * @param {object[]} data.settlements - Payments with groupId, fromFriendId,
 *   toFriendId and amount.
 * @returns {object[]} One record per member with friendId, totalPaid, totalShare,
 *   totalSent, totalReceived and balance, in membership order. Amounts are in MKD.
 *   Positive balances receive money, negative balances owe money.
 */
export function calculateGroupBalances(
  groupId,
  { groupMembers, expenses, expenseShares, settlements },
) {
  const members = new Map();

  for (const member of groupMembers.filter((member) => member.groupId === groupId)) {
    members.set(member.friendId, {
      friendId: member.friendId,
      totalPaid: 0,
      totalShare: 0,
      totalSent: 0,
      totalReceived: 0,
    });
  }

  const groupExpenses = expenses.filter((expense) => expense.groupId === groupId);
  const expenseIds = new Set(groupExpenses.map((expense) => expense.id));

  for (const expense of groupExpenses) {
    members.get(expense.paidById).totalPaid += expense.amount;
  }

  for (const share of expenseShares) {
    if (expenseIds.has(share.expenseId)) {
      members.get(share.friendId).totalShare += share.amount;
    }
  }

  for (const settlement of settlements) {
    if (settlement.groupId === groupId) {
      members.get(settlement.fromFriendId).totalSent += settlement.amount;
      members.get(settlement.toFriendId).totalReceived += settlement.amount;
    }
  }

  return Array.from(members.values(), (member) => ({
    ...member,
    balance:
      member.totalPaid - member.totalShare + member.totalSent - member.totalReceived,
  }));
}

/**
 * @param {number} groupId - ID of the selected group.
 * @param {object[]} expenses - Shared expense collection.
 * @returns {number} Total expense amount for the group in MKD.
 */
export function calculateTotalExpenses(groupId, expenses) {
  return expenses
    .filter((expense) => expense.groupId === groupId)
    .reduce((total, expense) => total + expense.amount, 0);
}

/**
 * @param {object[]} balances - Records returned by calculateGroupBalances for one group.
 * @returns {number} Sum of positive member balances in MKD.
 */
export function calculateTotalRemainingDebt(balances) {
  return balances.reduce((total, member) => total + Math.max(0, member.balance), 0);
}
