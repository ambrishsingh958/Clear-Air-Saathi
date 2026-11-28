import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotificationsPage: React.FC = () => {
  const { socialNotifications, refreshNotifications } = useApp();

  const markAllRead = async () => {
    await fetch('/api/notifications/read-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me' }),
    });
    await refreshNotifications();
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Bell className="w-6 h-6 text-emerald-600" />
            Notifications
          </h1>
          <p className="text-xs text-slate-500">
            Likes, comments, replies, followers, pollution alerts, and news updates.
          </p>
        </div>
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
        >
          <CheckCheck className="w-4 h-4 text-emerald-600" />
          Mark all read
        </button>
      </div>

      <div className="space-y-2.5">
        {socialNotifications.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            You&apos;re all caught up!
          </div>
        ) : (
          socialNotifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
                n.read
                  ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                  : 'bg-emerald-500/10 border-emerald-500/30 font-semibold'
              }`}
            >
              <div>
                <div className="text-slate-800 dark:text-slate-200">{n.text}</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
              {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
