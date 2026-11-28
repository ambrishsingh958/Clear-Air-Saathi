import { AqiData, SmartAlert, UserProfile } from '../types';

export const CPCB_SCALE = [
  { range: '0–50', label: 'Good', color: '#16a34a', desc: 'Minimal impact' },
  { range: '51–100', label: 'Satisfactory', color: '#65a30d', desc: 'Minor breathing discomfort to sensitive people' },
  { range: '101–200', label: 'Moderate', color: '#d97706', desc: 'Discomfort to people with lung/heart disease' },
  { range: '201–300', label: 'Poor', color: '#ea580c', desc: 'Breathing discomfort on prolonged exposure' },
  { range: '301–400', label: 'Very Poor', color: '#dc2626', desc: 'Respiratory illness on prolonged exposure' },
  { range: '401–500', label: 'Severe', color: '#7f1d1d', desc: 'Affects healthy people & seriously impacts existing conditions' },
];

export function getAqiBadgeClasses(category: string): string {
  switch (category) {
    case 'Good':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    case 'Satisfactory':
      return 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30';
    case 'Moderate':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    case 'Poor':
      return 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30';
    case 'Very Poor':
      return 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30';
    case 'Severe':
      return 'bg-rose-900/20 text-rose-800 dark:text-rose-200 border-rose-700/40';
    default:
      return 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30';
  }
}

export function deriveAlertsFromReadings(aqiData: AqiData | null, profile: UserProfile): SmartAlert[] {
  if (!aqiData || aqiData.aqi === null) return [];
  const alerts: SmartAlert[] = [];
  const aqi = aqiData.aqi;
  const pm25 = aqiData.pollutants.pm25;
  const ts = aqiData.lastUpdated;
  const prefix = aqiData.isDemo ? '[Demo Reading] ' : '';

  if (aqi >= 301) {
    alerts.push({
      id: 'alert-severe-aqi',
      type: 'Severe AQI Alert',
      severity: aqi >= 401 ? 'Critical' : 'High',
      readings: `${prefix}CPCB AQI: ${aqi} (${aqiData.category})`,
      explanation:
        aqi >= 401
          ? 'Air quality is in the Severe zone (401–500). Prolonged exposure affects even healthy individuals.'
          : 'Air quality is Very Poor (301–400), increasing respiratory irritation risk during winter smog.',
      recommendedAction:
        'Stay indoors as much as possible, seal window gaps during peak smog hours, and wear a fitted N95/KN95 mask if travel is unavoidable.',
      timestamp: ts,
    });
  }

  if (pm25 !== null && pm25 > 90) {
    alerts.push({
      id: 'alert-high-pm25',
      type: 'High PM2.5 Alert',
      severity: pm25 > 120 ? 'Critical' : 'High',
      readings: `${prefix}PM2.5: ${pm25} µg/m³ (CPCB 24-hr safe limit: 60 µg/m³)`,
      explanation:
        'Fine particulate matter (PM2.5) is significantly above the Indian CPCB 24-hour standard, allowing tiny particles to penetrate deep into airways.',
      recommendedAction:
        'Avoid outdoor jogging or cycling. Run a HEPA air purifier if available and damp-mop floors instead of dry sweeping.',
      timestamp: ts,
    });
  }

  if (aqi > 150) {
    alerts.push({
      id: 'alert-outdoor-caution',
      type: 'Outdoor Activity Caution',
      severity: aqi > 250 ? 'High' : 'Moderate',
      readings: `${prefix}AQI: ${aqi} | Wind: ${aqiData.weather.windSpeed ?? 'N/A'} km/h`,
      explanation: profile.hasVulnerableMembers
        ? 'Your household includes children or elderly members who are more sensitive to elevated particulate levels.'
        : 'Elevated particulate levels make strenuous outdoor exertion less safe.',
      recommendedAction:
        'Shift exercise indoors and postpone children’s outdoor play until AQI improves below 150.',
      timestamp: ts,
    });
  }

  if (aqi > 200) {
    alerts.push({
      id: 'alert-indoor-reminder',
      type: 'Indoor Air Quality Reminder',
      severity: 'Moderate',
      readings: `${prefix}Outdoor AQI: ${aqi} (${aqiData.category})`,
      explanation:
        'When outdoor air is heavily polluted, indoor sources like cooking smoke, incense, or candles can quickly compound indoor PM2.5.',
      recommendedAction:
        'Turn on your kitchen exhaust fan while cooking, skip incense/candles, and keep exterior windows closed.',
      timestamp: ts,
    });
  }

  if (aqi <= 120) {
    alerts.push({
      id: 'alert-ventilation-window',
      type: 'Improved Ventilation Opportunity',
      severity: 'Info',
      readings: `${prefix}CPCB AQI: ${aqi} (${aqiData.category})`,
      explanation:
        'Outdoor air quality is currently within a safer range for natural cross-ventilation.',
      recommendedAction:
        'Open opposite windows for 20–30 minutes to refresh indoor air and reduce indoor CO₂ buildup.',
      timestamp: ts,
    });
  }

  return alerts;
}
