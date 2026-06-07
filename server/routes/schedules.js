import { Router } from 'express';
import * as travelAI from '../services/travelAI.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { city = 'Delhi' } = req.query;
    const result = await travelAI.getSchedules(city);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
