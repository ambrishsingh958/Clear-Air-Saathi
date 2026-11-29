import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bike,
  CloudSun,
  Droplets,
  Home,
  Info,
  Leaf,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Thermometer,
  Users,
  Wind,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { CPCB_SCALE, getAqiBadgeClasses } from '../utils/cpcb';

interface CityOverview {
  city: string;
  area: string;
  aqi: number;
  category: string;
  color: string;
  pm25: number;
  pm10: number;
  temperature: number;
  isDemo: boolean;
}

export const DashboardPage: React.FC = () => {
  const {
    aqiData,
    aqiLoading,
    aqiError,
    refreshAqi,
    profile,
    updateProfile,
    setActivePage,
    alerts,
    impact,
    joinedChallenges,
    askAiWithQuestion,
  } = useApp();

  const [cities, setCities] = useState<CityOverview[]>([]);
  const [chartView, setChartView] = useState<'hourly' | 'weekly'>('hourly');
  const aqiSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/cities')
      .then((r) => r.json())
      .then((d) => setCities(d.cities || []))
      .catch(() => {});
  }, []);

  const handleSelectCity = async (cityName: string, areaName: string) => {
    updateProfile({ city: cityName, area: areaName });
    await refreshAqi(cityName, areaName);
  };

  const scrollToAqi = () => {
    refreshAqi();
    aqiSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const aqi = aqiData?.aqi ?? null;

  const personalRec =
    aqi === null
      ? 'Air quality readings are currently unavailable. Check local CPCB updates before planning outdoor exercise.'
      : aqi > 300
        ? `In ${profile.city}, air quality is ${aqiData?.category}. As a ${profile.lifestyle}, keep windows sealed, avoid outdoor workouts, and wear an N95 mask if stepping out.`
        : aqi > 150
          ? `Moderate-to-Poor smog in ${profile.city}. Schedule essential errands between 12:00–16:00, use ${profile.preferredTransport}, and keep indoor air clean.`
          : `Air quality in ${profile.city} is ${aqiData?.category}. It is a good window for walking, cycling, and natural cross-ventilation.`;

  return (
    <div className="space-y-6">
      {/* Homepage Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-emerald-900 text-white p-6 sm:p-10 shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
              <Leaf className="w-3.5 h-3.5" />
              CLEARAIR SAATHI • SMART URBAN AIR COMPANION
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight leading-tight">
              Every Breath Matters. Let&apos;s Make Every Choice Count.
            </h1>
            <p className="text-slate-200 text-sm sm:text-base max-w-xl leading-relaxed">
              Your intelligent companion for cleaner air, healthier routines, and sustainable
              communities.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={scrollToAqi}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shadow-md transition-all"
              >
                <Activity className="w-4 h-4" />
                Check My Air Quality
              </button>
              <button
                onClick={() => setActivePage('assistant')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm backdrop-blur-xs transition-all"
              >
                <Sparkles className="w-4 h-4 text-sky-300" />
                Ask AI Assistant
              </button>
            </div>
          </div>

          {/* Clean Sustainable Smart City SVG Visual */}
          <div className="lg:col-span-5 flex justify-center">
            <svg
              viewBox="0 0 400 260"
              className="w-full max-w-md drop-shadow-lg"
              aria-label="Clean green sustainable smart city illustration"
            >
              <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              <rect x="10" y="10" width="380" height="240" rx="24" fill="url(#skyGrad)" stroke="#38bdf8" strokeOpacity="0.25" />
              {/* Sun & Wind Turbines */}
              <circle cx="320" cy="62" r="24" fill="#fde047" fillOpacity="0.85" />
              <path d="M85 180 L85 95" stroke="#e2e8f0" strokeWidth="3" />
              <path d="M85 95 L68 78 M85 95 L104 82 M85 95 L85 118" stroke="#34d399" strokeWidth="3" strokeLinecap="round" />
              {/* Green Smart Buildings */}
              <rect x="120" y="105" width="44" height="95" rx="6" fill="#0ea5e9" fillOpacity="0.75" />
              <rect x="172" y="80" width="52" height="120" rx="6" fill="#10b981" fillOpacity="0.85" />
              <rect x="232" y="118" width="42" height="82" rx="6" fill="#38bdf8" fillOpacity="0.7" />
              <rect x="282" y="96" width="46" height="104" rx="6" fill="#0284c7" fillOpacity="0.8" />
              {/* Solar panels on roof */}
              <rect x="178" y="72" width="40" height="6" rx="2" fill="#bae6fd" />
              {/* Trees & Metro */}
              <circle cx="52" cy="182" r="18" fill="#22c55e" />
              <circle cx="348" cy="180" r="20" fill="#16a34a" />
              <rect x="30" y="200" width="340" height="16" rx="8" fill="#0f172a" fillOpacity="0.65" />
              <rect x="140" y="192" width="90" height="12" rx="6" fill="#34d399" />
              <text x="200" y="236" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="600">
                Clean Air • Solar Transit • Healthy Families
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* Demo Mode / Data Source Transparency Banner */}
      {aqiData?.isDemo && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-900 dark:text-sky-200 text-xs sm:text-sm">
          <Info className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Demo Mode Active: </span>
            {aqiData.notice} Sample CPCB-aligned readings are shown for demonstration and are
            clearly labeled — never presented as live real-time sensor feeds.
          </div>
        </div>
      )}

      {aqiError && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm flex items-center justify-between">
          <span>{aqiError}</span>
          <button
            onClick={() => refreshAqi()}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Live/Demo AQI & Weather Grid */}
      <div ref={aqiSectionRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Current AQI Card */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                {aqiData?.location.city || profile.city}
                {aqiData?.location.area ? ` • ${aqiData.location.area}` : ''}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Standard: {aqiData?.standard || 'Indian CPCB NAQI (0–500)'}
              </div>
            </div>
            <button
              onClick={() => refreshAqi()}
              disabled={aqiLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${aqiLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-5xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white">
                {aqiLoading ? '—' : (aqi ?? 'N/A')}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getAqiBadgeClasses(
                    aqiData?.category || 'Unavailable'
                  )}`}
                >
                  {aqiData?.category || 'Loading'}
                </span>
                {aqiData?.isDemo && (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                    Demo Data
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-right">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <div className="text-[11px] text-slate-500">PM2.5</div>
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  {aqiData?.pollutants.pm25 ?? 'N/A'}{' '}
                  <span className="text-[10px] font-normal text-slate-400">µg/m³</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                <div className="text-[11px] text-slate-500">PM10</div>
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  {aqiData?.pollutants.pm10 ?? 'N/A'}{' '}
                  <span className="text-[10px] font-normal text-slate-400">µg/m³</span>
                </div>
              </div>
            </div>
          </div>

          {/* Other Pollutants & Weather */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Thermometer className="w-3.5 h-3.5 text-amber-500" />
              <span>{aqiData?.weather.temperature ?? 'N/A'}°C</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Droplets className="w-3.5 h-3.5 text-sky-500" />
              <span>{aqiData?.weather.humidity ?? 'N/A'}% RH</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <Wind className="w-3.5 h-3.5 text-emerald-500" />
              <span>{aqiData?.weather.windSpeed ?? 'N/A'} km/h</span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
            {[
              { label: 'NO₂', val: aqiData?.pollutants.no2, unit: 'µg/m³' },
              { label: 'SO₂', val: aqiData?.pollutants.so2, unit: 'µg/m³' },
              { label: 'CO', val: aqiData?.pollutants.co, unit: 'mg/m³' },
              { label: 'O₃', val: aqiData?.pollutants.o3, unit: 'µg/m³' },
            ].map((p) => (
              <div key={p.label} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                <div className="text-slate-400 font-medium">{p.label}</div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  {p.val ?? '—'}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-slate-700 dark:text-slate-300">
            <span className="font-semibold">Health Precaution: </span>
            {aqiData?.precaution}
          </div>

          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>Source: {aqiData?.source || 'Loading'}</span>
            <span>
              Updated:{' '}
              {aqiData?.lastUpdated
                ? new Date(aqiData.lastUpdated).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '—'}
            </span>
          </div>
        </div>

        {/* AQI Trend & Historical Charts */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                {chartView === 'hourly' ? 'Hourly Pollution Trend' : '7-Day Historical AQI'}
              </h2>
              <p className="text-xs text-slate-500">
                {aqiData?.isDemo
                  ? 'Sample winter-smog diurnal pattern (Demo Mode)'
                  : 'CPCB AQI & PM2.5 (µg/m³) progression'}
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-semibold">
              <button
                onClick={() => setChartView('hourly')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  chartView === 'hourly'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                Hourly Trend
              </button>
              <button
                onClick={() => setChartView('weekly')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  chartView === 'weekly'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                7-Day History
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartView === 'hourly' ? (
                <AreaChart data={aqiData?.hourlyTrend || []}>
                  <defs>
                    <linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="aqi"
                    name="CPCB AQI"
                    stroke="#0ea5e9"
                    strokeWidth={2.5}
                    fill="url(#aqiFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="pm25"
                    name="PM2.5 (µg/m³)"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              ) : (
                <BarChart data={aqiData?.historicalTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="aqi" name="CPCB AQI" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="pm25" name="PM2.5 (µg/m³)" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* CPCB Scale Legend */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[10px]">
            {CPCB_SCALE.map((s) => (
              <div
                key={s.label}
                className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-center"
              >
                <div className="h-1.5 rounded-full mb-1" style={{ backgroundColor: s.color }} />
                <div className="font-bold text-slate-800 dark:text-slate-200">{s.label}</div>
                <div className="text-slate-400">{s.range}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Personalized Recommendation & Active Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-600/10 to-sky-600/10 border border-emerald-500/25 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display font-bold text-slate-900 dark:text-white">
              <CloudSun className="w-5 h-5 text-emerald-600" />
              Personalized Daily Recommendation
            </div>
            <button
              onClick={() => setActivePage('daily-plan')}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline"
            >
              Open My Daily Plan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{personalRec}</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-display font-bold text-slate-900 dark:text-white">
              <ShieldAlert className="w-5 h-5 text-rose-500" />
              Active Pollution Alerts ({alerts.length})
            </div>
            <button
              onClick={() => setActivePage('alerts')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1 hover:underline"
            >
              View All Alerts <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {alerts.length === 0 ? (
            <p className="text-xs text-slate-500">No active pollution alerts for current readings.</p>
          ) : (
            <div className="space-y-2">
              {alerts.slice(0, 2).map((al) => (
                <div
                  key={al.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-start gap-2.5 text-xs"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {al.type} — {al.readings}
                    </div>
                    <div className="text-slate-600 dark:text-slate-400 mt-0.5">
                      {al.recommendedAction}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Direct Impact & Winter Smog Action Hub (Tailored to Location & Lifestyle) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              How Your Choices Make a Direct Difference Today
            </h2>
            <p className="text-xs text-slate-500">
              Tailored for <strong>{profile.lifestyle}s</strong> in <strong>{profile.city}</strong>
              {profile.hasVulnerableMembers ? ' (with children/elderly at home)' : ''}.
            </p>
          </div>
          <button
            onClick={() => setActivePage('assistant')}
            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline"
          >
            Ask AI for a custom plan <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
            <div className="font-bold text-emerald-800 dark:text-emerald-300">
              1. Low-Emission Daily Routine
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {aqi && aqi > 200
                ? 'Move morning exercise indoors (5–9 AM inversion peak) and schedule errands for 12–4 PM.'
                : 'Take advantage of midday air mixing for outdoor walks and keep evening errands low-traffic.'}
            </p>
            <div className="pt-1 font-semibold text-slate-900 dark:text-white">
              Direct Impact: Cuts peak-hour PM2.5 inhalation when smog is trapped near ground level.
            </div>
          </div>

          <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/20 space-y-2">
            <div className="font-bold text-sky-800 dark:text-sky-300">
              2. Indoor Air Quality Hacks
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              Seal exterior windows during smog spikes, damp-mop instead of dry sweeping, run kitchen
              exhaust while cooking, and skip incense/candles.
            </p>
            <div className="pt-1 font-semibold text-slate-900 dark:text-white">
              Direct Impact: Prevents indoor PM2.5 buildup in bedrooms and living spaces without unsafe
              ozone devices.
            </div>
          </div>

          <div className="p-4 rounded-xl bg-teal-500/10 border border-teal-500/20 space-y-2">
            <div className="font-bold text-teal-800 dark:text-teal-300">
              3. Sustainable Alternatives
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              Swap solo petrol car trips for Metro, electric bus, carpooling, or cycling/walking on
              low-traffic lanes.
            </p>
            <div className="pt-1 font-semibold text-slate-900 dark:text-white">
              Direct Impact: Avoids ~1.5 kg est. CO₂ per 10 km Metro commute &amp; reduces roadside
              tailpipe exhaust.
            </div>
          </div>
        </div>

        {/* 1-Click Winter Smog Scenario Prompts */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Quick Ask Saathi AI:</span>
          {[
            'Can children play outdoors today?',
            'What time is better for outdoor exercise?',
            'How can I improve indoor air quality?',
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => askAiWithQuestion(prompt)}
              className="text-xs px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </section>

      {/* Quick Action Feature Cards (Indoor, Travel, Impact, Community) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            page: 'indoor' as const,
            title: 'Breathe Better at Home',
            desc: 'HEPA guidance, safe ventilation windows & household checklist.',
            icon: Home,
            color: 'text-sky-600 bg-sky-500/10',
          },
          {
            page: 'travel' as const,
            title: 'Travel Green',
            desc: 'Compare Metro, bus, cycling & EV routes with CO₂ estimates.',
            icon: Bike,
            color: 'text-emerald-600 bg-emerald-500/10',
          },
          {
            page: 'impact' as const,
            title: 'My Green Impact',
            desc: `${impact.co2SavedKg} kg est. CO₂ avoided across ${impact.privateTripsAvoided} trips.`,
            icon: Leaf,
            color: 'text-teal-600 bg-teal-500/10',
          },
          {
            page: 'community' as const,
            title: 'Community Challenges',
            desc: `${joinedChallenges.length} active challenge(s) & city clean-air drives.`,
            icon: Users,
            color: 'text-indigo-600 bg-indigo-500/10',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.page}
              onClick={() => setActivePage(card.page)}
              className="text-left p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 shadow-xs transition-all group"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="font-display font-bold text-slate-900 dark:text-white text-sm flex items-center justify-between">
                {card.title}
                <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-600" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{card.desc}</p>
            </button>
          );
        })}
      </div>

      {/* City Pollution Overview */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              City Pollution Overview (Sample CPCB Comparison)
            </h2>
            <p className="text-xs text-slate-500">
              Click any city to switch your active dashboard location.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {cities.map((c) => {
            const active = profile.city.toLowerCase() === c.city.toLowerCase();
            return (
              <button
                key={c.city}
                onClick={() => handleSelectCity(c.city, c.area)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  active
                    ? 'border-emerald-500 bg-emerald-500/5 ring-1 ring-emerald-500/40'
                    : 'border-slate-200 dark:border-slate-800 hover:border-sky-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">{c.city}</span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full border ${getAqiBadgeClasses(
                      c.category
                    )}`}
                  >
                    {c.aqi}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 truncate mt-0.5">{c.area}</div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-2 flex justify-between">
                  <span>PM2.5: {c.pm25}</span>
                  <span>{c.category}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
