import { Router } from 'express';
import * as travelAI from '../services/travelAI.js';
import { requireFields } from '../utils/request.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    requireFields(req.query, ['destination']);
    const { destination, type } = req.query;
    const result = await travelAI.getDining(destination, type);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
