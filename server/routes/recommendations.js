import { Router } from 'express';
import User from '../models/User.js';
import { isDbReady } from '../config/db.js';
import { memoryStore } from '../store/memoryStore.js';
import { popularDestinations } from '../data/indiaRegions.js';
import * as travelAI from '../services/travelAI.js';

const router = Router();

async function loadProfile(userId, preferences) {
  let profile = { preferences: preferences || { tags: ['heritage', 'nature'] }, travelHistory: [] };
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
    if (aiResult) return res.json(aiResult);

    const tags = profile.preferences?.tags || ['heritage'];
    const suggestions = popularDestinations
      .filter((d) => d.tags.some((t) => tags.includes(t)) || tags.length === 0)
      .slice(0, 5)
      .map((d) => ({ ...d, reason: `Matches your interest in ${tags[0] || 'travel'}` }));

    res.json({ recommendations: suggestions, source: 'rule-based' });
  } catch (err) {
    next(err);
  }
});

export default router;
