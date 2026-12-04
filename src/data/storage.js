import { mockExpenses } from './mockData.js';

export const STORAGE_KEY = 'expense-tracker-data';
export const BUDGET_STORAGE_KEY = 'expense-tracker-budget';
export const DEFAULT_MONTHLY_BUDGET = 20000;

let memoryFallback = null;
let memoryBudgetFallback = null;

function writeExpenses(expenses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    memoryFallback = null;
  } catch {
    memoryFallback = expenses.map((expense) => ({ ...expense }));
  }
}

function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function isValidExpense(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.amount === 'number' &&
    Number.isFinite(item.amount) &&
    item.amount > 0 &&
    typeof item.categoryId === 'string' &&
    item.categoryId.length > 0 &&
    typeof item.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date)
  );
}

function normalizeExpense(item) {
  return {
    id: item.id,
    amount: item.amount,
    categoryId: item.categoryId,
    date: item.date,
    note: typeof item.note === 'string' ? item.note : '',
    createdAt:
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
        ? item.createdAt
        : 0,
  };
}

function seedFromMock() {
  const seeded = mockExpenses.map((expense) => ({ ...expense }));
  writeExpenses(seeded);
  return seeded;
}

/**
 * Returns all valid expenses from localStorage, seeding with mockExpenses on first load.
 */
export function getExpenses() {
  if (memoryFallback !== null) {
    return memoryFallback.map((expense) => ({ ...expense }));
  }

  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return seedFromMock();
  }

  if (raw === null) {
    return seedFromMock();
  }

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(isValidExpense).map(normalizeExpense);
    }
  } catch {
    // Fall through to re-seed if stored value is corrupted
  }

  return seedFromMock();
}

/**
 * Adds a new expense to localStorage and returns the saved Expense object.
 */
export function addExpense(expense) {
  const expenses = getExpenses();
  const newExpense = {
    id: expense.id || generateId(),
    amount: Number(expense.amount),
    categoryId: expense.categoryId,
    date: expense.date,
    note: typeof expense.note === 'string' ? expense.note : '',
    createdAt:
      typeof expense.createdAt === 'number' && Number.isFinite(expense.createdAt)
        ? expense.createdAt
        : Date.now(),
  };

  const next = [newExpense, ...expenses];
  writeExpenses(next);
  return newExpense;
}

/**
 * Updates an existing expense by id with partial changes and returns it, or null if not found.
 */
export function updateExpense(id, changes) {
  const expenses = getExpenses();
  const index = expenses.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }

  const existing = expenses[index];
  const updated = {
    ...existing,
    ...changes,
    id: existing.id,
    amount:
      changes.amount !== undefined ? Number(changes.amount) : existing.amount,
  };

  const next = [...expenses];
  next[index] = updated;
  writeExpenses(next);
  return updated;
}

/**
 * Deletes an expense by id from localStorage. Returns true if an item was removed.
 */
export function deleteExpense(id) {
  const expenses = getExpenses();
  const next = expenses.filter((item) => item.id !== id);
  if (next.length === expenses.length) {
    return false;
  }

  writeExpenses(next);
  return true;
}

/**
 * Returns the saved monthly budget from localStorage, seeding DEFAULT_MONTHLY_BUDGET on first load.
 */
export function getBudget() {
  if (memoryBudgetFallback !== null) {
    return memoryBudgetFallback;
  }

  let raw = null;
  try {
    raw = localStorage.getItem(BUDGET_STORAGE_KEY);
  } catch {
    memoryBudgetFallback = DEFAULT_MONTHLY_BUDGET;
    return DEFAULT_MONTHLY_BUDGET;
  }

  if (raw !== null) {
    try {
      const parsed = Number(JSON.parse(raw));
      if (Number.isFinite(parsed) && parsed > 0) {
        return parsed;
      }
    } catch {
      // Fall through to seed default budget if stored value is corrupted
    }
  }

  setBudget(DEFAULT_MONTHLY_BUDGET);
  return DEFAULT_MONTHLY_BUDGET;
}

/**
 * Saves a positive monthly budget to localStorage and returns it, or null if invalid.
 */
export function setBudget(amount) {
  const parsed = Math.round(Number(amount) * 100) / 100;
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }

  try {
    localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(parsed));
    memoryBudgetFallback = null;
  } catch {
    memoryBudgetFallback = parsed;
  }

  return parsed;
}
