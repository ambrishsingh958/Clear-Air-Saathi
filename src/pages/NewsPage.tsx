import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  Info,
  MapPin,
  Newspaper,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NewsArticle } from '../types';

const NEWS_FILTERS = [
  'All News',
  'Air Pollution',
  'Winter Smog',
  'Climate Change',
  'Government Policies',
  'Sustainable Living',
  'Science and Technology',
  'Local City News',
];

export const NewsPage: React.FC = () => {
  const { profile } = useApp();
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [isSample, setIsSample] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [category, setCategory] = useState('All News');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Gemini AI News Explainer state
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [explainMode, setExplainMode] = useState<'simple' | 'detailed' | 'action'>('simple');
  const [aiExplanation, setAiExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const loadNews = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        category,
        q: query,
        city: profile.city,
      });
      const res = await fetch(`/api/news?${params.toString()}`);
      const data = await res.json();
      setArticles(data.articles || []);
      setIsSample(Boolean(data.isSample));
      setNotice(data.notice || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, [category]);

  useEffect(() => {
    if (!selectedArticle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedArticle(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedArticle]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadNews();
  };

  const openExplainer = async (
    article: NewsArticle,
    mode: 'simple' | 'detailed' | 'action' = 'simple'
  ) => {
    setSelectedArticle(article);
    setExplainMode(mode);
    setAiLoading(true);
    setAiExplanation('');
    try {
      const res = await fetch('/api/news/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ article, mode, userCity: profile.city }),
      });
      const data = await res.json();
      setAiExplanation(data.explanation || 'Unable to generate explanation.');
    } catch {
      setAiExplanation('Error connecting to AI News Explainer.');
    } finally {
      setAiLoading(false);
    }
  };

  const featured = articles[0];
  const rest = articles.slice(1);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          Verified Environmental Journalism &amp; AI Clarity
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
          <Newspaper className="w-7 h-7 text-emerald-600" />
          THE LATEST – Clean Air News
        </h1>
      </div>

      {isSample && notice && (
        <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-start gap-3 text-xs">
          <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-900 dark:text-white">Sample News Mode: </span>
            <span className="text-slate-700 dark:text-slate-300">{notice}</span>
          </div>
        </div>
      )}

      {/* Search & Category Filters */}
      <div className="space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search news by keyword, city, policy, or topic..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {NEWS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setCategory(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                category === f
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading environmental news...</div>
      ) : articles.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          No news articles matched your search.
        </div>
      ) : (
        <>
          {/* Featured Breaking News */}
          {featured && (
            <article className="rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 h-56 lg:h-auto">
                <img
                  src={featured.imageUrl}
                  alt={featured.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300">
                      Featured • {featured.section}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      {featured.category}
                    </span>
                    {featured.isSample && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                        Sample
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-display font-extrabold text-slate-900 dark:text-white leading-snug">
                    {featured.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {featured.summary}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      <strong>{featured.source}</strong> •{' '}
                      {new Date(featured.publishedAt).toLocaleString([], {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {featured.location}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openExplainer(featured, 'simple')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 text-white text-xs font-semibold shadow-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Understand This News with AI
                    </button>
                    <a
                      href={featured.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold"
                    >
                      Read Full Article <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* News Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rest.map((art) => (
              <article
                key={art.id}
                className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {art.category} • {art.section}
                      </span>
                      <span className="text-slate-400">
                        {new Date(art.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-900 dark:text-white leading-snug">
                      {art.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {art.summary}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="truncate font-medium">{art.source}</span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <MapPin className="w-3 h-3" /> {art.location}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openExplainer(art, 'simple')}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Understand with AI
                    </button>
                    <a
                      href={art.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                    >
                      Source <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Gemini AI News Explainer Modal */}
      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-explainer-title"
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  Understand This News with AI
                </div>
                <h3
                  id="news-explainer-title"
                  className="font-display font-bold text-base text-slate-900 dark:text-white mt-1"
                >
                  {selectedArticle.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedArticle(null)}
                aria-label="Close AI news explainer"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 pt-3 flex flex-wrap gap-2">
              {[
                { id: 'simple' as const, label: '1. Simple Explanation' },
                { id: 'detailed' as const, label: '2. Detailed Analysis' },
                { id: 'action' as const, label: '3. What Can I Do About It?' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => openExplainer(selectedArticle, m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                    explainMode === m.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto flex-1 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
              {aiLoading ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Analyzing article facts &amp; relevance to {profile.city}...
                </div>
              ) : (
                aiExplanation
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
