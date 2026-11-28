import React, { useEffect, useState } from 'react';
import { AlertOctagon, ArrowBigUp, Info, MapPin, ShieldCheck, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { readImageFileAsDataUrl } from '../utils/file';

interface PollutionReport {
  id: string;
  reporterAlias: string;
  category: string;
  description: string;
  imageUrl: string;
  generalLocation: string;
  city: string;
  status: 'Submitted' | 'Under Review' | 'Resolved';
  upvotes: string[];
  createdAt: string;
}

const CATEGORIES = [
  'Visible Smoke',
  'Garbage Burning',
  'Construction Dust',
  'Traffic Pollution',
  'Industrial Emissions',
  'Other',
];

export const ReportsPage: React.FC = () => {
  const { profile } = useApp();
  const [reports, setReports] = useState<PollutionReport[]>([]);
  const [category, setCategory] = useState('Visible Smoke');
  const [description, setDescription] = useState('');
  const [generalLocation, setGeneralLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReports = async () => {
    const res = await fetch('/api/reports');
    const data = await res.json();
    if (Array.isArray(data.reports)) setReports(data.reports);
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImageUrl(await readImageFileAsDataUrl(file));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to attach photo.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !generalLocation.trim()) {
      setError('Please provide a description and general area.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          description,
          generalLocation,
          city: profile.city,
          imageUrl,
        }),
      });
      if (res.ok) {
        setDescription('');
        setGeneralLocation('');
        setImageUrl('');
        await loadReports();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (id: string) => {
    await fetch(`/api/reports/${id}/upvote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me' }),
    });
    await loadReports();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <AlertOctagon className="w-6 h-6 text-amber-600" />
          Report Local Pollution
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Voluntarily log visible local smoke, dust, or open burning to alert community moderators.
        </p>
      </div>

      {/* Transparency & Privacy Callout */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-slate-900 dark:text-white">
            Unverified Community Observations • Identity &amp; Exact Location Protected
          </div>
          <p className="text-slate-700 dark:text-slate-300">
            Community reports are unverified citizen observations until reviewed—they are{' '}
            <strong>never</strong> presented as official CPCB pollution measurements. Reporter names
            and exact GPS coordinates are hidden.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4"
      >
        <h2 className="font-display font-bold text-base">Submit a Voluntary Observation</h2>
        {error && <div className="text-xs text-rose-600 font-medium">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Report Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              General Area / Locality (No exact address) *
            </label>
            <input
              type="text"
              value={generalLocation}
              onChange={(e) => setGeneralLocation(e.target.value)}
              placeholder={`e.g., East Zone, ${profile.city}`}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what you observed (e.g., dry leaf burning near service lane)..."
          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer">
            <Upload className="w-4 h-4 text-emerald-600" />
            Attach Photo Evidence
            <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
          </label>
          {imageUrl && <span className="text-xs text-emerald-600 font-semibold">Photo attached ✓</span>}
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </div>
      </form>

      {/* Community Reports Feed */}
      <div className="space-y-3">
        {reports.map((rep) => {
          const upvoted = rep.upvotes.includes('u-me');
          const statusCls =
            rep.status === 'Resolved'
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : rep.status === 'Under Review'
                ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300';

          return (
            <div
              key={rep.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                    {rep.category}
                  </span>
                  <span className={`font-bold px-2.5 py-0.5 rounded-full ${statusCls}`}>
                    {rep.status}
                  </span>
                  <span className="text-slate-400">Unverified Observation</span>
                </div>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  {rep.reporterAlias}
                </span>
              </div>

              <p className="text-sm text-slate-800 dark:text-slate-200">{rep.description}</p>
              {rep.imageUrl && (
                <img src={rep.imageUrl} alt="Report evidence" className="max-h-64 rounded-xl object-cover" />
              )}

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  {rep.generalLocation}, {rep.city} • {new Date(rep.createdAt).toLocaleDateString()}
                </span>
                <button
                  onClick={() => handleUpvote(rep.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-semibold ${
                    upvoted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <ArrowBigUp className="w-4 h-4" />
                  Upvote ({rep.upvotes.length})
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
