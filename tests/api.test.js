import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchAirQualityData, getCitiesOverview } from '../server/services/aqiService.js';
import {
  generateChatResponse,
  generatePersonalizedRoutine,
  generateSocialContent,
} from '../server/services/geminiService.js';
import { fetchEnvironmentalNews } from '../server/services/newsService.js';
import { explainNewsWithAI } from '../server/services/geminiService.js';
import { getDb } from '../server/db/socialStore.js';

test('AQI service returns valid Demo Mode CPCB data and 8-city overview', async () => {
  const aqi = await fetchAirQualityData({ city: 'Bengaluru' });
  assert.equal(aqi.location.city, 'Bengaluru');
  assert.equal(aqi.isDemo, true);
  assert.ok(aqi.aqi > 0);

  const cities = getCitiesOverview();
  assert.equal(cities.length, 8);
});

test('Gemini AI Chat service enforces 7-part structured response', async () => {
  const aqi = await fetchAirQualityData({ city: 'Delhi' });
  const chat = await generateChatResponse({
    question: 'Can children play outdoors?',
    aqiData: aqi,
    profile: { city: 'Delhi', lifestyle: 'Parent', hasVulnerableMembers: true },
  });
  for (const heading of [
    '1. Situation analysis',
    '2. Recommended action',
    '3. Why this action matters',
    '4. Expected benefit',
    '5. Practical implementation',
    '6. Environmental impact',
    '7. Important precautions',
  ]) {
    assert.ok(chat.reply.includes(heading), `Missing heading: ${heading}`);
  }
});

test('Routine generator produces 4 period-specific clean-air activities', async () => {
  const aqi = await fetchAirQualityData({ city: 'Delhi' });
  const { routine } = await generatePersonalizedRoutine({
    aqiData: aqi,
    profile: { city: 'Delhi', lifestyle: 'Student', hasVulnerableMembers: false },
  });
  assert.equal(routine.length, 4);
  assert.deepEqual(
    routine.map((r) => r.period),
    ['Morning', 'Afternoon', 'Evening', 'Night']
  );
});

test('Environmental News, AI News Explainer, and Content Assistant work cleanly', async () => {
  const news = await fetchEnvironmentalNews({ category: 'All News', q: '', city: 'Delhi' });
  assert.ok(news.articles.length > 0);
  assert.equal(news.isSample, true);

  const explain = await explainNewsWithAI({
    article: news.articles[0],
    mode: 'action',
    userCity: 'Delhi',
  });
  assert.ok(explain.explanation.includes('Reported Facts'));
  assert.ok(explain.explanation.includes('Practical Actions'));

  const content = await generateSocialContent({
    task: 'awareness_post',
    topic: 'Metro commute',
    city: 'Delhi',
  });
  assert.ok(content.draft.length > 20);
});

test('Social store seeds users, posts, stories, communities, reports, and challenges', () => {
  const db = getDb();
  assert.ok(db.users.length >= 5);
  assert.ok(db.posts.length >= 3);
  assert.ok(db.stories.length >= 3);
  assert.ok(db.communities.length >= 7);
  assert.ok(db.pollutionReports.length >= 2);
  assert.ok(db.challenges.length >= 6);
});
