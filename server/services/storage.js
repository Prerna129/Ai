import { isDbReady } from '../config/db.js';
import User from '../models/User.js';
import JournalEntry from '../models/JournalEntry.js';
import Budget from '../models/Budget.js';
import Notification from '../models/Notification.js';
import TripMatch from '../models/TripMatch.js';
import { memoryStore } from '../store/memoryStore.js';

export function storageMode() {
  return isDbReady() ? 'mongodb' : 'memory';
}

export async function createUser(data) {
  if (isDbReady()) return (await User.create(data)).toObject();
  return memoryStore.createUser(data);
}

export async function listJournal(userId) {
  if (isDbReady()) return JournalEntry.find({ userId }).sort({ createdAt: -1 });
  return memoryStore.listJournal(userId);
}

export async function createJournal(data) {
  if (isDbReady()) return (await JournalEntry.create(data)).toObject();
  return memoryStore.createJournal(data);
}

export async function createBudget(data) {
  if (isDbReady()) return (await Budget.create(data)).toObject();
  return memoryStore.createBudget(data);
}

export async function listBudgets(userId) {
  const enrich = (b) => {
    const expenses = b.expenses || [];
    const spent = expenses.reduce((s, e) => s + e.amount, 0);
    const totalBudget = b.totalBudget;
    const alert = spent >= totalBudget * (b.alertThreshold || 0.9);
    return { ...b, spent, remaining: totalBudget - spent, alert };
  };

  if (isDbReady()) {
    const budgets = await Budget.find({ userId });
    return budgets.map((b) => enrich(b.toObject()));
  }
  return memoryStore.listBudgets(userId).map(enrich);
}

export async function addExpense(budgetId, expense) {
  if (isDbReady()) {
    const budget = await Budget.findById(budgetId);
    if (!budget) return null;
    budget.expenses.push(expense);
    await budget.save();
    const spent = budget.expenses.reduce((s, e) => s + e.amount, 0);
    return {
      budget: budget.toObject(),
      spent,
      alert: spent >= budget.totalBudget * budget.alertThreshold,
    };
  }
  return memoryStore.addExpense(budgetId, expense);
}

export async function createNotification(data) {
  if (isDbReady()) return (await Notification.create(data)).toObject();
  return memoryStore.createNotification(data);
}

export async function listNotifications(userId) {
  if (isDbReady()) return Notification.find({ userId }).sort({ createdAt: -1 });
  return memoryStore.listNotifications(userId);
}

export async function markNotificationRead(id) {
  if (isDbReady()) return Notification.findByIdAndUpdate(id, { read: true }, { new: true });
  return memoryStore.markNotificationRead(id);
}

export async function createMatch(data) {
  if (isDbReady()) return (await TripMatch.create(data)).toObject();
  return memoryStore.createMatch(data);
}

export async function searchMatches(destination) {
  if (isDbReady()) {
    return TripMatch.find({ destination: new RegExp(destination, 'i'), status: 'open' }).limit(20);
  }
  return memoryStore.searchMatches(destination);
}
