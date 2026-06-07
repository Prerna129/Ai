import { Router } from 'express';
import * as travelAI from '../services/travelAI.js';

const router = Router();

router.get('/search', async (req, res, next) => {
  try {
    const { destination = 'Jaipur', budget = 10000, type } = req.query;
    const result = await travelAI.searchStays({
      destination,
      budget: Number(budget),
      type,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
