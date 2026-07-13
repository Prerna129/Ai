import { Router } from 'express';
import { askTravelAgent } from '../services/travelAgent.js';

const router = Router();
const AGENT_TIMEOUT_MS = 30000;

function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      setTimeout(() => {
        const err = new Error('AI travel agent timed out');
        err.status = 504;
        reject(err);
      }, timeoutMs);
    }),
  ]);
}

router.post('/ask', async (req, res, next) => {
  try {
    const result = await withTimeout(askTravelAgent(req.body || {}), AGENT_TIMEOUT_MS);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
