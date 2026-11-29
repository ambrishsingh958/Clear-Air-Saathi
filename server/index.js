import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchAirQualityData, getCitiesOverview } from './services/aqiService.js';
import { generateChatResponse, generatePersonalizedRoutine } from './services/geminiService.js';
import { compareTravelOptions } from './services/travelService.js';
import socialRoutes from './routes/socialRoutes.js';
import { createRateLimiter } from './middleware/rateLimit.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

const aiRateLimiter = createRateLimiter({ windowMs: 60_000, max: 25, message: 'AI request limit reached. Please wait a minute.' });
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
  : true;

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(self)');
  next();
});
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '5mb' }));
app.use('/api', socialRoutes);

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    integrations: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      aqiLiveConfigured: Boolean(process.env.WAQI_API_TOKEN?.trim() || process.env.OPENAQ_API_KEY?.trim()),
      googleMapsConfigured: Boolean(process.env.GOOGLE_MAPS_API_KEY?.trim()),
    },
  });
});

app.get('/api/aqi', async (req, res) => {
  try {
    const { city = 'Delhi', area = '', lat, lon } = req.query;
    const data = await fetchAirQualityData({
      city: String(city),
      area: String(area),
      lat: lat ? Number(lat) : undefined,
      lon: lon ? Number(lon) : undefined,
    });
    res.json(data);
  } catch (err) {
    console.error('Error in /api/aqi:', err);
    res.status(500).json({ error: 'Unable to fetch air quality data.' });
  }
});

app.get('/api/cities', (_req, res) => {
  res.json({ cities: getCitiesOverview(), isDemo: true });
});

app.post('/api/chat', aiRateLimiter, async (req, res) => {
  try {
    const { question, history, aqiData, profile } = req.body || {};
    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'Please enter a valid question.' });
    }
    const result = await generateChatResponse({
      question: question.trim(),
      history: Array.isArray(history) ? history : [],
      aqiData,
      profile,
    });
    res.json(result);
  } catch (err) {
    console.error('Error in /api/chat:', err);
    res.status(500).json({ error: 'AI Assistant encountered an error. Please try again.' });
  }
});

app.post('/api/routine/generate', aiRateLimiter, async (req, res) => {
  try {
    const { aqiData, profile } = req.body || {};
    const result = await generatePersonalizedRoutine({ aqiData, profile });
    res.json(result);
  } catch (err) {
    console.error('Error in /api/routine/generate:', err);
    res.status(500).json({ error: 'Failed to generate personalized routine.' });
  }
});

app.post('/api/travel/compare', async (req, res) => {
  try {
    const { origin, destination } = req.body || {};
    if (!origin?.trim() || !destination?.trim()) {
      return res.status(400).json({ error: 'Both starting location and destination are required.' });
    }
    const result = await compareTravelOptions({
      origin: origin.trim(),
      destination: destination.trim(),
    });
    res.json(result);
  } catch (err) {
    console.error('Error in /api/travel/compare:', err);
    res.status(500).json({ error: 'Unable to compare travel options.' });
  }
});

// Serve built frontend in production
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next();
  });
});

// Global fallback error handler (never leaks internal stack traces)
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`ClearAir Saathi backend listening on http://localhost:${PORT}`);
  });
}

export default app;
