import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCpcbAqi, getCpcbCategory, buildDemoAqiPayload } from '../server/cpcb.js';
import { compareTravelOptions } from '../server/services/travelService.js';

test('CPCB AQI calculation matches official PM2.5/PM10 sub-index breakpoints', () => {
  assert.equal(calculateCpcbAqi({ pm25: 30, pm10: 50 }), 50);
  assert.equal(calculateCpcbAqi({ pm25: 60, pm10: 100 }), 100);
  assert.equal(calculateCpcbAqi({ pm25: 90, pm10: 250 }), 200);
  assert.equal(calculateCpcbAqi({ pm25: 198, pm10: 342 }), 360);
  assert.equal(calculateCpcbAqi({ pm25: null, pm10: null }), null);
});

test('CPCB category mapping covers all 6 official Indian AQI categories', () => {
  assert.equal(getCpcbCategory(25).category, 'Good');
  assert.equal(getCpcbCategory(75).category, 'Satisfactory');
  assert.equal(getCpcbCategory(150).category, 'Moderate');
  assert.equal(getCpcbCategory(250).category, 'Poor');
  assert.equal(getCpcbCategory(360).category, 'Very Poor');
  assert.equal(getCpcbCategory(450).category, 'Severe');
  assert.equal(getCpcbCategory(null).category, 'Unavailable');
});

test('Demo AQI payload is always clearly labeled as Demo Mode', () => {
  const delhi = buildDemoAqiPayload('Delhi', 'Anand Vihar');
  assert.equal(delhi.isDemo, true);
  assert.equal(delhi.standard, 'Indian CPCB NAQI (0–500)');
  assert.equal(delhi.hourlyTrend.length, 12);
  assert.equal(delhi.historicalTrend.length, 7);
});

test('Travel comparison calculates transparent estimates and CO2 savings', async () => {
  const res = await compareTravelOptions({ origin: 'Noida', destination: 'Delhi' });
  assert.ok(res.distanceKm > 0);
  assert.equal(res.options.length, 6);
  const walking = res.options.find((o) => o.id === 'walking');
  assert.equal(walking.estimatedCo2Kg, 0);
  assert.ok(walking.co2SavedVsSoloCarKg > 0);
  assert.match(res.disclaimer, /estimates/i);
});
