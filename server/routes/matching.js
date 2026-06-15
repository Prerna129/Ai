import { Router } from 'express';
import * as storage from '../services/storage.js';
import * as travelAI from '../services/travelAI.js';
import { requireFields } from '../utils/request.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    requireFields(req.body, ['userId', 'name', 'destination']);
    const match = await storage.createMatch(req.body);
    res.status(201).json(match);
  } catch (err) {
    next(err);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const { destination } = req.query;
    if (!destination) return res.status(400).json({ error: 'destination required' });
    const matches = await storage.searchMatches(destination);
    res.json(matches);
  } catch (err) {
    next(err);
  }
});

router.get('/advice', async (req, res, next) => {
  try {
    const { destination, bio, name } = req.query;
    if (!destination) return res.status(400).json({ error: 'destination required' });
    const advice = await travelAI.getSoloMatchAdvice({ destination, bio, name });
    res.json(advice);
  } catch (err) {
    next(err);
  }
});

export default router;
