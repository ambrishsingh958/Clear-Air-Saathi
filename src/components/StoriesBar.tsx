import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Plus, Send, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StoryItem } from '../types';
import { readImageFileAsDataUrl } from '../utils/file';

export const StoriesBar: React.FC<{ autoOpenCreate?: boolean }> = ({ autoOpenCreate = false }) => {
  const { profile, currentUser } = useApp();
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(autoOpenCreate);
  const [storyType, setStoryType] = useState<StoryItem['type']>('green-activity');
  const [storyText, setStoryText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'followers'>('public');
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadStories = async () => {
    try {
      const res = await fetch('/api/stories');
      const data = await res.json();
      if (Array.isArray(data.stories)) setStories(data.stories);
    } catch {}
  };

  useEffect(() => {
    loadStories();
  }, []);

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setMediaUrl(await readImageFileAsDataUrl(file));
    } catch {
      // Ignore oversized file
    }
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyText.trim() && !mediaUrl.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: 'u-me',
          type: storyType,
          text: storyText,
          mediaUrl,
          city: profile.city,
          visibility,
          bgGradient:
            storyType === 'alert'
              ? 'from-rose-600 to-amber-600'
              : 'from-emerald-600 to-sky-600',
        }),
      });
      if (res.ok) {
        setStoryText('');
        setMediaUrl('');
        setShowCreate(false);
        await loadStories();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const activeStory = activeIndex !== null ? stories[activeIndex] : null;

  const handleReact = async (emoji: string) => {
    if (!activeStory) return;
    await fetch(`/api/stories/${activeStory.id}/react`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me', emoji }),
    });
    await loadStories();
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStory || !replyText.trim()) return;
    await fetch(`/api/stories/${activeStory.id}/reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me', text: replyText.trim() }),
    });
    setReplyText('');
    await loadStories();
  };

  return (
    <>
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs">
        <div className="flex items-center gap-4 overflow-x-auto pb-1">
          {/* Add Story Circle */}
          <button
            onClick={() => setShowCreate(true)}
            className="flex flex-col items-center gap-1.5 shrink-0 group"
          >
            <div className="relative w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-emerald-500 to-sky-500">
              <img
                src={currentUser?.avatar || 'https://api.dicebear.com/9.x/avataaars/svg?seed=Aarav'}
                alt="Your story"
                className="w-full h-full rounded-full object-cover bg-white dark:bg-slate-900 p-0.5"
              />
              <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center border-2 border-white dark:border-slate-900">
                <Plus className="w-3 h-3" />
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
              Add Story
            </span>
          </button>

          {/* Active Stories */}
          {stories.map((st, idx) => (
            <button
              key={st.id}
              onClick={() => setActiveIndex(idx)}
              className="flex flex-col items-center gap-1.5 shrink-0"
            >
              <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-emerald-500 via-teal-400 to-sky-500">
                <img
                  src={st.authorAvatar}
                  alt={st.authorName}
                  className="w-full h-full rounded-full object-cover bg-white dark:bg-slate-900 p-0.5"
                />
              </div>
              <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 max-w-[68px] truncate">
                {st.authorName.split(' ')[0]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Story Viewer Modal */}
      {activeStory && activeIndex !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-md rounded-3xl overflow-hidden bg-slate-900 text-white shadow-2xl border border-white/10">
            <div className="p-4 flex items-center justify-between bg-black/30">
              <div className="flex items-center gap-2.5">
                <img
                  src={activeStory.authorAvatar}
                  alt={activeStory.authorName}
                  className="w-9 h-9 rounded-full bg-white/10"
                />
                <div>
                  <div className="text-xs font-bold">{activeStory.authorName}</div>
                  <div className="text-[10px] text-slate-300 flex items-center gap-1.5">
                    <span>{activeStory.city} • 24h Story</span>
                    {activeStory.visibility === 'followers' && (
                      <span className="inline-flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" /> Followers
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setActiveIndex(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`min-h-[320px] flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br ${activeStory.bgGradient} relative`}
            >
              {activeStory.mediaUrl && (
                <img
                  src={activeStory.mediaUrl}
                  alt="Story media"
                  className="max-h-64 rounded-2xl object-cover mb-4 shadow-lg"
                />
              )}
              <p className="text-base font-medium leading-relaxed">{activeStory.text}</p>

              {activeIndex > 0 && (
                <button
                  onClick={() => setActiveIndex(activeIndex - 1)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 hover:bg-black/60"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {activeIndex < stories.length - 1 && (
                <button
                  onClick={() => setActiveIndex(activeIndex + 1)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 hover:bg-black/60"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Reactions & Reply */}
            <div className="p-4 bg-slate-950 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {['🌿', '👏', '🙏', '💚'].map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleReact(emoji)}
                      className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-sm"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-slate-400">
                  {activeStory.reactions.length} reactions • {activeStory.replies.length} replies
                </span>
              </div>

              <form onSubmit={handleReply} className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Reply to story..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white/10 text-xs text-white placeholder-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Create Story Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateStory}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Share a 24-Hour Clean Air Story</h3>
              <button type="button" onClick={() => setShowCreate(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Story Type</label>
                <select
                  value={storyType}
                  onChange={(e) => setStoryType(e.target.value as StoryItem['type'])}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="green-activity">Green Activity</option>
                  <option value="photo">Photo</option>
                  <option value="video">Short Video</option>
                  <option value="text">Text Story</option>
                  <option value="alert">Pollution Alert</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Privacy</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as 'public' | 'followers')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="public">Public Community</option>
                  <option value="followers">Followers Only</option>
                </select>
              </div>
            </div>

            <textarea
              rows={3}
              value={storyText}
              onChange={(e) => setStoryText(e.target.value)}
              placeholder="Share a quick clean-air update, commute win, or smog tip..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload Photo
                <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
              </label>
              {mediaUrl && <span className="text-[11px] text-emerald-600 font-semibold">Image attached ✓</span>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 text-white text-sm font-semibold"
            >
              {submitting ? 'Publishing...' : 'Publish 24h Story'}
            </button>
          </form>
        </div>
      )}
    </>
  );
};
