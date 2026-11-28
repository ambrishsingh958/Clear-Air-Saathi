import { GoogleGenAI } from '@google/genai';

function buildSystemInstruction(aqiData, profile) {
  const dataStatus = aqiData?.isDemo
    ? 'DEMO MODE SAMPLE DATA (not live real-time sensor data — explicitly mention this if asked about live readings)'
    : 'LIVE SENSOR DATA';

  const aqiSummary = aqiData
    ? `Data Source Status: ${dataStatus}
Location: ${aqiData.location?.city || 'Unknown'}, ${aqiData.location?.area || ''}
Standard: ${aqiData.standard || 'Indian CPCB NAQI (0–500)'}
Current AQI: ${aqiData.aqi ?? 'Unavailable'} (${aqiData.category || 'Unknown'})
PM2.5: ${aqiData.pollutants?.pm25 ?? 'Unavailable'} µg/m³
PM10: ${aqiData.pollutants?.pm10 ?? 'Unavailable'} µg/m³
NO2: ${aqiData.pollutants?.no2 ?? 'Unavailable'} µg/m³ | SO2: ${aqiData.pollutants?.so2 ?? 'Unavailable'} µg/m³ | CO: ${aqiData.pollutants?.co ?? 'Unavailable'} mg/m³
Weather: Temp ${aqiData.weather?.temperature ?? 'N/A'}°C, Humidity ${aqiData.weather?.humidity ?? 'N/A'}%, Wind ${aqiData.weather?.windSpeed ?? 'N/A'} km/h`
    : 'Air quality readings are currently UNAVAILABLE.';

  const userSummary = profile
    ? `Name: ${profile.name || 'Friend'}
City/Area: ${profile.city || 'Not specified'} (${profile.area || 'Not specified'})
Lifestyle: ${profile.lifestyle || 'Not specified'}
Family Size: ${profile.familySize || 1}
Children or Elderly in Household: ${profile.hasVulnerableMembers ? 'Yes (children/elderly present — prioritize protective guidance)' : 'No'}
Daily Outdoor Activity Duration: ${profile.outdoorDuration || 'Not specified'}
Preferred Transport: ${profile.preferredTransport || 'Not specified'}
Sustainability Goals: ${(profile.sustainabilityGoals || []).join(', ') || 'Cleaner air & lower emissions'}`
    : 'No user profile provided.';

  return `You are ClearAir Saathi, an empathetic, practical, scientifically grounded AI assistant helping families and communities navigate winter smog and urban air pollution in India.

STRICT RULES:
1. NEVER invent or fabricate current AQI, PM2.5, or PM10 readings. Only cite the exact numbers provided in the AIR QUALITY CONTEXT below. If a reading is Unavailable, explicitly state that it is unavailable. If the data is Demo Mode sample data, be transparent that it is sample/demo data.
2. NEVER make unsupported medical claims, diagnose conditions, or prescribe treatments. Recommend consulting a qualified doctor for persistent cough, wheezing, chest pain, or breathing difficulty.
3. NEVER recommend ozone generators or unsafe indoor air purification practices.
4. Tailor every recommendation to the user's location, lifestyle, family composition (especially children/elderly), transport preference, and current CPCB AQI category.
5. EVERY response MUST clearly include these 7 structured sections with exact headings:
### 1. Situation analysis
### 2. Recommended action
### 3. Why this action matters
### 4. Expected benefit
### 5. Practical implementation
### 6. Environmental impact, where measurable
### 7. Important precautions

AIR QUALITY CONTEXT:
${aqiSummary}

USER PROFILE:
${userSummary}`;
}

