import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Trophy, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  pointsPerCheckIn: number;
  badge: string;
  participants: string[];
  logs: { id: string; userId: string; note: string; photoUrl: string; points: number; createdAt: string }[];
}

interface LeaderboardEntry {
  rank: number;
  id: string;
  displayName: string;
  username: string;
  city: string;
  points: number;
  badges: string[];
}

export const ChallengesPage: React.FC = () => {
  const { refreshSocialUsers } = useApp();
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [photoById, setPhotoById] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const loadData = async () => {
    const res = await fetch('/api/challenges');
    const data = await res.json();
    if (Array.isArray(data.challenges)) setChallenges(data.challenges);
    if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleJoin = async (id: string) => {
    await fetch(`/api/challenges/${id}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me' }),
    });
    await loadData();
  };

  const handlePhoto = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoById((prev) => ({ ...prev, [id]: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleCheckIn = async (id: string) => {
    const res = await fetch(`/api/challenges/${id}/checkin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'u-me',
        note: noteById[id] || '',
        photoUrl: photoById[id] || '',
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNoteById((p) => ({ ...p, [id]: '' }));
      setPhotoById((p) => ({ ...p, [id]: '' }));
      setToast(`+${data.earnedPoints} pts earned!`);
      setTimeout(() => setToast(null), 2500);
      await loadData();
      await refreshSocialUsers();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            Green Social Challenges
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Transparent points: +20 to +50 pts per verified daily check-in, +15 bonus pts with
            achievement photo.
          </p>
        </div>
        {toast && (
          <span className="px-3 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
            {toast}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {challenges.map((ch) => {
          const joined = ch.participants.includes('u-me');
          return (
            <div
              key={ch.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    +{ch.pointsPerCheckIn} pts / check-in • Badge: {ch.badge}
                  </span>
                  <span className="text-slate-500">{ch.participants.length} joined</span>
                </div>
                <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  {ch.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">{ch.description}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteById[ch.id] || ''}
                    onChange={(e) => setNoteById((p) => ({ ...p, [ch.id]: e.target.value }))}
                    placeholder="Log today's progress..."
                    className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <label className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs cursor-pointer flex items-center">
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhoto(ch.id, e)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleJoin(ch.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold ${
                      joined
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        : 'bg-sky-600 text-white'
                    }`}
                  >
                    {joined ? 'Joined ✓' : 'Join'}
                  </button>
                  <button
                    onClick={() => handleCheckIn(ch.id)}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Check-In &amp; Earn Points
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Community Leaderboard */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <h2 className="font-display font-bold text-base flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          Weekly &amp; Monthly Community Leaderboard
        </h2>
        <div className="space-y-2.5">
          {leaderboard.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center">
                  {entry.rank}
                </span>
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {entry.displayName}{' '}
                    <span className="text-slate-400 font-normal">@{entry.username}</span>
                  </div>
                  <div className="text-slate-500">
                    {entry.city} • {entry.badges.slice(0, 2).join(', ')}
                  </div>
                </div>
              </div>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {entry.points} pts
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
