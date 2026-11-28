import React, { useEffect, useState } from 'react';
import { ArrowRight, Compass, Flame, Newspaper, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SocialPost } from '../types';
import { StoriesBar } from '../components/StoriesBar';
import { PostComposer } from '../components/PostComposer';
import { PostCard } from '../components/PostCard';

interface FeedPageProps {
  mode: 'feed' | 'my-feed' | 'stories' | 'explore';
}

const EXPLORE_CATEGORIES = [
  'All',
  'Environmental Awareness',
  'Local AQI Update',
  'Lifestyle Achievement',
  'Community Event',
  'Pollution Complaint',
];

export const FeedPage: React.FC<FeedPageProps> = ({ mode }) => {
  const { setActivePage, newsHeadlines, exploreQuery, setExploreQuery, socialUsers, currentUser, toggleFollowUser, openUserProfile } =
    useApp();

  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [myFilter, setMyFilter] = useState<'following' | 'saved'>('following');

  const fetchPosts = async (pageNum = 1, append = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        currentUserId: 'u-me',
        page: String(pageNum),
        limit: '5',
      });
      if (mode === 'my-feed') params.set('filter', myFilter);
      if (mode === 'explore') {
        params.set('filter', 'trending');
        if (category !== 'All') params.set('category', category);
        if (exploreQuery.trim()) params.set('q', exploreQuery.trim());
      }
      const res = await fetch(`/api/posts?${params.toString()}`);
      const data = await res.json();
      if (Array.isArray(data.posts)) {
        setPosts((prev) => (append ? [...prev, ...data.posts] : data.posts));
        setPage(data.page || 1);
        setTotalPages(data.totalPages || 1);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPosts(1, false);
    }, mode === 'explore' && exploreQuery ? 280 : 0);
    return () => clearTimeout(timer);
  }, [mode, category, myFilter, exploreQuery]);

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {/* Brand Message Banner on Home Feed */}
      {mode === 'feed' && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-700 via-teal-700 to-sky-700 text-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
              ClearAir Saathi Social Community
            </div>
            <p className="text-sm font-display font-bold leading-snug">
              Every voice matters, every action counts, and every community works together for
              cleaner air.
            </p>
          </div>
          <button
            onClick={() => setActivePage('dashboard')}
            className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold shrink-0 inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Live AQI Dashboard
          </button>
        </div>
      )}

      {/* Explore Header & Search */}
      {mode === 'explore' && (
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-6 h-6 text-emerald-600" />
              Explore &amp; Trending
            </h1>
            <p className="text-xs text-slate-500">
              Discover trending clean-air posts, popular creators, and viral sustainability
              campaigns.
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={exploreQuery}
              onChange={(e) => setExploreQuery(e.target.value)}
              placeholder="Search hashtags (#BeatWinterSmog), cities, or topics..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {EXPLORE_CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                  category === c
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Popular Creators Strip */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-500" /> Popular Clean-Air Creators
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {socialUsers
                .filter((u) => u.id !== 'u-me')
                .map((u) => {
                  const following = currentUser?.following.includes(u.id);
                  return (
                    <div
                      key={u.id}
                      className="min-w-[155px] p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex flex-col items-center text-center gap-2 shrink-0"
                    >
                      <button onClick={() => openUserProfile(u.id)}>
                        <img
                          src={u.avatar}
                          alt={u.displayName}
                          className="w-11 h-11 rounded-full mx-auto"
                        />
                        <div className="text-xs font-bold mt-1.5">{u.displayName}</div>
                        <div className="text-[10px] text-slate-500">{u.city}</div>
                      </button>
                      <button
                        onClick={() => toggleFollowUser(u.id)}
                        className={`w-full py-1 rounded-lg text-[11px] font-semibold ${
                          following
                            ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {following ? 'Following' : 'Follow'}
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* My Feed Tabs */}
      {mode === 'my-feed' && (
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-display font-bold">My Personal Feed</h1>
          <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 text-xs font-semibold">
            <button
              onClick={() => setMyFilter('following')}
              className={`px-3 py-1.5 rounded-lg ${
                myFilter === 'following' ? 'bg-emerald-600 text-white' : 'text-slate-500'
              }`}
            >
              Following
            </button>
            <button
              onClick={() => setMyFilter('saved')}
              className={`px-3 py-1.5 rounded-lg ${
                myFilter === 'saved' ? 'bg-emerald-600 text-white' : 'text-slate-500'
              }`}
            >
              Saved Posts
            </button>
          </div>
        </div>
      )}

      {/* Stories Carousel */}
      {(mode === 'feed' || mode === 'stories') && (
        <StoriesBar autoOpenCreate={mode === 'stories'} />
      )}

      {/* Create Post Composer */}
      {(mode === 'feed' || mode === 'my-feed') && (
        <PostComposer onCreated={() => fetchPosts(1, false)} />
      )}

      {/* Environmental News Highlight Strip on Home Feed */}
      {mode === 'feed' && newsHeadlines.length > 0 && (
        <div className="rounded-2xl bg-sky-500/10 border border-sky-500/25 p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1">
              <Newspaper className="w-3.5 h-3.5" /> THE LATEST – Clean Air News
            </div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white truncate mt-0.5">
              {newsHeadlines[0].title}
            </div>
          </div>
          <button
            onClick={() => setActivePage('news')}
            className="px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-semibold shrink-0 inline-flex items-center gap-1"
          >
            Read <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Posts Feed */}
      <div className="space-y-4">
        {loading && posts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading community posts...</div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-500">
            No posts match your current filter.
          </div>
        ) : (
          posts.map((post) => (
            <PostCard key={post.id} post={post} onUpdated={() => fetchPosts(1, false)} />
          ))
        )}
      </div>

      {/* Pagination Load More */}
      {page < totalPages && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => fetchPosts(page + 1, true)}
            disabled={loading}
            className="px-5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-emerald-500"
          >
            {loading ? 'Loading...' : 'Load More Posts'}
          </button>
        </div>
      )}
    </div>
  );
};