function buildDemoChatResponse(question, aqiData, profile) {
  const aqi = aqiData?.aqi ?? null;
  const category = aqiData?.category || 'Unavailable';
  const pm25 = aqiData?.pollutants?.pm25 ?? 'Unavailable';
  const pm10 = aqiData?.pollutants?.pm10 ?? 'Unavailable';
  const city = profile?.city || aqiData?.location?.city || 'your city';
  const lifestyle = profile?.lifestyle || 'Resident';
  const hasVulnerable = Boolean(profile?.hasVulnerableMembers);
  const q = question.toLowerCase();

  const isHighPollution = aqi !== null && aqi > 200;
  const isModerate = aqi !== null && aqi > 100 && aqi <= 200;

  let actionFocus =
    isHighPollution
      ? 'Shift strenuous outdoor tasks indoors, wear a well-fitted N95/KN95 mask when stepping out, and keep windows sealed during peak morning/evening smog hours.'
      : isModerate
        ? 'Limit prolonged heavy outdoor exertion, prefer midday hours (12:00–16:00) when dispersion is better, and use public transit or carpooling.'
        : 'Conditions are relatively favorable for outdoor activity; continue low-emission commuting and keep indoor spaces well-ventilated.';

  if (q.includes('children') || q.includes('play')) {
    actionFocus = isHighPollution
      ? 'Keep children indoors for active play today. Organize indoor movement games, stretching, or creative activities away from dusty areas.'
      : 'Allow supervised outdoor play during midday when wind dispersion is higher, and keep hydration handy.';
  } else if (q.includes('indoor')) {
    actionFocus =
      'Use a HEPA-filtered air purifier in the main living/sleeping room, damp-mop floors instead of dry sweeping, run the kitchen exhaust while cooking, and avoid incense/candles.';
  } else if (q.includes('transport') || q.includes('travel') || q.includes('commute')) {
    actionFocus =
      'Choose Metro, electric bus, or shared public transit over a solo petrol/diesel car or two-wheeler. For short trips under 2 km when AQI permits, walk or cycle with a mask if AQI > 200.';
  } else if (q.includes('time') || q.includes('exercise')) {
    actionFocus = isHighPollution
      ? 'Avoid early morning (5:00–9:00) and late evening (19:00–23:00) outdoor workouts due to temperature inversion trapping winter smog. Exercise indoors instead.'
      : 'Midday to early afternoon (12:00–16:00) typically offers better vertical air mixing and lower ground-level smog buildup.';
  }

  return `> **Demo Mode Response** *(Configure \`GEMINI_API_KEY\` in \`.env\` for live Gemini AI generation. Readings below reflect ${aqiData?.isDemo ? 'Demo Mode sample data' : 'available sensor data'}.)*

### 1. Situation analysis
In **${city}**, the current Indian CPCB AQI is **${aqi ?? 'Unavailable'} (${category})** with PM2.5 at **${pm25} µg/m³** and PM10 at **${pm10} µg/m³**. As a **${lifestyle}**${hasVulnerable ? ' with children or elderly family members at home' : ''}, fine particulate matter (PM2.5) is the primary concern during winter inversion periods because it lingers close to the ground during calm winds.

### 2. Recommended action
${actionFocus}

### 3. Why this action matters
Fine particles (PM2.5) can bypass nasal filtration and irritate airways. During winter smog episodes, surface-level temperature inversions trap vehicle exhaust, road dust, and biomass smoke near breathing height—especially in the early morning and after sunset.

### 4. Expected benefit
Reducing peak-hour outdoor exposure and using clean indoor air practices significantly lowers daily particulate inhalation for your household while helping sensitive members breathe more comfortably.

### 5. Practical implementation
- **Check before stepping out:** Review the hourly trend on your Dashboard before commuting.
- **Seal & clean smartly:** Keep exterior doors/windows shut during AQI spikes; ventilate briefly only when outdoor AQI dips (typically mid-afternoon).
- **Mask fit check:** If outdoor travel is essential at AQI > 200, ensure a snug nose-bridge seal on an N95/KN95 mask.

### 6. Environmental impact, where measurable
Replacing a single 10 km solo petrol car commute with Metro or bus avoids roughly **1.4–1.6 kg of estimated CO₂ emissions** per trip (note: CO₂ savings track climate impact and do not directly translate to immediate local AQI/PM2.5 drops).

### 7. Important precautions
- Avoid burning trash, wood, or indoor incense/candles, and never use ozone-generating air purifiers.
- These are general environmental wellness recommendations, not medical advice. If anyone in your family experiences persistent coughing, wheezing, or shortness of breath, please consult a qualified healthcare professional.`;
}

export async function generateChatResponse({ question, history = [], aqiData, profile }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      reply: buildDemoChatResponse(question, aqiData, profile),
      isDemo: true,
      model: 'demo-structured-advisor',
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const systemInstruction = buildSystemInstruction(aqiData, profile);

  const recentHistory = history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
    .join('\n\n');

  const prompt = recentHistory
    ? `Previous conversation:\n${recentHistory}\n\nCurrent User Question: ${question}`
    : question;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.4,
    },
  });

  return {
    reply: response.text || buildDemoChatResponse(question, aqiData, profile),
    isDemo: false,
    model,
  };
}

