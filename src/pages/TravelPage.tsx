import React, { useState } from 'react';
import { Bike, Check, Clock, Coins, Info, Leaf, MapPin, Navigation } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TravelComparisonResult } from '../types';

export const TravelPage: React.FC = () => {
  const { profile, logGreenTrip } = useApp();
  const [origin, setOrigin] = useState(`${profile.area || 'Rajiv Chowk'}, ${profile.city}`);
  const [destination, setDestination] = useState(`Cyber Hub, ${profile.city}`);
  const [result, setResult] = useState<TravelComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loggedId, setLoggedId] = useState<string | null>(null);

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) {
      setError('Please enter both a starting location and a destination.');
      return;
    }
    setError(null);
    setLoading(true);
    setLoggedId(null);
    try {
      const res = await fetch('/api/travel/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin: origin.trim(), destination: destination.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not calculate travel options');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to compare routes right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleLog = (optId: string, savedKg: number, mode: string) => {
    const isPublic = mode.includes('Metro') || mode.includes('Bus');
    logGreenTrip(savedKg, isPublic);
    setLoggedId(optId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Bike className="w-6 h-6 text-emerald-600" />
          Travel Green — Sustainable Commute Planner
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Compare travel time, estimated cost, convenience, and estimated CO₂ savings vs. solo
          driving.
        </p>
      </div>

      <form
        onSubmit={handleCompare}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4"
      >
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs font-medium">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Starting Location *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-emerald-600 absolute left-3 top-3" />
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g., Sector 62, Noida"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Destination *
            </label>
            <div className="relative">
              <Navigation className="w-4 h-4 text-sky-600 absolute left-3 top-3" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., Connaught Place, Delhi"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white font-semibold text-sm shadow-sm disabled:opacity-60 transition-all"
            >
              {loading ? 'Calculating...' : 'Compare Green Routes'}
            </button>
          </div>
        </div>
      </form>

      {result && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-start gap-3 text-xs">
            <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-slate-900 dark:text-white">
                Estimated Distance: {result.distanceKm} km ({result.distanceSource}) • Solo Petrol
                Car Baseline: ~{result.baselineSoloCarCo2Kg} kg CO₂
              </div>
              <div className="text-slate-600 dark:text-slate-300 mt-0.5">{result.disclaimer}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.options.map((opt) => {
              const isLogged = loggedId === opt.id;
              return (
                <div
                  key={opt.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                        {opt.mode}
                      </h3>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        Saves ~{opt.co2SavedVsSoloCarKg} kg CO₂
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                        <div className="text-slate-400 flex items-center gap-1 text-[10px]">
                          <Clock className="w-3 h-3" /> Time (est.)
                        </div>
                        <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                          {opt.travelTimeMin} min
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                        <div className="text-slate-400 flex items-center gap-1 text-[10px]">
                          <Coins className="w-3 h-3" /> Cost (est.)
                        </div>
                        <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                          ₹{opt.estimatedCostInr}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                        <div className="text-slate-400 flex items-center gap-1 text-[10px]">
                          <Leaf className="w-3 h-3" /> CO₂ (est.)
                        </div>
                        <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                          {opt.estimatedCo2Kg} kg
                        </div>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-400 pt-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Convenience:
                      </span>{' '}
                      {opt.convenience}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{opt.practicalNote}</p>
                  </div>

                  <button
                    onClick={() => handleLog(opt.id, opt.co2SavedVsSoloCarKg, opt.mode)}
                    disabled={isLogged}
                    className={`w-full py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
                      isLogged
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 text-white'
                    }`}
                  >
                    {isLogged ? (
                      <>
                        <Check className="w-4 h-4" /> Logged to My Green Impact
                      </>
                    ) : (
                      'Log This Green Trip'
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
