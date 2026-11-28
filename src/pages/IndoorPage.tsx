import React, { useState } from 'react';
import { CheckCircle2, Circle, Home, ShieldAlert, Wind } from 'lucide-react';
import { useApp } from '../context/AppContext';

type Tier = 'Free' | 'Low-Cost' | 'Investment-Based';

interface IndoorItem {
  id: string;
  title: string;
  tier: Tier;
  description: string;
}

const INDOOR_SOLUTIONS: IndoorItem[] = [
  {
    id: 'close-windows-smog',
    title: 'Close windows during severe outdoor pollution',
    tier: 'Free',
    description:
      'Seal exterior windows and balcony doors during early morning (5–9 AM) and late evening smog peaks when AQI > 200.',
  },
  {
    id: 'ventilate-clean-window',
    title: 'Ventilate when outdoor air quality improves',
    tier: 'Free',
    description:
      'Open opposite windows for 15–30 minutes in mid-afternoon (or whenever AQI dips below 120) to flush out indoor CO₂.',
  },
  {
    id: 'no-smoking',
    title: 'Keep home 100% smoke-free',
    tier: 'Free',
    description:
      'Avoid indoor tobacco smoking completely; secondhand smoke sharply spikes indoor PM2.5.',
  },
  {
    id: 'no-incense-candles',
    title: 'Avoid unnecessary incense sticks and candles',
    tier: 'Free',
    description:
      'Burning agarbatti, dhoop, or scented candles releases concentrated fine particles and VOCs indoors.',
  },
  {
    id: 'kitchen-exhaust',
    title: 'Always run kitchen exhaust while cooking',
    tier: 'Free',
    description:
      'Frying, tadka, and gas stoves generate high PM2.5 and NO₂; keep the chimney/exhaust fan on and kitchen door closed.',
  },
  {
    id: 'damp-mop',
    title: 'Damp dust cleaning instead of dry sweeping',
    tier: 'Free',
    description:
      'Use a damp microfiber cloth and wet mop so settled dust is captured rather than kicked back into breathing air.',
  },
  {
    id: 'door-draft-seal',
    title: 'Door draft stoppers & window weather-stripping',
    tier: 'Low-Cost',
    description:
      'Affordable foam or rubber seals under main doors reduce polluted outdoor air infiltration during winter smog.',
  },
  {
    id: 'filter-maintenance',
    title: 'Regular AC & purifier pre-filter cleaning',
    tier: 'Low-Cost',
    description:
      'Wash mesh pre-filters every 2 weeks and replace HEPA/carbon cartridges on schedule so airflow stays strong.',
  },
  {
    id: 'hepa-purifier',
    title: 'True HEPA (H13) Air Purifier in bedrooms',
    tier: 'Investment-Based',
    description:
      'Sized to your room area (CADR), a True HEPA purifier captures ≥99.95% of 0.3-micron particles without emitting ozone.',
  },
];

export const IndoorPage: React.FC = () => {
  const { indoorChecklist, toggleIndoorChecklist, aqiData } = useApp();
  const [tierFilter, setTierFilter] = useState<'All' | Tier>('All');

  const completed = INDOOR_SOLUTIONS.filter((s) => indoorChecklist[s.id]).length;
  const pct = Math.round((completed / INDOOR_SOLUTIONS.length) * 100);

  const visible =
    tierFilter === 'All'
      ? INDOOR_SOLUTIONS
      : INDOOR_SOLUTIONS.filter((s) => s.tier === tierFilter);

  const outdoorAqi = aqiData?.aqi ?? 250;
  const ventilationAdvice =
    outdoorAqi <= 120
      ? 'Outdoor air is relatively favorable right now—safe for 20–30 mins of cross-ventilation.'
      : 'Outdoor AQI is elevated right now—keep exterior windows closed and rely on indoor filtration.';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Home className="w-6 h-6 text-emerald-600" />
          Breathe Better at Home
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Practical, science-backed indoor air quality solutions organized by cost and effort.
        </p>
      </div>

      {/* Live Ventilation Guidance + Safety Warning */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-start gap-3 text-xs sm:text-sm">
          <Wind className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-slate-900 dark:text-white">
              Current Ventilation Guidance (Outdoor AQI: {aqiData?.aqi ?? 'N/A'})
            </div>
            <p className="text-slate-700 dark:text-slate-300 mt-1">{ventilationAdvice}</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3 text-xs sm:text-sm">
          <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-rose-800 dark:text-rose-200">
              Safety Notice: Avoid Ozone Generators
            </div>
            <p className="text-rose-700 dark:text-rose-300 mt-1">
              Never use ozone-generating air purifiers or unverified ionizers that emit ozone—ozone
              is a lung irritant. Stick to mechanical True HEPA + activated carbon filtration.
            </p>
          </div>
        </div>
      </div>

      {/* Checklist Progress & Tier Filter */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-display font-bold text-sm text-slate-900 dark:text-white">
              Household Clean-Air Checklist ({completed}/{INDOOR_SOLUTIONS.length} active)
            </div>
            <div className="text-xs text-slate-500">{pct}% of recommended home habits adopted</div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Free', 'Low-Cost', 'Investment-Based'] as const).map((tier) => (
              <button
                key={tier}
                onClick={() => setTierFilter(tier)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  tierFilter === tier
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Solutions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((item) => {
          const checked = Boolean(indoorChecklist[item.id]);
          const tierColor =
            item.tier === 'Free'
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : item.tier === 'Low-Cost'
                ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300';

          return (
            <button
              key={item.id}
              onClick={() => toggleIndoorChecklist(item.id)}
              className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                checked
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-400/50'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-sky-400'
              }`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${tierColor}`}>
                  {item.tier} Solution
                </span>
                {checked ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0" />
                )}
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
