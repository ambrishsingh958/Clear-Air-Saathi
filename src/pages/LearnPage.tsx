import React, { useState } from 'react';
import { BookOpen, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { CPCB_SCALE } from '../utils/cpcb';

const TOPICS = [
  {
    title: 'What is AQI (Indian CPCB Standard)?',
    summary:
      'The National Air Quality Index (NAQI) translates complex pollutant measurements into a single 0–500 scale across six categories: Good, Satisfactory, Moderate, Poor, Very Poor, and Severe.',
  },
  {
    title: 'PM2.5 vs PM10',
    summary:
      'PM10 are coarse particles (≤10 µm) like road dust. PM2.5 are fine particles (≤2.5 µm)—about 30× thinner than a human hair—that penetrate deep into the lungs.',
  },
  {
    title: 'Why Winter Smog Gets Worse',
    summary:
      'In winter, cold ground air gets trapped beneath a warmer air layer (temperature inversion). Calm winds prevent pollutants from dispersing, concentrating smog near breathing height.',
  },
  {
    title: 'Major Causes of Urban Pollution',
    summary:
      'Tailpipe exhaust, construction & road dust, industrial emissions, regional crop-residue burning, and open waste burning combine to drive winter pollution spikes.',
  },
  {
    title: 'Health Impacts (Evidence-Based)',
    summary:
      'Short-term spikes trigger eye/throat irritation and asthma flare-ups; long-term exposure strains cardiovascular and respiratory health, especially in children and older adults.',
  },
  {
    title: 'Indoor Air Pollution Sources',
    summary:
      'Cooking fumes without exhaust, indoor smoking, incense/candles, and outdoor smog seeping through unsealed windows can make indoor air just as polluted as outdoor air.',
  },
  {
    title: 'Sustainable Cities',
    summary:
      'Paved dust-free roads, urban tree buffers, clean construction rules, waste-to-compost systems, and decentralized solar power build cleaner, cooler cities.',
  },
  {
    title: 'Green Transportation',
    summary:
      'Expanding electric buses, Metro rail, safe sidewalks, and shaded cycling lanes cuts both local tailpipe particulate matter and long-term carbon emissions.',
  },
];

const QUIZ = [
  {
    q: 'Under the Indian CPCB AQI scale, which range is classified as "Very Poor"?',
    options: ['101–200', '201–300', '301–400', '401–500'],
    answer: 2,
    explain: 'CPCB defines 301–400 as Very Poor and 401–500 as Severe.',
  },
  {
    q: 'Why does winter smog often peak in the early morning and late evening?',
    options: [
      'Temperature inversion traps cool air and pollutants near the ground',
      'Trees release PM2.5 at night',
      'Sunlight creates PM10 dust',
      'Ocean tides push smog inland',
    ],
    answer: 0,
    explain: 'A winter temperature inversion acts like a lid, trapping emissions close to ground level.',
  },
  {
    q: 'Which indoor air purification method should you AVOID for home safety?',
    options: [
      'True HEPA H13 filter',
      'Kitchen exhaust fan',
      'Ozone-generating air purifier',
      'Damp microfiber mopping',
    ],
    answer: 2,
    explain: 'Ozone generators emit lung-irritating ozone gas and should never be used indoors.',
  },
];

export const LearnPage: React.FC = () => {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const score = QUIZ.reduce((acc, item, idx) => (answers[idx] === item.answer ? acc + 1 : acc), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-emerald-600" />
          Learn &amp; Explore — Clean Air Education Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Understand air quality science, winter smog, and how everyday choices protect your family.
        </p>
      </div>

      {/* Infographic: Particle Size & CPCB Scale */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-3">
          <h2 className="font-display font-bold text-base">
            Infographic: How Small is PM2.5?
          </h2>
          <svg viewBox="0 0 380 130" className="w-full" aria-label="PM2.5 particle size comparison">
            <rect width="380" height="130" rx="16" fill="#0f172a" />
            <circle cx="70" cy="65" r="42" fill="#38bdf8" fillOpacity="0.3" stroke="#38bdf8" strokeWidth="2" />
            <text x="70" y="69" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
              Human Hair (~70 µm)
            </text>
            <circle cx="205" cy="65" r="14" fill="#f59e0b" />
            <text x="205" y="102" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="600">
              PM10 (≤10 µm)
            </text>
            <circle cx="305" cy="65" r="5" fill="#ef4444" />
            <text x="305" y="102" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="600">
              PM2.5 (≤2.5 µm)
            </text>
          </svg>
          <p className="text-xs text-slate-500">
            PM2.5 particles are ~28–30× smaller than the width of a human hair, making N95/KN95
            masks and True HEPA filters essential during severe smog.
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-3">
          <h2 className="font-display font-bold text-base">Indian CPCB AQI Categories</h2>
          <div className="space-y-2">
            {CPCB_SCALE.map((c) => (
              <div key={c.label} className="flex items-center gap-3 text-xs">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: c.color }}
                />
                <span className="font-bold w-24 text-slate-900 dark:text-white">{c.label}</span>
                <span className="font-mono text-slate-500 w-16">{c.range}</span>
                <span className="text-slate-600 dark:text-slate-400 truncate">{c.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 8 Topic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TOPICS.map((t) => (
          <div
            key={t.title}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-2"
          >
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              {t.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{t.summary}</p>
          </div>
        ))}
      </div>

      {/* Interactive Quiz */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-sky-600" />
            Interactive Clean-Air Quiz
          </h2>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            Score: {score}/{QUIZ.length}
          </span>
        </div>

        <div className="space-y-5">
          {QUIZ.map((item, qIdx) => {
            const chosen = answers[qIdx];
            return (
              <div key={qIdx} className="space-y-2.5">
                <div className="font-semibold text-sm text-slate-900 dark:text-white">
                  {qIdx + 1}. {item.q}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.options.map((opt, oIdx) => {
                    const isSelected = chosen === oIdx;
                    const isCorrect = oIdx === item.answer;
                    let cls =
                      'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60';
                    if (chosen !== undefined) {
                      if (isCorrect)
                        cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
                      else if (isSelected)
                        cls = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                    }
                    return (
                      <button
                        key={opt}
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className={`text-left p-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-all ${cls}`}
                      >
                        <span>{opt}</span>
                        {chosen !== undefined && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {chosen !== undefined && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {chosen !== undefined && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 italic">{item.explain}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
