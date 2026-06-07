import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '../data/memory.json');

const empty = () => ({
  users: [],
  journal: [],
  budgets: [],
  notifications: [],
  matches: [],
});

let store = empty();

function load() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      store = { ...empty(), ...JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) };
    }
  } catch {
    store = empty();
  }
}

function persist() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2));
}

load();

const id = () => randomUUID();
const now = () => new Date().toISOString();

export const memoryStore = {
  createUser(data) {
    const user = { _id: id(), ...data, createdAt: now(), updatedAt: now() };
    store.users.push(user);
    persist();
    return user;
  },

  findUser(userId) {
    return store.users.find((u) => u._id === userId) || null;
  },

  createJournal(data) {
    const entry = { _id: id(), ...data, createdAt: now(), updatedAt: now() };
    store.journal.unshift(entry);
    persist();
    return entry;
  },

  listJournal(userId) {
    return store.journal.filter((e) => e.userId === userId);
  },

  createBudget(data) {
    const budget = {
      _id: id(),
      expenses: [],
      alertThreshold: 0.9,
      ...data,
      createdAt: now(),
      updatedAt: now(),
    };
    store.budgets.push(budget);
    persist();
    return budget;
  },

  listBudgets(userId) {
    return store.budgets.filter((b) => b.userId === userId);
  },

  addExpense(budgetId, expense) {
    const budget = store.budgets.find((b) => b._id === budgetId);
    if (!budget) return null;
    budget.expenses.push({ ...expense, date: expense.date || now() });
    budget.updatedAt = now();
    persist();
    const spent = budget.expenses.reduce((s, e) => s + e.amount, 0);
    return {
      budget,
      spent,
      alert: spent >= budget.totalBudget * (budget.alertThreshold || 0.9),
    };
  },

  createNotification(data) {
    const n = { _id: id(), read: false, ...data, createdAt: now() };
    store.notifications.unshift(n);
    persist();
    return n;
  },

  listNotifications(userId) {
    return store.notifications.filter((n) => n.userId === userId);
  },

  markNotificationRead(notificationId) {
    const n = store.notifications.find((x) => x._id === notificationId);
    if (n) {
      n.read = true;
      persist();
    }
    return n;
  },

  createMatch(data) {
    const match = { _id: id(), status: 'open', ...data, createdAt: now() };
    store.matches.push(match);
    persist();
    return match;
  },

  searchMatches(destination) {
    const re = new RegExp(destination, 'i');
    return store.matches.filter((m) => re.test(m.destination) && m.status === 'open').slice(0, 20);
  },
};
