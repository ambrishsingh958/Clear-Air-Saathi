import React, { useEffect, useState } from 'react';
import { Award, Edit3, MapPin, Save, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SocialPost } from '../types';
import { PostCard } from '../components/PostCard';

export const SocialProfilePage: React.FC = () => {
  const { socialUsers, currentUser, viewedProfileId, toggleFollowUser, refreshSocialUsers } = useApp();
  const [userPosts, setUserPosts] = useState<SocialPost[]>([]);
  const [editing, setEditing] = useState(false);
  const [bioInput, setBioInput] = useState('');

  const user = socialUsers.find((u) => u.id === viewedProfileId) || currentUser;
  const isMe = user?.id === 'u-me';
  const isFollowing = currentUser?.following.includes(user?.id || '');

  const loadPosts = async () => {
    if (!user) return;
    const res = await fetch(`/api/posts?authorId=${user.id}&currentUserId=u-me`);
    const data = await res.json();
    if (Array.isArray(data.posts)) setUserPosts(data.posts);
  };

  useEffect(() => {
    loadPosts();
    if (user) setBioInput(user.bio);
  }, [viewedProfileId, socialUsers.length]);

  if (!user) return null;

  const saveBio = async () => {
    await fetch(`/api/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bio: bioInput }),
    });
    setEditing(false);
    await refreshSocialUsers();
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="h-28 bg-gradient-to-r from-emerald-600 via-teal-600 to-sky-600" />
        <div className="px-6 pb-6">
          <div className="flex flex-wrap items-end justify-between gap-3 -mt-10 mb-4">
            <img
              src={user.avatar}
              alt={user.displayName}
              className="w-20 h-20 rounded-2xl border-4 border-white dark:border-slate-900 bg-white shadow-md"
            />
            {isMe ? (
              <button
                onClick={() => setEditing((e) => !e)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit Bio
              </button>
            ) : (
              <button
                onClick={() => toggleFollowUser(user.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                  isFollowing
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {isFollowing ? 'Following ✓' : 'Follow'}
              </button>
            )}
          </div>

          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            {user.displayName}
          </h1>
          <div className="text-xs text-slate-500 flex items-center gap-3 mt-0.5">
            <span>@{user.username}</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {user.city}
            </span>
          </div>

          {editing ? (
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                onClick={saveBio}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
            </div>
          ) : (
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-3">{user.bio}</p>
          )}

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
            <div>
              <div className="font-bold text-base">{userPosts.length}</div>
              <div className="text-slate-500">Posts</div>
            </div>
            <div>
              <div className="font-bold text-base">{user.followers.length}</div>
              <div className="text-slate-500">Followers</div>
            </div>
            <div>
              <div className="font-bold text-base">{user.following.length}</div>
              <div className="text-slate-500">Following</div>
            </div>
            <div>
              <div className="font-bold text-base text-emerald-600">{user.points}</div>
              <div className="text-slate-500">Points</div>
            </div>
          </div>

          {/* Badges */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {user.badges.map((b) => (
              <span
                key={b}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-semibold"
              >
                <Award className="w-3 h-3" /> {b}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* User's Posts */}
      <div className="space-y-4">
        <h2 className="font-display font-bold text-base flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-600" /> Posts by {user.displayName}
        </h2>
        {userPosts.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            No posts published yet.
          </div>
        ) : (
          userPosts.map((p) => <PostCard key={p.id} post={p} onUpdated={loadPosts} />)
        )}
      </div>
    </div>
  );
};
