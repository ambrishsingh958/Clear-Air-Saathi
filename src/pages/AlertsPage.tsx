import React from 'react';
import { AlertTriangle, BellRing, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AlertsPage: React.FC = () => {
  const { alerts, aqiData, profile, refreshAqi, aqiLoading } = useApp();

  const severityStyles: Record<string, string> = {
    Critical: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40',
    High: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/40',
    Moderate: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40',
    Info: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BellRing className="w-6 h-6 text-emerald-600" />
            Smart Pollution Alerts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Data-driven alerts for {profile.city}, triggered only when supported by current
            readings.
          </p>
        </div>

        <button
          onClick={() => refreshAqi()}
          disabled={aqiLoading}
          className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold"
        >
          {aqiLoading ? 'Checking...' : 'Re-check Readings'}
        </button>
      </div>

      {aqiData?.isDemo && (
        <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-900 dark:text-sky-200 flex items-center gap-2">
          <Info className="w-4 h-4 text-sky-600 shrink-0" />
          <span>
            Alerts below are evaluated against the currently loaded <strong>Demo Mode</strong>{' '}
            readings for {aqiData.location.city}.
          </span>
        </div>
      )}

      {alerts.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h3 className="font-display font-bold text-base">No Active Threshold Alerts</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            No readings currently cross alert thresholds, or sensor data is unavailable.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {alert.severity === 'Critical' || alert.severity === 'High' ? (
                    <ShieldAlert className="w-5 h-5 text-rose-500" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                  )}
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                    {alert.type}
                  </h3>
                </div>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    severityStyles[alert.severity] || severityStyles.Info
                  }`}
                >
                  {alert.severity} Severity
                </span>
              </div>

              <div className="text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-500/10 px-3 py-1.5 rounded-lg inline-block">
                Current Readings: {alert.readings}
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300">{alert.explanation}</p>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-slate-800 dark:text-slate-200">
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  Recommended Action:{' '}
                </span>
                {alert.recommendedAction}
              </div>

              <div className="text-[11px] text-slate-400">
                Timestamp: {new Date(alert.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
