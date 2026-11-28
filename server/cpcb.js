// Official Indian CPCB (Central Pollution Control Board) National Air Quality Index (NAQI)
// Breakpoints for PM2.5 (24-hr avg, µg/m³) and PM10 (24-hr avg, µg/m³)

export const CPCB_CATEGORIES = [
  {
    min: 0,
    max: 50,
    category: 'Good',
    color: '#16a34a',
    bgClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    impact: 'Minimal impact on health.',
    precaution: 'Ideal air quality for outdoor exercise, walking, and children playing outside.',
  },
  {
    min: 51,
    max: 100,
    category: 'Satisfactory',
    color: '#65a30d',
    bgClass: 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30',
    impact: 'Minor breathing discomfort to sensitive people.',
    precaution: 'Safe for most outdoor activities; sensitive individuals should monitor symptoms.',
  },
  {
    min: 101,
    max: 200,
    category: 'Moderate',
    color: '#d97706',
    bgClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    impact: 'Breathing discomfort to people with lungs, asthma, and heart diseases.',
    precaution: 'Reduce prolonged heavy exertion outdoors; children and elderly should take breaks.',
  },
  {
    min: 201,
    max: 300,
    category: 'Poor',
    color: '#ea580c',
    bgClass: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30',
    impact: 'Breathing discomfort to most people on prolonged exposure.',
    precaution: 'Avoid morning/late-evening outdoor workouts. Wear a well-fitted N95/KN95 mask outdoors.',
  },
  {
    min: 301,
    max: 400,
    category: 'Very Poor',
    color: '#dc2626',
    bgClass: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
    impact: 'Respiratory illness on prolonged exposure.',
    precaution: 'Keep children and elderly indoors. Seal windows during peak smog and run HEPA filtration.',
  },
  {
    min: 401,
    max: 500,
    category: 'Severe',
    color: '#7f1d1d',
    bgClass: 'bg-rose-900/20 text-rose-800 dark:text-rose-200 border-rose-700/40',
    impact: 'Affects healthy people and seriously impacts those with existing diseases.',
    precaution: 'Stay indoors. Avoid all outdoor physical exertion. Use N95 masks if stepping out is unavoidable.',
  },
];

function computeSubIndex(concentration, breakpoints) {
  if (concentration == null || Number.isNaN(concentration)) return null;
  const c = Math.max(0, concentration);
  for (const [cLow, cHigh, iLow, iHigh] of breakpoints) {
    if (c <= cHigh) {
      return Math.round(((iHigh - iLow) / (cHigh - cLow)) * (c - cLow) + iLow);
    }
  }
  return 500;
}

const PM25_BREAKPOINTS = [
  [0, 30, 0, 50],
  [30.1, 60, 51, 100],
  [60.1, 90, 101, 200],
  [90.1, 120, 201, 300],
  [120.1, 250, 301, 400],
  [250.1, 500, 401, 500],
];

const PM10_BREAKPOINTS = [
  [0, 50, 0, 50],
  [50.1, 100, 51, 100],
  [100.1, 250, 101, 200],
  [250.1, 350, 201, 300],
  [350.1, 430, 301, 400],
  [430.1, 600, 401, 500],
];

export function calculateCpcbAqi({ pm25, pm10 }) {
  const sub25 = computeSubIndex(pm25, PM25_BREAKPOINTS);
  const sub10 = computeSubIndex(pm10, PM10_BREAKPOINTS);
  const candidates = [sub25, sub10].filter((v) => v !== null);
  if (candidates.length === 0) return null;
  return Math.max(...candidates);
}

export function getCpcbCategory(aqi) {
  if (aqi == null) {
    return {
      category: 'Unavailable',
      color: '#64748b',
      bgClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
      impact: 'Live AQI reading is currently unavailable.',
      precaution: 'Check local CPCB bulletins before planning prolonged outdoor activity.',
    };
  }
  return (
    CPCB_CATEGORIES.find((c) => aqi >= c.min && aqi <= c.max) ||
    CPCB_CATEGORIES[CPCB_CATEGORIES.length - 1]
  );
}

