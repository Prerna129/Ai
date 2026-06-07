import { Router } from 'express';
import * as storage from '../services/storage.js';
import * as travelAI from '../services/travelAI.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const budget = await storage.createBudget(req.body);
    res.status(201).json({ ...budget, spent: 0, remaining: budget.totalBudget, alert: false });
  } catch (err) {
    next(err);
  }
});

router.get('/:userId', async (req, res, next) => {
  try {
    const budgets = await storage.listBudgets(req.params.userId);
    res.json(budgets);
  } catch (err) {
    next(err);
  }
});

router.post('/:id/expense', async (req, res, next) => {
  try {
    const result = await storage.addExpense(req.params.id, req.body);
    if (!result) return res.status(404).json({ error: 'Budget not found' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/advice', async (req, res, next) => {
  try {
    const { destination, totalBudget, expenses } = req.body;
    const advice = await travelAI.getBudgetAdvice({ destination, totalBudget, expenses });
    res.json(advice);
  } catch (err) {
    next(err);
  }
});

export default router;
