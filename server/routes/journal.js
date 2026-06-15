import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import * as storage from '../services/storage.js';
import * as travelAI from '../services/travelAI.js';
import { requireFields } from '../utils/request.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storage_multer = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage: storage_multer });

const router = Router();

router.post('/enhance', async (req, res, next) => {
  try {
    requireFields(req.body, ['content']);
    const { title, content, destination } = req.body;
    const result = await travelAI.enhanceJournal({ title, content, destination });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get('/:userId', async (req, res, next) => {
  try {
    const entries = await storage.listJournal(req.params.userId);
    res.json(entries);
  } catch (err) {
    next(err);
  }
});

router.post('/', upload.array('photos', 5), async (req, res, next) => {
  try {
    requireFields(req.body, ['userId', 'title', 'content', 'destination']);
    const photos = req.files?.map((f) => `/uploads/${f.filename}`) || [];
    const entry = await storage.createJournal({ ...req.body, photos });
    res.status(201).json(entry);
  } catch (err) {
    next(err);
  }
});

export default router;
