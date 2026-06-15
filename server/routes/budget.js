import { Router } from 'express';
import * as storage from '../services/storage.js';
import * as travelAI from '../services/travelAI.js';
import { numberParam, requireFields } from '../utils/request.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    requireFields(req.body, ['userId', 'tripName', 'totalBudget']);
    const budget = await storage.createBudget({
      ...req.body,
      totalBudget: numberParam(req.body.totalBudget, 'totalBudget'),
      dailyBudget: req.body.dailyBudget ? numberParam(req.body.dailyBudget, 'dailyBudget') : undefined,
    });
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
    requireFields(req.body, ['amount', 'category']);
    const result = await storage.addExpense(req.params.id, {
      ...req.body,
      amount: numberParam(req.body.amount, 'amount'),
    });
    if (!result) return res.status(404).json({ error: 'Budget not found' });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/advice', async (req, res, next) => {
  try {
    requireFields(req.body, ['destination', 'totalBudget']);
    const { destination, totalBudget, expenses } = req.body;
    const advice = await travelAI.getBudgetAdvice({
      destination,
      totalBudget: numberParam(totalBudget, 'totalBudget'),
      expenses,
    });
    res.json(advice);
  } catch (err) {
    next(err);
  }
});

export default router;
