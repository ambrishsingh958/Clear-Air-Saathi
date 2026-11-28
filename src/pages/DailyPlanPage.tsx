import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Circle,
  Edit3,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Sunrise,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RoutineItem } from '../types';

const PERIOD_ICON: Record<RoutineItem['period'], React.FC<{ className?: string }>> = {
  Morning: Sunrise,
  Afternoon: Sun,
  Evening: Sunset,
  Night: Moon,
};

export const DailyPlanPage: React.FC = () => {
  const { routine, setRoutine, toggleRoutineItem, aqiData, profile } = useApp();
  const [generating, setGenerating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAction, setEditAction] = useState('');
  const [editWhy, setEditWhy] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPeriod, setNewPeriod] = useState<RoutineItem['period']>('Morning');
  const [newTitle, setNewTitle] = useState('');
  const [newAction, setNewAction] = useState('');
  const [newWhy, setNewWhy] = useState('');

  const completedCount = routine.filter((r) => r.completed).length;
  const progressPct = routine.length > 0 ? Math.round((completedCount / routine.length) * 100) : 0;

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/routine/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aqiData, profile }),
      });
      const data = await res.json();
      if (Array.isArray(data.routine)) {
        setRoutine(data.routine);
      }
    } catch {
      // Keep existing routine on error
    } finally {
      setGenerating(false);
    }
  };

  const startEdit = (item: RoutineItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditAction(item.action);
    setEditWhy(item.why);
  };

  const saveEdit = (id: string) => {
    setRoutine((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              title: editTitle.trim() || item.title,
              action: editAction.trim() || item.action,
              why: editWhy.trim() || item.why,
            }
          : item
      )
    );
    setEditingId(null);
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAction.trim()) return;
    setRoutine((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        period: newPeriod,
        title: newTitle.trim(),
        action: newAction.trim(),
        why: newWhy.trim() || 'Supports lower pollution exposure and healthier daily habits.',
        duration: '15 mins',
        completed: false,
      },
    ]);
    setNewTitle('');
    setNewAction('');
    setNewWhy('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-emerald-600" />
            My Clean Air Daily Plan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Adapted for {profile.lifestyle}s in {profile.city} (CPCB AQI:{' '}
            {aqiData?.aqi ?? 'Unavailable'})
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowAddForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-emerald-500 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Activity
          </button>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white text-xs font-semibold shadow-sm disabled:opacity-60 transition-all"
          >
            {generating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Generate New Routine
          </button>
        </div>
      </div>

      {/* Daily Progress Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span className="text-slate-800 dark:text-slate-200">
            Daily Clean-Air Progress ({completedCount}/{routine.length} completed)
          </span>
          <span className="text-emerald-600 dark:text-emerald-400">{progressPct}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddActivity}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-500/40 p-5 space-y-3 shadow-xs"
        >
          <h3 className="font-display font-bold text-sm">Add Custom Clean-Air Activity</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={newPeriod}
              onChange={(e) => setNewPeriod(e.target.value as RoutineItem['period'])}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
              <option value="Night">Night</option>
            </select>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Activity title *"
              required
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <input
            type="text"
            value={newAction}
            onChange={(e) => setNewAction(e.target.value)}
            placeholder="What to do *"
            required
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <input
            type="text"
            value={newWhy}
            onChange={(e) => setNewWhy(e.target.value)}
            placeholder="Why this helps (optional)"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
            >
              Add to Plan
            </button>
          </div>
        </form>
      )}

      {/* Routine Timeline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {routine.map((item) => {
          const Icon = PERIOD_ICON[item.period] || Sun;
          const isEditing = editingId === item.id;

          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-5 transition-all shadow-xs ${
                item.completed
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-400/50'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {item.period} • {item.duration}
                    </span>
                    {!isEditing && (
                      <h3
                        className={`font-display font-bold text-base ${
                          item.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {item.title}
                      </h3>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {!isEditing && (
                    <button
                      onClick={() => startEdit(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Edit activity"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => toggleRoutineItem(item.id)}
                    className="p-1 rounded-lg text-emerald-600 hover:bg-emerald-500/10"
                    aria-label={item.completed ? 'Mark incomplete' : 'Mark completed'}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                    )}
                  </button>
                </div>
              </div>

              {isEditing ? (
                <div className="mt-3 space-y-2">
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold"
                  />
                  <textarea
                    value={editAction}
                    onChange={(e) => setEditAction(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <textarea
                    value={editWhy}
                    onChange={(e) => setEditWhy(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-xs px-2.5 py-1 text-slate-500"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => saveEdit(item.id)}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 space-y-2.5 text-xs">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{item.action}</p>
                  <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-900 dark:text-sky-200">
                    <span className="font-semibold">Why it is recommended: </span>
                    {item.why}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
