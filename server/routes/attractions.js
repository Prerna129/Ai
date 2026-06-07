import { Router } from 'express';
import * as travelAI from '../services/travelAI.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { destination = 'Jaipur' } = req.query;
    const result = await travelAI.getAttractions(destination);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
