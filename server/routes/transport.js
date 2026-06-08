import { Router } from 'express';
import * as travelAI from '../services/travelAI.js';

const router = Router();

router.get('/search', async (req, res, next) => {
  try {
    const { from = 'New Delhi', to = 'Jaipur', budget = 10000, mode, startDate, endDate } = req.query;
    const result = await travelAI.searchTransport({
      from,
      to,
      budget: Number(budget),
      mode,
      startDate,
      endDate,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