export async function generatePersonalizedRoutine({ aqiData, profile }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const aqi = aqiData?.aqi ?? 250;
  const lifestyle = profile?.lifestyle || 'Working Professional';
  const hasVulnerable = Boolean(profile?.hasVulnerableMembers);

  const fallbackRoutine = buildAdaptiveRoutine({ aqi, lifestyle, hasVulnerable, transport: profile?.preferredTransport });

  if (!apiKey) {
    return { routine: fallbackRoutine, isDemo: true };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    const prompt = `Generate a JSON array of 4 daily clean-air routine items (one each for Morning, Afternoon, Evening, Night) for a ${lifestyle} in ${profile?.city || 'an Indian city'} where current CPCB AQI is ${aqiData?.aqi ?? 'Unavailable'} (${aqiData?.category || 'Unknown'}), PM2.5 is ${aqiData?.pollutants?.pm25 ?? 'Unavailable'} µg/m³. Children/elderly at home: ${hasVulnerable}. Preferred transport: ${profile?.preferredTransport || 'Public Transport'}.
Return ONLY valid JSON array with objects having keys: "id", "period" ("Morning"|"Afternoon"|"Evening"|"Night"), "title", "action", "why", "duration".`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { temperature: 0.3, responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '[]');
    if (Array.isArray(parsed) && parsed.length >= 4) {
      return {
        routine: parsed.map((item, idx) => ({
          id: item.id || `routine-${Date.now()}-${idx}`,
          period: item.period || ['Morning', 'Afternoon', 'Evening', 'Night'][idx],
          title: item.title || 'Clean Air Activity',
          action: item.action || '',
          why: item.why || '',
          duration: item.duration || '15 mins',
          completed: false,
        })),
        isDemo: false,
      };
    }
  } catch (err) {
    console.warn('Gemini routine generation fallback:', err.message);
  }

  return { routine: fallbackRoutine, isDemo: true };
}

export async function explainNewsWithAI({ article, mode = 'simple', userCity = 'Delhi' }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modeLabel =
    mode === 'detailed'
      ? 'Detailed Analysis'
      : mode === 'action'
        ? 'What Can I Do About It?'
        : 'Simple Explanation';

  const relevantToCity =
    article.location?.toLowerCase().includes(userCity.toLowerCase()) ||
    article.location?.toLowerCase().includes('india') ||
    article.location?.toLowerCase().includes('global');

  if (!apiKey) {
    return {
      isDemo: true,
      mode: modeLabel,
      explanation: `> **Demo AI News Explainer (${modeLabel})** *(Configure \`GEMINI_API_KEY\` in \`.env\` for live Gemini analysis.)*

### Reported Facts (From Article)
- **Headline:** ${article.title}
- **Source & Date:** ${article.source} (${new Date(article.publishedAt).toLocaleDateString()})
- **Summary:** ${article.summary}

### AI Interpretation & Context *(Not part of the original article)*
- **Simple Takeaway:** ${
        mode === 'detailed'
          ? 'This development highlights how seasonal meteorology, urban transport, and municipal dust/emission rules interact to shape winter air quality.'
          : 'This story focuses on practical steps and policy/community efforts aimed at reducing everyday exposure to urban air pollution.'
      }
- **How It Affects Ordinary Families:** Cleaner transit and dust controls help reduce daily roadside particulate exposure for commuters, schoolchildren, and older adults.
- **Relevance to ${userCity}:** ${
        relevantToCity
          ? `Directly relevant to **${userCity}** given shared winter smog patterns and urban transit priorities.`
          : `While reported for **${article.location}**, the lessons on clean mobility and emission reduction apply to **${userCity}** as well.`
      }
- **Environmental Impact:** Sustained reductions in tailpipe exhaust and open burning lower local PM2.5/NO₂ pressure over time, though weather (wind and temperature inversions) still causes day-to-day swings.
- **Uncertainty Note:** Outcomes depend on consistent local enforcement, citizen participation, and seasonal wind conditions; the article summary alone does not provide station-level AQI measurements.

### Practical Actions You Can Take
1. Prefer Metro, electric bus, or carpooling for medium-to-long commutes.
2. Check your local CPCB AQI before morning or evening outdoor exercise.
3. Keep indoor air clean with damp mopping, kitchen exhausts, and zero open waste burning.`,
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const prompt = `Analyze this environmental news article in "${modeLabel}" mode for a resident of ${userCity}.
STRICT RULES:
- Use ONLY the provided article title, source, date, location, and summary. Do NOT fabricate facts, statistics, or quotes.
- Explicitly separate "Reported Facts (From Article)" from "AI Interpretation & Context".
- Identify any uncertainty or missing details.
- Include: simple summary, how it affects ordinary families, environmental impact, relevance to ${userCity}, and practical actions people can take.

Article Title: ${article.title}
Source: ${article.source}
Published: ${article.publishedAt}
Location: ${article.location}
Summary: ${article.summary}`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: { temperature: 0.3 },
  });

  return {
    isDemo: false,
    mode: modeLabel,
    explanation: response.text || 'Unable to generate explanation.',
  };
}

