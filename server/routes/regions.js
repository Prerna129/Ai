import { Router } from 'express';
import { allRegions, popularDestinations, states, unionTerritories } from '../data/indiaRegions.js';

const router = Router();

router.get('/', (_, res) => {
  res.json({
    states: states.length,
    unionTerritories: unionTerritories.length,
    total: allRegions.length,
    regions: allRegions,
    popularDestinations,
  });
});

router.get('/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  const filtered = allRegions.filter(
    (r) => r.name.toLowerCase().includes(q) || r.capital?.toLowerCase().includes(q)
  );
  res.json(filtered);
});

export default router;
