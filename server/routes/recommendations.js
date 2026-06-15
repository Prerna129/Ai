import { Router } from 'express';
import User from '../models/User.js';
import { isDbReady } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';
import * as travelAI from '../services/travelAI.js';

const router = Router();

async function loadProfile(userId, preferences) {
  let profile = { preferences: preferences || {}, travelHistory: [] };
  if (!userId) return profile;

  if (isDbReady()) {
    const user = await User.findById(userId);
    if (user) {
      profile = {
        name: user.name,
        travelHistory: user.travelHistory,
        preferences: user.preferences || preferences,
        lastDestination: user.destination,
      };
    }
  } else {
    const user = memoryStore.findUser(userId);
    if (user) {
      profile = {
        name: user.name,
        travelHistory: user.travelHistory || [],
        preferences: user.preferences || preferences,
        lastDestination: user.destination,
      };
    }
  }
  return profile;
}

router.post('/', async (req, res, next) => {
  try {
    const { userId, preferences } = req.body;
    const profile = await loadProfile(userId, preferences);
    const aiResult = await travelAI.getRecommendations(profile);
    res.json(aiResult);
  } catch (err) {
    next(err);
  }
});

export default router;
