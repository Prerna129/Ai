import { Router } from 'express';
import * as travelAI from '../services/travelAI.js';
import { numberParam, requireFields } from '../utils/request.js';

const router = Router();

router.get('/search', async (req, res, next) => {
  try {
    requireFields(req.query, ['destination', 'budget']);
    const { destination, budget, type } = req.query;
    const result = await travelAI.searchStays({
      destination,
      budget: numberParam(budget, 'budget'),
      type,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
