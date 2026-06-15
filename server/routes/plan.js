import { Router } from 'express';
import * as storage from '../services/storage.js';
import * as travelAI from '../services/travelAI.js';
import { numberParam, requireFields } from '../utils/request.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    requireFields(req.body, ['name', 'destination', 'totalBudget', 'from']);
    const { name, destination, totalBudget, from, userId, startDate, endDate } = req.body;

    const budget = numberParam(totalBudget, 'totalBudget');
    const plan = await travelAI.planTrip({ name, destination, totalBudget: budget, from, startDate, endDate });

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
