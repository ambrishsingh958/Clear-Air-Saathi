import React, { useEffect, useState } from 'react';
import { MapPin, ShieldCheck, Sparkles, Users, X, Navigation } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LifestyleType } from '../types';

const LIFESTYLES: LifestyleType[] = [
  'Student',
  'Working Professional',
  'Homemaker',
  'Senior Citizen',
  'Outdoor Worker',
];

const CITIES = ['Delhi', 'Gurugram', 'Noida', 'Lucknow', 'Patna', 'Mumbai', 'Bengaluru', 'Kolkata'];

const GOALS_LIST = [
  'Reduce pollution exposure',
  'Protect children & elders',
  'Switch to public transport',
  'Cleaner indoor air',
  'Lower carbon footprint',
];

export const OnboardingModal: React.FC = () => {
  const { showOnboarding, setShowOnboarding, profile, updateProfile, refreshAqi } = useApp();

  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [area, setArea] = useState(profile.area);
  const [lifestyle, setLifestyle] = useState<LifestyleType>(profile.lifestyle);
  const [familySize, setFamilySize] = useState<number>(profile.familySize);
  const [hasVulnerableMembers, setHasVulnerableMembers] = useState<boolean>(
    profile.hasVulnerableMembers
  );
  const [outdoorDuration, setOutdoorDuration] = useState(profile.outdoorDuration);
  const [preferredTransport, setPreferredTransport] = useState(profile.preferredTransport);
  const [goals, setGoals] = useState<string[]>(profile.sustainabilityGoals);
  const [locStatus, setLocStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!showOnboarding || !profile.onboardingCompleted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowOnboarding(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showOnboarding, profile.onboardingCompleted, setShowOnboarding]);

  if (!showOnboarding) return null;

  const toggleGoal = (goal: string) => {
    setGoals((prev) => (prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]));
  };

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('Geolocation is not supported by your browser.');
      return;
    }
    setLocStatus('Requesting permission...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setLocStatus('Location detected! Refreshing air quality...');
        await refreshAqi(city, area, pos.coords.latitude, pos.coords.longitude);
        setLocStatus('Location permission granted and readings updated.');
      },
      () => {
        setLocStatus('Location permission declined. Using selected city instead.');
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) {
      setError('Please select or enter your city.');
      return;
    }
    setError(null);
    updateProfile({
      name: name.trim(),
      city: city.trim(),
      area: area.trim(),
      lifestyle,
      familySize: Math.max(1, familySize),
      hasVulnerableMembers,
      outdoorDuration,
      preferredTransport,
      sustainabilityGoals: goals.length > 0 ? goals : ['Reduce pollution exposure'],
      onboardingCompleted: true,
    });
    await refreshAqi(city.trim(), area.trim());
    setShowOnboarding(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-slate-900 via-sky-950 to-emerald-950 text-white p-6 rounded-t-2xl flex items-start justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-full mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Personalized Clean-Air Setup
            </div>
            <h2 id="onboarding-title" className="text-xl font-display font-bold">
              Welcome to ClearAir Saathi
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Tell us a little about your household so our AI can tailor daily routines and alerts.
            </p>
          </div>
          {profile.onboardingCompleted && (
            <button
              onClick={() => setShowOnboarding(false)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              aria-label="Close onboarding"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Name (optional)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Aarav Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                City *
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Area or Locality
              </label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Anand Vihar, Sector 62"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Lifestyle
              </label>
              <select
                value={lifestyle}
                onChange={(e) => setLifestyle(e.target.value as LifestyleType)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {LIFESTYLES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Optional Location Permission */}
          <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-sky-600 dark:text-sky-400 mt-0.5 shrink-0" />
              <div className="text-xs">
                <div className="font-semibold text-slate-800 dark:text-slate-200">
                  Optional Browser Location Access
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  {locStatus || 'Only used with your permission to match nearby air monitoring stations.'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRequestLocation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shrink-0"
            >
              <Navigation className="w-3.5 h-3.5" />
              Use My Location
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Family Size
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={familySize}
                onChange={(e) => setFamilySize(Number(e.target.value) || 1)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Daily Outdoor Activity
              </label>
              <select
                value={outdoorDuration}
                onChange={(e) => setOutdoorDuration(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Under 30 mins">Under 30 mins</option>
                <option value="30–60 mins">30–60 mins</option>
                <option value="1–2 hours">1–2 hours</option>
                <option value="2+ hours">2+ hours</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Preferred Transport
              </label>
              <select
                value={preferredTransport}
                onChange={(e) => setPreferredTransport(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Metro / Public Transit">Metro / Public Transit</option>
                <option value="Bus">City Bus</option>
                <option value="Walking / Cycling">Walking / Cycling</option>
                <option value="Carpool / EV">Carpool / EV</option>
                <option value="Private Car / Two-Wheeler">Private Car / Two-Wheeler</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 cursor-pointer">
            <input
              type="checkbox"
              checked={hasVulnerableMembers}
              onChange={(e) => setHasVulnerableMembers(e.target.checked)}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
            <div className="text-xs">
              <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                Children or elderly members in the household
              </div>
              <div className="text-slate-500 dark:text-slate-400">
                Enables stricter outdoor play &amp; indoor filtration recommendations.
              </div>
            </div>
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Sustainability Goals
            </label>
            <div className="flex flex-wrap gap-2">
              {GOALS_LIST.map((goal) => {
                const selected = goals.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleGoal(goal)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      selected
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Stored locally; no precise GPS shared publicly.
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white text-sm font-semibold shadow-sm transition-all"
            >
              Save &amp; Personalize
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
