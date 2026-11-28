import React, { useState } from 'react';
import { Award, Bike, Calculator, CheckCircle2, Info, Leaf, Train } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';

export const ImpactPage: React.FC = () => {
  const { impact, logGreenTrip } = useApp();
  const [simKm, setSimKm] = useState(10);
  const [simMode, setSimMode] = useState<'metro' | 'bus' | 'cycle'>('metro');

  const factorDiff = simMode === 'cycle' ? 0.185 : simMode === 'metro' ? 0.15 : 0.117;
  const estSaved = +(simKm * factorDiff).toFixed(2);

  const badges = [
    {
      name: 'First Green Commute',
      unlocked: impact.privateTripsAvoided >= 1,
      desc: 'Avoided 1+ private car trip',
    },
    {
      name: 'Metro & Bus Champion',
      unlocked: impact.publicTransportTrips >= 10,
      desc: '10+ public transit journeys logged',
    },
    {
      name: 'Clean-Air Habit Builder',
      unlocked: impact.sustainableActivitiesCompleted >= 12,
      desc: '12+ daily & indoor actions completed',
    },
    {
      name: '15 kg CO₂ Saver',
      unlocked: impact.co2SavedKg >= 15,
      desc: '15+ kg estimated CO₂ avoided',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Leaf className="w-6 h-6 text-emerald-600" />
          My Green Impact
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Measure your estimated carbon savings, avoided vehicle trips, and sustainable habits.
        </p>
      </div>

      {/* Important Scientific Accuracy Disclaimer */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-900 dark:text-white">
            Transparent Methodology &amp; Disclaimer:{' '}
          </span>
          <span className="text-slate-700 dark:text-slate-300">
            All CO₂ values are estimates comparing your chosen commute against a solo petrol car
            baseline (~0.185 kg CO₂/km). <strong>Note:</strong> Personal CO₂ savings reflect
            long-term climate impact and do not directly represent measurable reductions in local
            AQI or PM2.5.
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Est. CO₂ Avoided',
            value: `${impact.co2SavedKg} kg`,
            icon: Leaf,
            color: 'text-emerald-600 bg-emerald-500/10',
          },
          {
            label: 'Private Trips Avoided',
            value: impact.privateTripsAvoided,
            icon: Bike,
            color: 'text-sky-600 bg-sky-500/10',
          },
          {
            label: 'Public Transit Journeys',
            value: impact.publicTransportTrips,
            icon: Train,
            color: 'text-indigo-600 bg-indigo-500/10',
          },
          {
            label: 'Sustainable Activities',
            value: impact.sustainableActivitiesCompleted,
            icon: CheckCircle2,
            color: 'text-teal-600 bg-teal-500/10',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${kpi.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-display font-extrabold text-slate-900 dark:text-white">
                {kpi.value}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      {/* Interactive Trip Impact Calculator */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 font-display font-bold text-base text-slate-900 dark:text-white">
          <Calculator className="w-5 h-5 text-emerald-600" />
          Quick Green Trip Calculator &amp; Logger
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Trip Distance: {simKm} km
            </label>
            <input
              type="range"
              min={1}
              max={40}
              value={simKm}
              onChange={(e) => setSimKm(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Mode Chosen Instead of Solo Car
            </label>
            <select
              value={simMode}
              onChange={(e) => setSimMode(e.target.value as 'metro' | 'bus' | 'cycle')}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="metro">Metro Rail (~0.150 kg/km saved)</option>
              <option value="bus">City Bus (~0.117 kg/km saved)</option>
              <option value="cycle">Walking / Cycling (~0.185 kg/km saved)</option>
            </select>
          </div>
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-500/10">
            <div>
              <div className="text-[11px] text-slate-500">Estimated Savings</div>
              <div className="text-lg font-display font-bold text-emerald-700 dark:text-emerald-300">
                ~{estSaved} kg CO₂
              </div>
            </div>
            <button
              onClick={() => logGreenTrip(estSaved, simMode !== 'cycle')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Log Trip
            </button>
          </div>
        </div>
      </div>

      {/* Weekly & Monthly Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="font-display font-bold text-sm mb-4">Weekly Est. CO₂ Avoided (kg)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={impact.weeklyProgress}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="co2SavedKg" name="Est. CO₂ Saved (kg)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs">
          <h3 className="font-display font-bold text-sm mb-4">Monthly Est. CO₂ Avoided (kg)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={impact.monthlyProgress}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="co2SavedKg" name="Est. CO₂ Saved (kg)" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs">
        <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          Clean-Air Achievement Badges
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {badges.map((b) => (
            <div
              key={b.name}
              className={`p-4 rounded-xl border ${
                b.unlocked
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 opacity-60'
              }`}
            >
              <div className="font-bold text-sm text-slate-900 dark:text-white">{b.name}</div>
              <div className="text-xs text-slate-500 mt-1">{b.desc}</div>
              <div className="mt-2 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                {b.unlocked ? 'Unlocked' : 'In Progress'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
