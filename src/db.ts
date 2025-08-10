import Dexie, { Table } from 'dexie';
import { Budget, Category, Transaction } from './types';
import { monthKey } from './utils';

class BudgetDB extends Dexie {
  transactions!: Table<Transaction, string>;
  categories!: Table<Category, string>;
  budgets!: Table<Budget, string>;

  constructor() {
    super('budget-tracker');
    this.version(1).stores({
      transactions: 'id, month, date, categoryId, type, amount',
      categories: 'id, name, type',
      budgets: 'id, month, categoryId'
    });
  }
}

export const db = new BudgetDB();

export const DEFAULT_CATEGORIES: Category[] = [
  { id: crypto.randomUUID(), name: 'Groceries', emoji: '🛒', color: '#60a5fa', type: 'expense' },
  { id: crypto.randomUUID(), name: 'Transport', emoji: '🚌', color: '#f59e0b', type: 'expense' },
  { id: crypto.randomUUID(), name: 'Dining', emoji: '🍽️', color: '#ef4444', type: 'expense' },
  { id: crypto.randomUUID(), name: 'Shopping', emoji: '🛍️', color: '#a78bfa', type: 'expense' },
  { id: crypto.randomUUID(), name: 'Rent', emoji: '🏠', color: '#10b981', type: 'expense' },
  { id: crypto.randomUUID(), name: 'Utilities', emoji: '💡', color: '#f43f5e', type: 'expense' },
  { id: crypto.randomUUID(), name: 'Entertainment', emoji: '🎮', color: '#22c55e', type: 'expense' },
  { id: crypto.randomUUID(), name: 'Health', emoji: '💊', color: '#8b5cf6', type: 'expense' },
  { id: crypto.randomUUID(), name: 'Salary', emoji: '💼', color: '#14b8a6', type: 'income' },
  { id: crypto.randomUUID(), name: 'Other Income', emoji: '💸', color: '#06b6d4', type: 'income' }
];

export async function initDB() {
  const count = await db.categories.count();
  if (count === 0) {
    await db.categories.bulkAdd(DEFAULT_CATEGORIES);
  }
}

export async function addTransaction(t: Omit<Transaction, 'id'|'createdAt'|'updatedAt'|'month'>) {
  const now = Date.now();
  return db.transactions.add({
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    month: monthKey(t.date),
    ...t
  });
}

export async function removeTransaction(id: string) {
  return db.transactions.delete(id);
}

export async function upsertBudget(month: string, categoryId: string, limit: number) {
  const id = `${month}_${categoryId}`;
  return db.budgets.put({ id, month, categoryId, limit });
}

export async function getMonthData(ym: string) {
  const [txs, budgets, categories] = await Promise.all([
    db.transactions.where('month').equals(ym).toArray(),
    db.budgets.where('month').equals(ym).toArray(),
    db.categories.toArray()
  ]);
  txs.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt - a.createdAt));
  return { txs, budgets, categories };
}

export async function exportJSON() {
  const [transactions, categories, budgets] = await Promise.all([
    db.transactions.toArray(),
    db.categories.toArray(),
    db.budgets.toArray()
  ]);
  return {
    $schema: 'https://example.com/budget-tracker.schema.json',
    version: 1,
    exportedAt: new Date().toISOString(),
    transactions,
    categories,
    budgets
  };
}

export async function importJSON(data: any) {
  if (!data || !Array.isArray(data.transactions) || !Array.isArray(data.categories) || !Array.isArray(data.budgets)) {
    throw new Error('Invalid file format');
  }
  await db.transaction('rw', db.transactions, db.categories, db.budgets, async () => {
    await db.transactions.clear();
    await db.categories.clear();
    await db.budgets.clear();
    await db.categories.bulkAdd(data.categories);
    await db.transactions.bulkAdd(data.transactions);
    await db.budgets.bulkAdd(data.budgets);
  });
}

export async function resetAll() {
  await db.transaction('rw', db.transactions, db.categories, db.budgets, async () => {
    await db.transactions.clear();
    await db.categories.clear();
    await db.budgets.clear();
  });
  await initDB();
}