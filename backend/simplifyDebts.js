class MaxHeap {
  constructor() {
    this.heap = [];
  }
  push(item) {
    this.heap.push(item);
    this.heap.sort((a, b) => b.amount - a.amount); // Keeps largest amount at index 0
  }
  pop() {
    return this.heap.shift();
  }
  size() {
    return this.heap.length;
  }
}

export function simplifyDebts(expenses) {
  const netBalance = {};

  // 1. Calculate net balance for every user: + means owed money, - means owes money
  for (const { paidBy, amount, splitBetween } of expenses) {
    const share = amount / splitBetween.length;
    netBalance[paidBy] = (netBalance[paidBy] || 0) + amount;

    for (const person of splitBetween) {
      netBalance[person] = (netBalance[person] || 0) - share;
    }
  }

  const creditors = new MaxHeap();
  const debtors = new MaxHeap();

  // 2. Separate into creditors and debtors
  for (const [person, balance] of Object.entries(netBalance)) {
    const rounded = Math.round(balance * 100) / 100;
    if (rounded > 0) creditors.push({ person, amount: rounded });
    else if (rounded < 0) debtors.push({ person, amount: -rounded });
  }

  const settlements = [];

  // 3. Greedily settle largest debt with largest credit
  while (creditors.size() > 0 && debtors.size() > 0) {
    const maxCredit = creditors.pop();
    const maxDebt = debtors.pop();

    const settledAmount = Math.min(maxCredit.amount, maxDebt.amount);
    settlements.push({
      from: maxDebt.person,
      to: maxCredit.person,
      amount: Number(settledAmount.toFixed(2)),
    });

    const remCredit = Number((maxCredit.amount - settledAmount).toFixed(2));
    const remDebt = Number((maxDebt.amount - settledAmount).toFixed(2));

    if (remCredit > 0)
      creditors.push({ person: maxCredit.person, amount: remCredit });
    if (remDebt > 0) debtors.push({ person: maxDebt.person, amount: remDebt });
  }

  return {
    rawTransactionCount: expenses.reduce(
      (sum, e) => sum + e.splitBetween.length,
      0,
    ),
    simplifiedCount: settlements.length,
    settlements,
  };
}