export async function generateSocialContent({ task = 'awareness_post', topic = '', city = 'Delhi', aqiData }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const aqiText = aqiData?.aqi
    ? `current ${aqiData.isDemo ? 'sample ' : ''}CPCB AQI in ${city} is ${aqiData.aqi} (${aqiData.category})`
    : `winter air quality in ${city}`;

  if (!apiKey) {
    const drafts = {
      awareness_post: `Let's protect our neighborhood's air today! With ${aqiText}, small choices add up: skip vehicle idling, choose Metro or bus when possible, and keep homes smoke-free. Every breath matters! #CleanAirForAll #BeatWinterSmog #${city.replace(/\s+/g, '')}`,
      caption: `Choosing cleaner air for our family today in ${city} — one green commute and smoke-free home habit at a time. #BreatheBetter #GreenCommute`,
      hashtags: `#CleanAirForAll #BeatWinterSmog #BreatheBetter #GreenCommute #AQIAwareness #SustainableCities #${city.replace(/\s+/g, '')}`,
      aqi_explainer: `Checking ${city}'s CPCB AQI (${aqiData?.aqi ?? 'N/A'}): PM2.5 is the tiny particle to watch during winter inversions. Check hourly trends before outdoor workouts! #AQIAwareness`,
      news_summary: `Key takeaway on ${topic || 'urban clean air'}: Sustainable transit, dust control, and community action work together to protect families during winter smog. #CleanAirNews`,
      campaign_idea: `Campaign Idea — "No-Idling School & Market Zone": Volunteers distribute friendly reminder cards at pickup gates asking drivers to switch off engines while waiting >15 seconds.`,
      challenge_desc: `Join our 7-Day Clean Air Challenge in ${city}! Swap solo car trips for Metro/bus/walking, practice damp mopping at home, and share your daily progress.`,
    };
    return {
      draft: drafts[task] || drafts.awareness_post,
      isDemo: true,
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const prompt = `You are an AI writing assistant inside ClearAir Saathi's post composer.
Task: ${task}
Topic/Notes from user: ${topic || 'Winter smog & clean air action'}
City: ${city}
Context: ${aqiText}
Rules: Keep it concise (under 80 words), inspiring, scientifically accurate, no fabricated AQI numbers, no medical claims. Include 2-4 relevant hashtags.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: { temperature: 0.6 },
  });

  return {
    draft: response.text?.trim() || '',
    isDemo: false,
  };
}

function buildAdaptiveRoutine({ aqi, lifestyle, hasVulnerable, transport }) {
  const severe = aqi > 200;
  return [
    {
      id: 'morning-1',
      period: 'Morning',
      title: severe ? 'Indoor Morning Mobility & AQI Check' : 'Mindful Morning AQI Check & Walk',
      action: severe
        ? `Check the CPCB AQI before stepping out. ${hasVulnerable ? 'Keep children and elderly indoors during early smog.' : 'Replace outdoor jogging with 20 mins of indoor stretching or yoga.'}`
        : 'Review morning AQI and enjoy a brisk 20-minute walk on low-traffic side streets.',
      why: severe
        ? 'Winter morning temperature inversions trap PM2.5 near ground level between 5:00 AM and 9:00 AM.'
        : 'Lower pollution levels allow safe cardiovascular activity with minimal particulate intake.',
      duration: '20 mins',
      completed: false,
    },
    {
      id: 'afternoon-1',
      period: 'Afternoon',
      title: `Low-Emission ${lifestyle} Commute & Ventilation`,
      action: `Choose ${transport || 'Metro / Electric Bus'} to cut tailpipe emissions. ${severe ? 'Briefly cross-ventilate home for 15 mins only if midday AQI dips.' : 'Open windows for 30 mins of fresh air exchange.'}`,
      why: 'Midday sunlight warms the surface and improves vertical dispersion, making afternoon the safest window for errands or brief ventilation.',
      duration: '30 mins',
      completed: false,
    },
    {
      id: 'evening-1',
      period: 'Evening',
      title: severe ? 'Seal Home & Damp-Clean Surfaces' : 'Low-Traffic Evening Wind-Down',
      action: severe
        ? 'Close exterior windows by 6:00 PM, run kitchen exhaust while cooking, and do a quick damp wipe of high-dust surfaces.'
        : 'Opt for indoor strength training or a calm indoor hobby; avoid idling vehicles during errands.',
      why: 'Evening traffic peaks combine with cooling air to cause sharp PM2.5 spikes after sunset.',
      duration: '25 mins',
      completed: false,
    },
    {
      id: 'night-1',
      period: 'Night',
      title: 'Clean Sleep Environment & Filter Check',
      action:
        'Run HEPA air filtration (if available) in the bedroom on sleep mode, keep bedroom doors closed, and avoid incense or candles.',
      why: 'Clean bedroom air supports uninterrupted overnight respiratory recovery for the whole family.',
      duration: 'Overnight',
      completed: false,
    },
  ];
}
