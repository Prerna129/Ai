import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __root = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__root, '../.env') });
dotenv.config({ path: path.join(__root, '.env') });
import express from 'express';
import cors from 'cors';
import connectDB, { isDbReady } from './config/db.js';
import { storageMode } from './services/storage.js';
import { isGeminiConfigured } from './services/gemini.js';
import { isDeepSeekConfigured } from './services/deepseek.js';
import { isOpenRouterConfigured } from './services/openrouter.js';
import regionsRouter from './routes/regions.js';
import usersRouter from './routes/users.js';
import transportRouter from './routes/transport.js';
import staysRouter from './routes/stays.js';
import attractionsRouter from './routes/attractions.js';
import recommendationsRouter from './routes/recommendations.js';
import matchingRouter from './routes/matching.js';
import weatherRouter from './routes/weather.js';
import diningRouter from './routes/dining.js';
import schedulesRouter from './routes/schedules.js';
import notificationsRouter from './routes/notifications.js';
import journalRouter from './routes/journal.js';
import budgetRouter from './routes/budget.js';
import guidesRouter from './routes/guides.js';
import planRouter from './routes/plan.js';
import travelAgentRouter from './routes/travelAgent.js';

const __dirname = __root;
const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (_, res) => {
  res.type('html').send(`
    <h1>Bharat Yatra API</h1>
    <p>The backend is running. Open the React app at <a href="http://localhost:5173">http://localhost:5173</a>.</p>
    <p>API health: <a href="/api/health">/api/health</a></p>
  `);
});

app.get('/api/health', (_, res) => {
  res.json({
    status: 'ok',
    service: 'bharat-yatra-api',
    database: isDbReady() ? 'mongodb' : 'memory',
    storage: storageMode(),
    deepseek: isDeepSeekConfigured(),
    gemini: isGeminiConfigured(),
    openrouter: isOpenRouterConfigured(),
    ai: isGeminiConfigured() ? 'gemini' : isDeepSeekConfigured() ? 'deepseek' : isOpenRouterConfigured() ? 'openrouter' : 'unavailable',
  });
});

app.use('/api/regions', regionsRouter);
app.use('/api/users', usersRouter);
app.use('/api/transport', transportRouter);
app.use('/api/stays', staysRouter);
app.use('/api/attractions', attractionsRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api/matching', matchingRouter);
app.use('/api/weather', weatherRouter);
app.use('/api/dining', diningRouter);
app.use('/api/schedules', schedulesRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/journal', journalRouter);
app.use('/api/budget', budgetRouter);
app.use('/api/guides', guidesRouter);
app.use('/api/plan', planRouter);
app.use('/api/travel-agent', travelAgentRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || (err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500);
  res.status(status).json({ error: err.message || 'Server error' });
});

const server = app.listen(PORT, () => {
  console.log(`Bharat Yatra API running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the other process or set PORT in .env`);
    process.exit(1);
  }
  throw err;
});
