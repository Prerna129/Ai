import { Router } from 'express';
import * as storage from '../services/storage.js';
import { requireFields } from '../utils/request.js';

const router = Router();

router.get('/:userId', async (req, res, next) => {
  try {
    const items = await storage.listNotifications(req.params.userId);
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    requireFields(req.body, ['userId', 'title', 'message']);
    const notification = await storage.createNotification(req.body);
    res.status(201).json(notification);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    const n = await storage.markNotificationRead(req.params.id);
    res.json(n);
  } catch (err) {
    next(err);
  }
});

export default router;
