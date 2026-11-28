import React from 'react';
import {
  Activity,
  ArrowRight,
  Flame,
  Hash,
  MapPin,
  Newspaper,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAqiBadgeClasses } from '../utils/cpcb';

const TRENDING_HASHTAGS = [
  '#CleanAirForAll',
  '#BeatWinterSmog',
  '#BreatheBetter',
  '#GreenCommute',
  '#SaveOurPlanet',
  '#AQIAwareness',
  '#SustainableCities',
];

export const RightSidebar: React.FC = () => {
  const {
    aqiData,
    profile,
    setActivePage,
    newsHeadlines,
    socialUsers,
    currentUser,
    toggleFollowUser,
    setExploreQuery,
    openUserProfile,
  } = useApp();

  const suggestions = socialUsers.filter((u) => u.id !== 'u-me').slice(0, 3);

  const handleHashtagClick = (tag: string) => {
    setExploreQuery(tag);
    setActivePage('explore');
  };

  return (
    <aside className="hidden xl:flex flex-col w-80 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto p-4 space-y-4 border-l border-slate-200/70 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xs">
      {/* Live / Demo AQI in User's City */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            {profile.city} AQI
          </span>
          <button
            onClick={() => setActivePage('dashboard')}
            className="text-[11px] font-semibold text-sky-600 hover:underline inline-flex items-center gap-0.5"
          >
            Dashboard <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-3xl font-display font-extrabold text-slate-900 dark:text-white">
            {aqiData?.aqi ?? '—'}
          </div>
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${getAqiBadgeClasses(
              aqiData?.category || 'Unavailable'
            )}`}
          >
            {aqiData?.category || 'Loading'}
          </span>
        </div>
        <div className="text-[11px] text-slate-500 flex justify-between">
          <span>PM2.5: {aqiData?.pollutants.pm25 ?? 'N/A'} µg/m³</span>
          <span>{aqiData?.isDemo ? 'Demo Data' : 'Live Feed'}</span>
        </div>
      </div>

      {/* Latest Environmental Headlines */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Newspaper className="w-3.5 h-3.5 text-emerald-600" />
            Latest Headlines
          </h3>
          <button
            onClick={() => setActivePage('news')}
            className="text-[11px] font-semibold text-emerald-600 hover:underline"
          >
            All News
          </button>
        </div>
        <div className="space-y-2.5">
          {newsHeadlines.slice(0, 3).map((n) => (
            <button
              key={n.id}
              onClick={() => setActivePage('news')}
              className="w-full text-left group space-y-0.5"
            >
              <div className="text-[10px] font-semibold text-sky-600 dark:text-sky-400">
                {n.category} {n.isSample ? '• Sample' : ''}
              </div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 line-clamp-2">
                {n.title}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Trending Hashtags */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-2.5">
        <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-500" />
          Trending Hashtags
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {TRENDING_HASHTAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => handleHashtagClick(tag)}
              className="inline-flex items-center gap-0.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
            >
              <Hash className="w-3 h-3" />
              {tag.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Suggested People to Follow */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3">
        <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
          <UserPlus className="w-3.5 h-3.5 text-sky-600" />
          Suggested to Follow
        </h3>
        <div className="space-y-2.5">
          {suggestions.map((u) => {
            const isFollowing = currentUser?.following.includes(u.id);
            return (
              <div key={u.id} className="flex items-center justify-between gap-2">
                <button
                  onClick={() => openUserProfile(u.id)}
                  className="flex items-center gap-2 text-left min-w-0"
                >
                  <img
                    src={u.avatar}
                    alt={u.displayName}
                    className="w-8 h-8 rounded-full bg-slate-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {u.displayName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      @{u.username} • {u.city}
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => toggleFollowUser(u.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 transition-colors ${
                    isFollowing
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Popular Communities & Active Challenges */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-emerald-600" />
            Popular Communities
          </h3>
          <button
            onClick={() => setActivePage('community')}
            className="text-[11px] font-semibold text-emerald-600 hover:underline"
          >
            Explore
          </button>
        </div>
        <div className="space-y-1.5 text-xs">
          {['Delhi Clean Air Community', 'Students for Clean Air', 'Green Transportation Network'].map(
            (name) => (
              <button
                key={name}
                onClick={() => setActivePage('community')}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium truncate"
              >
                {name}
              </button>
            )
          )}
        </div>
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            Green Challenges
          </span>
          <button
            onClick={() => setActivePage('challenges')}
            className="text-[11px] font-semibold text-sky-600 hover:underline inline-flex items-center gap-0.5"
          >
            Join <Activity className="w-3 h-3" />
          </button>
        </div>
      </div>
    </aside>
  );
};
