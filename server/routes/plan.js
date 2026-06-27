import { Router } from 'express';
import * as storage from '../services/storage.js';
import * as travelAI from '../services/travelAI.js';
import { numberParam, requireFields } from '../utils/request.js';

const router = Router();
const PLAN_TIMEOUT_MS = 70000;

function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => {
        const err = new Error('Planner provider timed out');
        err.status = 504;
        reject(err);
      }, timeoutMs);
    }),
  ]);
}

router.post('/', async (req, res, next) => {
  try {
    requireFields(req.body, ['name', 'destination', 'totalBudget', 'from']);
    const {
      name,
      destination,
      totalBudget,
      from,
      userId,
      startDate,
      endDate,
      stayPreferences,
      foodPreferences,
      stayBudgetMin,
      stayBudgetMax,
      route,
    } = req.body;

    const budget = numberParam(totalBudget, 'totalBudget');
    let plan;
    try {
      plan = await withTimeout(
        travelAI.planTrip({
          name,
          destination,
          totalBudget: budget,
          from,
          startDate,
          endDate,
          stayPreferences,
          foodPreferences,
          stayBudgetMin,
          stayBudgetMax,
          route,
        }),
        PLAN_TIMEOUT_MS
      );
    } catch (planErr) {
      console.warn('Falling back to local itinerary shell:', planErr.message);
      plan = travelAI.unavailablePlan({ name, destination, totalBudget: budget, from, startDate, endDate });
    }

    if (userId) {
      const reminders = await travelAI.generateTripReminders({ destination, budget, name });
      for (const r of reminders) {
        const scheduledAt = r.daysBefore
          ? new Date(Date.now() + r.daysBefore * 86400000)
          : undefined;
        try {
          await storage.createNotification({
            userId,
            title: r.title,
            message: r.message,
            type: r.type || 'reminder',
            scheduledAt,
          });
        } catch (notificationErr) {
          console.warn('Skipping trip reminder:', notificationErr.message);
        }
      }
    }

    res.json(plan);
  } catch (err) {
    next(err);
  }
});

export default router;
