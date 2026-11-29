import express from 'express';
import { fetchEnvironmentalNews } from '../services/newsService.js';
import { explainNewsWithAI, generateSocialContent } from '../services/geminiService.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = express.Router();
const aiRateLimiter = createRateLimiter({ windowMs: 60_000, max: 25 });

router.get('/news', async (req, res) => {
  try {
    const { category = 'All News', q = '', city = '', page = '1', limit = '12' } = req.query;
    const data = await fetchEnvironmentalNews({
      category: String(category),
      q: String(q),
      city: String(city),
      page: Number(page) || 1,
      limit: Number(limit) || 12,
    });
    res.json(data);
  } catch (err) {
    console.error('Error in /api/news:', err);
    res.status(500).json({ error: 'Unable to load environmental news.' });
  }
});

router.post('/news/explain', aiRateLimiter, async (req, res) => {
  try {
    const { article, mode = 'simple', userCity = 'Delhi' } = req.body || {};
    if (!article?.title) return res.status(400).json({ error: 'Article details required.' });
    const result = await explainNewsWithAI({ article, mode, userCity });
    res.json(result);
  } catch (err) {
    console.error('Error in /api/news/explain:', err);
    res.status(500).json({ error: 'Unable to explain article with AI.' });
  }
});

router.post('/ai/content-assist', aiRateLimiter, async (req, res) => {
  try {
    const { task, topic, city, aqiData } = req.body || {};
    const result = await generateSocialContent({ task, topic, city, aqiData });
    res.json(result);
  } catch (err) {
    console.error('Error in /api/ai/content-assist:', err);
    res.status(500).json({ error: 'AI writing assistant failed.' });
  }
});

export default router;
