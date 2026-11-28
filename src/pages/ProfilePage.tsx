import React, { useState } from 'react';
import { Bell, Check, Moon, Settings, Sun, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const {
    profile,
    updateProfile,
    darkMode,
    toggleDarkMode,
    routine,
    joinedChallenges,
    setShowOnboarding,
    refreshAqi,
  } = useApp();

  const [savedToast, setSavedToast] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await refreshAqi(profile.city, profile.area);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-emerald-600" />
            Profile and Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your household profile, location preferences, notifications, and theme.
          </p>
        </div>

        <button
          onClick={() => setShowOnboarding(true)}
          className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
        >
          Re-run Onboarding Wizard
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5"
      >
        <h2 className="font-display font-bold text-base flex items-center gap-2">
          <User className="w-5 h-5 text-emerald-600" />
          Household &amp; Location Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              placeholder="Optional"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">City</label>
            <input
              type="text"
              value={profile.city}
              onChange={(e) => updateProfile({ city: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Area / Locality</label>
            <input
              type="text"
              value={profile.area}
              onChange={(e) => updateProfile({ area: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Family Size</label>
            <input
              type="number"
              min={1}
              max={20}
              value={profile.familySize}
              onChange={(e) => updateProfile({ familySize: Number(e.target.value) || 1 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Preferred Transport</label>
            <input
              type="text"
              value={profile.preferredTransport}
              onChange={(e) => updateProfile({ preferredTransport: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <label className="flex items-center gap-2.5 pt-5 cursor-pointer text-xs font-semibold">
            <input
              type="checkbox"
              checked={profile.hasVulnerableMembers}
              onChange={(e) => updateProfile({ hasVulnerableMembers: e.target.checked })}
              className="w-4 h-4 accent-emerald-600"
            />
            Children / Elderly at Home
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            Save Preferences
          </button>
          {savedToast && (
            <span className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1">
              <Check className="w-4 h-4" /> Saved &amp; refreshed!
            </span>
          )}
        </div>
      </form>

      {/* Notifications & Theme */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <h2 className="font-display font-bold text-base flex items-center gap-2">
            <Bell className="w-5 h-5 text-sky-600" />
            Notification Settings
          </h2>
          <div className="space-y-3 text-xs">
            {[
              { key: 'severeAqi' as const, label: 'Severe AQI Threshold Alerts' },
              { key: 'highPm25' as const, label: 'High PM2.5 Advisory' },
              { key: 'ventilationWindow' as const, label: 'Improved Ventilation Window Alerts' },
              { key: 'dailyRoutineReminder' as const, label: 'Daily Clean-Air Routine Reminders' },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between cursor-pointer">
                <span className="font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
                <input
                  type="checkbox"
                  checked={profile.notifications[item.key]}
                  onChange={(e) =>
                    updateProfile({
                      notifications: { ...profile.notifications, [item.key]: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
          <h2 className="font-display font-bold text-base">Theme &amp; Saved Summary</h2>
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              {darkMode ? <Moon className="w-4 h-4 text-sky-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
              <span>{darkMode ? 'Dark Mode Active' : 'Light Mode Active'}</span>
            </div>
            <button
              onClick={toggleDarkMode}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold"
            >
              Switch to {darkMode ? 'Light' : 'Dark'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-emerald-500/10">
              <div className="text-slate-500">Saved Routine Items</div>
              <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                {routine.length}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-sky-500/10">
              <div className="text-slate-500">Joined Challenges</div>
              <div className="text-lg font-bold text-sky-700 dark:text-sky-300">
                {joinedChallenges.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