// Clearly labeled sample winter-smog dataset for Demo Mode when live API keys are not configured
export const DEMO_CITIES = [
  {
    city: 'Delhi',
    area: 'Anand Vihar / Central Delhi',
    pm25: 198,
    pm10: 342,
    no2: 68,
    so2: 18,
    co: 2.4,
    o3: 34,
    temperature: 14,
    humidity: 72,
    windSpeed: 5.2,
    hourlyBase: [385, 392, 410, 418, 395, 360, 338, 322, 340, 362, 388, 398],
    weeklyBase: [315, 342, 368, 390, 354, 372, 361],
  },
  {
    city: 'Gurugram',
    area: 'Sector 51 / DLF Phase IV',
    pm25: 148,
    pm10: 276,
    no2: 54,
    so2: 14,
    co: 1.9,
    o3: 38,
    temperature: 15,
    humidity: 68,
    windSpeed: 6.4,
    hourlyBase: [320, 332, 344, 330, 302, 280, 265, 258, 275, 298, 315, 322],
    weeklyBase: [275, 290, 310, 328, 305, 318, 322],
  },
  {
    city: 'Noida',
    area: 'Sector 62 / Expressway',
    pm25: 176,
    pm10: 312,
    no2: 61,
    so2: 16,
    co: 2.1,
    o3: 31,
    temperature: 14,
    humidity: 74,
    windSpeed: 4.8,
    hourlyBase: [350, 364, 378, 372, 344, 318, 296, 289, 310, 336, 352, 344],
    weeklyBase: [298, 318, 335, 356, 332, 340, 344],
  },
  {
    city: 'Lucknow',
    area: 'Gomti Nagar / Lalbagh',
    pm25: 132,
    pm10: 238,
    no2: 47,
    so2: 13,
    co: 1.7,
    o3: 36,
    temperature: 16,
    humidity: 70,
    windSpeed: 6.0,
    hourlyBase: [295, 305, 312, 298, 272, 248, 232, 224, 245, 270, 288, 309],
    weeklyBase: [248, 262, 285, 294, 278, 295, 309],
  },
  {
    city: 'Patna',
    area: 'Kankarbagh / Bailey Road',
    pm25: 156,
    pm10: 282,
    no2: 52,
    so2: 15,
    co: 2.0,
    o3: 33,
    temperature: 17,
    humidity: 73,
    windSpeed: 5.0,
    hourlyBase: [318, 330, 342, 335, 308, 285, 268, 260, 282, 305, 322, 328],
    weeklyBase: [280, 296, 315, 330, 312, 320, 328],
  },
  {
    city: 'Mumbai',
    area: 'Bandra Kurla Complex',
    pm25: 74,
    pm10: 142,
    no2: 39,
    so2: 11,
    co: 1.2,
    o3: 44,
    temperature: 26,
    humidity: 64,
    windSpeed: 12.5,
    hourlyBase: [152, 160, 168, 158, 140, 128, 122, 118, 132, 145, 150, 146],
    weeklyBase: [128, 134, 142, 151, 139, 148, 146],
  },
  {
    city: 'Bengaluru',
    area: 'Indiranagar / Hebbal',
    pm25: 38,
    pm10: 76,
    no2: 26,
    so2: 8,
    co: 0.8,
    o3: 41,
    temperature: 22,
    humidity: 58,
    windSpeed: 11.0,
    hourlyBase: [78, 84, 92, 88, 76, 68, 64, 62, 70, 78, 74, 76],
    weeklyBase: [68, 72, 79, 84, 74, 71, 76],
  },
  {
    city: 'Kolkata',
    area: 'Salt Lake / Park Street',
    pm25: 108,
    pm10: 196,
    no2: 49,
    so2: 14,
    co: 1.6,
    o3: 37,
    temperature: 21,
    humidity: 69,
    windSpeed: 7.4,
    hourlyBase: [238, 248, 256, 244, 222, 198, 186, 182, 204, 226, 240, 260],
    weeklyBase: [210, 222, 238, 246, 230, 248, 260],
  },
];

export function buildDemoAqiPayload(cityQuery = 'Delhi', areaQuery = '') {
  const normalized = cityQuery.trim().toLowerCase();
  const matched =
    DEMO_CITIES.find((c) => c.city.toLowerCase() === normalized) ||
    DEMO_CITIES.find((c) => normalized.includes(c.city.toLowerCase())) ||
    DEMO_CITIES[0];

  const aqi = calculateCpcbAqi({ pm25: matched.pm25, pm10: matched.pm10 });
  const cat = getCpcbCategory(aqi);
  const hours = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return {
    location: {
      city: cityQuery.trim() || matched.city,
      area: areaQuery.trim() || matched.area,
      matchedStation: `${matched.city} (${matched.area})`,
    },
    standard: 'Indian CPCB NAQI (0–500)',
    aqi,
    category: cat.category,
    color: cat.color,
    impact: cat.impact,
    precaution: cat.precaution,
    pollutants: {
      pm25: matched.pm25,
      pm10: matched.pm10,
      no2: matched.no2,
      so2: matched.so2,
      co: matched.co,
      o3: matched.o3,
    },
    weather: {
      temperature: matched.temperature,
      humidity: matched.humidity,
      windSpeed: matched.windSpeed,
    },
    hourlyTrend: hours.map((time, idx) => ({
      time,
      aqi: matched.hourlyBase[idx],
      pm25: Math.round(matched.hourlyBase[idx] * 0.52),
    })),
    historicalTrend: days.map((day, idx) => ({
      day,
      aqi: matched.weeklyBase[idx],
      pm25: Math.round(matched.weeklyBase[idx] * 0.51),
    })),
    lastUpdated: new Date().toISOString(),
    isDemo: true,
    source: 'Demo Mode (Sample CPCB-aligned Winter Smog Dataset)',
    notice:
      'Showing clearly labeled Demo Mode sample data because live OpenAQ/WAQI API credentials are not configured in .env.',
  };
}
