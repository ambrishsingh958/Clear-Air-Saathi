import React, { useState } from 'react';
import { Image as ImageIcon, MapPin, Sparkles, Activity, X, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { readImageFileAsDataUrl } from '../utils/file';

const POST_CATEGORIES = [
  'Environmental Awareness',
  'Local AQI Update',
  'Lifestyle Achievement',
  'Community Event',
  'Pollution Complaint',
  'Text',
  'Image',
];

export const PostComposer: React.FC<{ onCreated: () => void }> = ({ onCreated }) => {
  const { profile, aqiData, currentUser, refreshSocialUsers } = useApp();
  const [category, setCategory] = useState('Environmental Awareness');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [shareLocation, setShareLocation] = useState(true);
  const [attachAqi, setAttachAqi] = useState(false);
  const [showAiAssist, setShowAiAssist] = useState(false);
  const [aiTask, setAiTask] = useState('awareness_post');
  const [aiTopic, setAiTopic] = useState('');
  const [aiDraft, setAiDraft] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setImageUrl(dataUrl);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to attach image.');
    }
  };

  const handleGenerateDraft = async () => {
    setAiLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/content-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          task: aiTask,
          topic: aiTopic,
          city: profile.city,
          aqiData,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI assistant failed');
      setAiDraft(data.draft || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate draft.');
    } finally {
      setAiLoading(false);
    }
  };

  const approveAiDraft = () => {
    setContent((prev) => (prev ? `${prev}\n\n${aiDraft}` : aiDraft));
    setAiDraft('');
    setShowAiAssist(false);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (content.trim().length < 3) {
      setError('Please write at least 3 characters before posting.');
      return;
    }
    setPosting(true);
    setError(null);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: 'u-me',
          category,
          content,
          imageUrl,
          city: profile.city,
          locality: profile.area,
          shareLocation,
          attachedAqi:
            attachAqi && aqiData
              ? { aqi: aqiData.aqi, category: aqiData.category, isDemo: aqiData.isDemo }
              : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to publish post');
      setContent('');
      setImageUrl('');
      setAttachAqi(false);
      await refreshSocialUsers();
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish post.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <form
      onSubmit={handlePublish}
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <img
            src={currentUser?.avatar || 'https://api.dicebear.com/9.x/avataaars/svg?seed=Aarav'}
            alt="Your avatar"
            className="w-9 h-9 rounded-full bg-slate-100"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          >
            {POST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowAiAssist((s) => !s)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI Writing Assistant
        </button>
      </div>

      {error && (
        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs">
          {error}
        </div>
      )}

      {/* Optional Gemini AI Content Assistant Panel */}
      {showAiAssist && (
        <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-500/10 to-sky-500/10 border border-emerald-500/30 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 dark:text-white">
              Gemini AI Content Assistant (Review &amp; Approve Before Publishing)
            </span>
            <button type="button" onClick={() => setShowAiAssist(false)}>
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={aiTask}
              onChange={(e) => setAiTask(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="awareness_post">Write Environmental Awareness Post</option>
              <option value="caption">Generate Pollution Awareness Caption</option>
              <option value="hashtags">Create Clean-Air Hashtags</option>
              <option value="aqi_explainer">Explain Current AQI Report</option>
              <option value="news_summary">Summarize Environmental Topic</option>
              <option value="campaign_idea">Suggest Community Campaign Idea</option>
              <option value="challenge_desc">Create Challenge Description</option>
            </select>
            <input
              type="text"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="Optional topic or notes..."
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <button
            type="button"
            onClick={handleGenerateDraft}
            disabled={aiLoading}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
          >
            {aiLoading ? 'Generating...' : 'Generate Draft'}
          </button>

          {aiDraft && (
            <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
              <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{aiDraft}</p>
              <button
                type="button"
                onClick={approveAiDraft}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-sky-600 text-white font-semibold"
              >
                <Check className="w-3.5 h-3.5" /> Approve &amp; Insert into Post
              </button>
            </div>
          )}
        </div>
      )}

      <textarea
        rows={3}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share a clean-air tip, green commute milestone, or local update..."
        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />

      {imageUrl && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
          <img src={imageUrl} alt="Upload preview" className="max-h-64 w-full object-cover" />
          <button
            type="button"
            onClick={() => setImageUrl('')}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-slate-900/75 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium cursor-pointer">
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            Photo
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>

          <button
            type="button"
            onClick={() => setShareLocation((s) => !s)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium border ${
              shareLocation
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-500'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            {shareLocation ? profile.city : 'Location Off'}
          </button>

          <button
            type="button"
            onClick={() => setAttachAqi((a) => !a)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium border ${
              attachAqi
                ? 'bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-300'
                : 'bg-slate-100 dark:bg-slate-800 border-transparent text-slate-500'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            {attachAqi ? `AQI ${aqiData?.aqi ?? 'N/A'} Attached` : 'Attach City AQI'}
          </button>
        </div>

        <button
          type="submit"
          disabled={posting}
          className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white text-xs font-bold shadow-sm disabled:opacity-60"
        >
          {posting ? 'Publishing...' : 'Publish Post'}
        </button>
      </div>
    </form>
  );
};
