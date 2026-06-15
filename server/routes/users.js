import { Router } from 'express';
import * as storage from '../services/storage.js';
import { memoryStore } from '../store/memoryStore.js';
import User from '../models/User.js';
import { isDbReady } from '../config/db.js';
import { numberParam, requireFields } from '../utils/request.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    requireFields(req.body, ['name', 'destination', 'totalBudget']);
    const { name, email, destination, stateOrUT, totalBudget } = req.body;
    const user = await storage.createUser({
      name,
      email,
      destination,
      stateOrUT,
      totalBudget: numberParam(totalBudget, 'totalBudget'),
    });
    res.status(201).json({ ...user, storage: storage.storageMode() });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!isDbReady()) {
      const user = memoryStore.findUser(req.params.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.json(user);
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

export default router;
