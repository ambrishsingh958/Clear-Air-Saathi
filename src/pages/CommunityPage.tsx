import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, Plus, Shield, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CommunityGroup {
  id: string;
  name: string;
  city: string;
  description: string;
  members: string[];
  moderators: string[];
  events: { id: string; title: string; date: string; location: string }[];
  posts: { id: string; authorId: string; title: string; content: string; isAnnouncement: boolean; createdAt: string }[];
}

export const CommunityPage: React.FC = () => {
  const { socialUsers } = useApp();
  const [communities, setCommunities] = useState<CommunityGroup[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('Delhi');
  const [newDesc, setNewDesc] = useState('');
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');

  const loadCommunities = async () => {
    const res = await fetch('/api/communities');
    const data = await res.json();
    if (Array.isArray(data.communities)) {
      setCommunities(data.communities);
      if (!selectedId && data.communities.length > 0) setSelectedId(data.communities[0].id);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, []);

  const handleJoin = async (id: string) => {
    await fetch(`/api/communities/${id}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me' }),
    });
    await loadCommunities();
  };

  const handleCreateCommunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDesc.trim()) return;
    const res = await fetch('/api/communities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, city: newCity, description: newDesc, creatorId: 'u-me' }),
    });
    if (res.ok) {
      setNewName('');
      setNewDesc('');
      setShowCreate(false);
      await loadCommunities();
    }
  };

  const handleGroupPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !postTitle.trim() || !postContent.trim()) return;
    const res = await fetch(`/api/communities/${selectedId}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorId: 'u-me', title: postTitle, content: postContent }),
    });
    if (res.ok) {
      setPostTitle('');
      setPostContent('');
      await loadCommunities();
    }
  };

  const selected = communities.find((c) => c.id === selectedId) || communities[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            Environmental Communities
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Join local clean-air groups, participate in discussions, or start your own community.
          </p>
        </div>
        <button
          onClick={() => setShowCreate((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          Create Community
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreateCommunity}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 p-5 space-y-3 shadow-xs"
        >
          <h3 className="font-display font-bold text-sm">Create a New Clean-Air Community</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Community Name *"
              required
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="text"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              placeholder="City or Region"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Describe your community's mission *"
            required
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="text-xs text-slate-500 px-3">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
              Create Group
            </button>
          </div>
        </form>
      )}

      {/* Community Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {communities.map((c) => {
          const isMember = c.members.includes('u-me');
          const isSelected = selected?.id === c.id;
          return (
            <div
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`cursor-pointer rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-500/5 ring-1 ring-emerald-500/30'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-sky-400'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">{c.city}</span>
                  <span className="text-slate-500">{c.members.length} members</span>
                </div>
                <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1">
                  {c.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                  {c.description}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleJoin(c.id);
                }}
                className={`w-full py-1.5 rounded-xl text-xs font-semibold ${
                  isMember
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                {isMember ? 'Joined ✓ (Leave)' : 'Join Community'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Selected Community Discussions & Events */}
      {selected && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                {selected.name}
              </h2>
              <p className="text-xs text-slate-500">{selected.description}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600">
              <Shield className="w-3.5 h-3.5" /> Moderated Community
            </span>
          </div>

          {selected.events.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Upcoming Group Events
              </h4>
              {selected.events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-emerald-500/10 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="font-bold text-slate-900 dark:text-white">{ev.title}</span>
                  <div className="flex gap-3 text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {ev.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {ev.location}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleGroupPost} className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Start a Group Discussion
            </h4>
            <input
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="Discussion title..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder="Share updates, ideas, or questions with this community..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                Post
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {selected.posts.length === 0 ? (
              <p className="text-xs text-slate-500">No discussions yet. Start the conversation above!</p>
            ) : (
              selected.posts.map((p) => {
                const author = socialUsers.find((u) => u.id === p.authorId);
                return (
                  <div key={p.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">{p.title}</span>
                      {p.isAnnouncement && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                          Announcement
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300">{p.content}</p>
                    <div className="text-[10px] text-slate-400">
                      Posted by {author?.displayName || 'Member'} •{' '}
                      {new Date(p.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
