import { buildDemoAqiPayload, calculateCpcbAqi, DEMO_CITIES, getCpcbCategory } from '../cpcb.js';

export async function fetchAirQualityData({ city = 'Delhi', area = '', lat, lon }) {
  const waqiToken = process.env.WAQI_API_TOKEN?.trim();
  const openAqKey = process.env.OPENAQ_API_KEY?.trim();

  // 1. Try WAQI (supports CPCB stations across India) if token is configured
  if (waqiToken) {
    try {
      const target = lat && lon ? `geo:${lat};${lon}` : encodeURIComponent(city);
      const res = await fetch(`https://api.waqi.info/feed/${target}/?token=${waqiToken}`);
      const json = await res.json();
      if (json.status === 'ok' && json.data) {
        const d = json.data;
        const iaqi = d.iaqi || {};
        const pm25 = iaqi.pm25?.v ?? null;
        const pm10 = iaqi.pm10?.v ?? null;
        const cpcbAqi = calculateCpcbAqi({ pm25, pm10 }) ?? (typeof d.aqi === 'number' ? d.aqi : null);
        const cat = getCpcbCategory(cpcbAqi);

        return {
          location: {
            city,
            area: area || d.city?.name || city,
            matchedStation: d.city?.name || city,
          },
          standard: 'Indian CPCB NAQI (0–500)',
          aqi: cpcbAqi,
          category: cat.category,
          color: cat.color,
          impact: cat.impact,
          precaution: cat.precaution,
          pollutants: {
            pm25,
            pm10,
            no2: iaqi.no2?.v ?? null,
            so2: iaqi.so2?.v ?? null,
            co: iaqi.co?.v ?? null,
            o3: iaqi.o3?.v ?? null,
          },
          weather: {
            temperature: iaqi.t?.v ?? null,
            humidity: iaqi.h?.v ?? null,
            windSpeed: iaqi.w?.v ?? null,
          },
          hourlyTrend: buildDemoAqiPayload(city, area).hourlyTrend,
          historicalTrend: buildDemoAqiPayload(city, area).historicalTrend,
          lastUpdated: d.time?.iso || new Date().toISOString(),
          isDemo: false,
          source: 'WAQI / CPCB Station Feed (Live)',
          notice: null,
        };
      }
    } catch (err) {
      console.warn('WAQI fetch failed, checking fallback:', err.message);
    }
  }

  // 2. Try OpenAQ v3 if API key is configured
  if (openAqKey) {
    try {
      const query = lat && lon ? `coordinates=${lat},${lon}&radius=15000&limit=5` : `country=IN&limit=10`;
      const res = await fetch(`https://api.openaq.org/v3/locations?${query}`, {
        headers: { 'X-API-Key': openAqKey },
      });
      if (res.ok) {
        const json = await res.json();
        const loc = json.results?.[0];
        if (loc) {
          const latestRes = await fetch(`https://api.openaq.org/v3/locations/${loc.id}/latest`, {
            headers: { 'X-API-Key': openAqKey },
          });
          const latestJson = await latestRes.json();
          let pm25 = null;
          let pm10 = null;
          for (const m of latestJson.results || []) {
            if (m.sensorsId && m.value != null) {
              if (pm25 === null) pm25 = Math.round(m.value);
              else if (pm10 === null) pm10 = Math.round(m.value);
            }
          }
          if (pm25 !== null || pm10 !== null) {
            const cpcbAqi = calculateCpcbAqi({ pm25, pm10 });
            const cat = getCpcbCategory(cpcbAqi);
            return {
              location: {
                city,
                area: area || loc.name || city,
                matchedStation: loc.name || city,
              },
              standard: 'Indian CPCB NAQI (0–500)',
              aqi: cpcbAqi,
              category: cat.category,
              color: cat.color,
              impact: cat.impact,
              precaution: cat.precaution,
              pollutants: { pm25, pm10, no2: null, so2: null, co: null, o3: null },
              weather: { temperature: null, humidity: null, windSpeed: null },
              hourlyTrend: buildDemoAqiPayload(city, area).hourlyTrend,
              historicalTrend: buildDemoAqiPayload(city, area).historicalTrend,
              lastUpdated: new Date().toISOString(),
              isDemo: false,
              source: 'OpenAQ v3 (Live)',
              notice: null,
            };
          }
        }
      }
    } catch (err) {
      console.warn('OpenAQ fetch failed, falling back to Demo Mode:', err.message);
    }
  }

  // 3. Fallback: Clearly labeled Demo Mode
  return buildDemoAqiPayload(city, area);
}

export function getCitiesOverview() {
  return DEMO_CITIES.map((c) => {
    const aqi = calculateCpcbAqi({ pm25: c.pm25, pm10: c.pm10 });
    const cat = getCpcbCategory(aqi);
    return {
      city: c.city,
      area: c.area,
      aqi,
      category: cat.category,
      color: cat.color,
      pm25: c.pm25,
      pm10: c.pm10,
      temperature: c.temperature,
      isDemo: true,
    };
  });
}
