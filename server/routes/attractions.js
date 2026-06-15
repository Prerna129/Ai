import { Router } from 'express';
import * as travelAI from '../services/travelAI.js';
import { requireFields } from '../utils/request.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    requireFields(req.query, ['destination']);
    const { destination } = req.query;
    const result = await travelAI.getAttractions(destination);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
