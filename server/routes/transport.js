import { Router } from 'express';
import * as travelAI from '../services/travelAI.js';
import { numberParam, requireFields } from '../utils/request.js';

const router = Router();

router.get('/search', async (req, res, next) => {
  try {
    requireFields(req.query, ['from', 'to', 'budget']);
    const { from, to, budget, mode, startDate, endDate } = req.query;
    const result = await travelAI.searchTransport({
      from,
      to,
      budget: numberParam(budget, 'budget'),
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
