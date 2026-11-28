import React, { useEffect, useState } from 'react';
import { Flag, ShieldCheck, Trash2 } from 'lucide-react';

interface FlaggedPost {
  id: string;
  content: string;
  category: string;
  reportedBy: { userId: string; reason: string; createdAt: string }[];
}

interface ReportItem {
  id: string;
  category: string;
  description: string;
  generalLocation: string;
  city: string;
  status: 'Submitted' | 'Under Review' | 'Resolved';
}

export const ModerationPage: React.FC = () => {
  const [flaggedPosts, setFlaggedPosts] = useState<FlaggedPost[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);

  const loadMod = async () => {
    const res = await fetch('/api/moderation');
    const data = await res.json();
    setFlaggedPosts(data.flaggedPosts || []);
    setReports(data.reports || []);
  };

  useEffect(() => {
    loadMod();
  }, []);

  const removePost = async (id: string) => {
    await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    await loadMod();
  };

  const updateReportStatus = async (id: string, status: ReportItem['status']) => {
    await fetch(`/api/reports/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await loadMod();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-emerald-600" />
          Safety &amp; Moderation Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Community guidelines enforcement, flagged content review, and pollution report triage.
        </p>
      </div>

      {/* Community Guidelines */}
      <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-5 text-xs space-y-1.5">
        <div className="font-bold text-sm text-slate-900 dark:text-white">
          ClearAir Saathi Community Guidelines
        </div>
        <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
          <li>Never post fabricated AQI numbers, fake emergency alerts, or unverified medical cures.</li>
          <li>Protect privacy: do not share precise home addresses or personal identities in pollution reports.</li>
          <li>Keep discussions respectful, constructive, and grounded in environmental evidence.</li>
        </ul>
      </div>

      {/* Flagged Posts */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
        <h2 className="font-display font-bold text-base flex items-center gap-2">
          <Flag className="w-4 h-4 text-rose-500" />
          Flagged Posts ({flaggedPosts.length})
        </h2>
        {flaggedPosts.length === 0 ? (
          <p className="text-xs text-slate-500">No flagged posts awaiting review.</p>
        ) : (
          flaggedPosts.map((fp) => (
            <div
              key={fp.id}
              className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/20 flex items-start justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-bold text-rose-700 dark:text-rose-300">
                  {fp.reportedBy.length} report(s) • {fp.category}
                </div>
                <p className="text-slate-700 dark:text-slate-300 mt-1">{fp.content}</p>
              </div>
              <button
                onClick={() => removePost(fp.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          ))
        )}
      </div>

      {/* Pollution Report Triage */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
        <h2 className="font-display font-bold text-base">
          Citizen Pollution Reports Triage ({reports.length})
        </h2>
        <div className="space-y-2.5">
          {reports.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {r.category} — {r.generalLocation}, {r.city}
                </div>
                <div className="text-slate-600 dark:text-slate-400 mt-0.5">{r.description}</div>
              </div>
              <select
                value={r.status}
                onChange={(e) => updateReportStatus(r.id, e.target.value as ReportItem['status'])}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
              >
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
