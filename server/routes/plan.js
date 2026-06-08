import { Router } from 'express';
import * as storage from '../services/storage.js';
import * as travelAI from '../services/travelAI.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const { name, destination, totalBudget, from = 'New Delhi', userId, startDate, endDate } = req.body;
    if (!name || !destination || !totalBudget) {
      return res.status(400).json({ error: 'name, destination, and totalBudget are required' });
    }

    const budget = Number(totalBudget);
    const plan = await travelAI.planTrip({ name, destination, totalBudget: budget, from, startDate, endDate });

    if (userId) {
      const reminders = await travelAI.generateTripReminders({ destination, budget, name });
      for (const r of reminders) {
        const scheduledAt = r.daysBefore
          ? new Date(Date.now() + r.daysBefore * 86400000)
          : undefined;
        await storage.createNotification({
          userId,
          title: r.title,
          message: r.message,
          type: r.type || 'reminder',
          scheduledAt,
        });
      }
    }

    res.json(plan);
  } catch (err) {
    next(err);
  }
});

export default router;
