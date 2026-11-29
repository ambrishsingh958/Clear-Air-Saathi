import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, Trash2, User, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

const QUICK_QUESTIONS = [
  'Is it safe to go outside today?',
  'Can children play outdoors?',
  'What precautions should my family take?',
  'How can I improve indoor air quality?',
  'What time is better for outdoor exercise?',
  'How can I reduce my pollution exposure?',
  'What is the best sustainable transport option?',
  'Create a daily clean-air routine for me.',
];

export const AssistantPage: React.FC = () => {
  const {
    aqiData,
    profile,
    chatMessages,
    addChatMessage,
    clearChat,
    integrations,
    queuedAiQuestion,
    clearQueuedAiQuestion,
  } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user' as const,
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: chatMessages.slice(-6),
          aqiData,
          profile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get AI response');

      addChatMessage({
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
        isDemo: data.isDemo,
      });
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to ClearAir Saathi AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  useEffect(() => {
    if (queuedAiQuestion) {
      const q = queuedAiQuestion;
      clearQueuedAiQuestion();
      sendQuestion(q);
    }
  }, [queuedAiQuestion]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-emerald-600" />
            AI Air Assistant (ClearAir Saathi)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Powered by Gemini AI • Grounded in your location, household profile, and current CPCB
            readings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
              integrations.geminiConfigured
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
            }`}
          >
            {integrations.geminiConfigured ? 'Gemini API Connected' : 'Demo Advisor Mode'}
          </span>
          {chatMessages.length > 0 && (
            <button
              onClick={clearChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-rose-500/10 hover:text-rose-600 text-xs font-medium transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          )}
        </div>
      </div>

      {/* Grounded Context Strip */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-3 text-xs">
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium">
          Location: {profile.city} ({profile.area || 'General'})
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium">
          CPCB AQI: {aqiData?.aqi ?? 'Unavailable'} ({aqiData?.category || 'Unknown'})
          {aqiData?.isDemo ? ' [Demo]' : ''}
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium">
          PM2.5: {aqiData?.pollutants.pm25 ?? 'N/A'} µg/m³
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-medium">
          Profile: {profile.lifestyle} • Family of {profile.familySize}
          {profile.hasVulnerableMembers ? ' (Children/Elderly)' : ''}
        </span>
      </div>

      {/* Quick Questions */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Quick Questions
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => sendQuestion(q)}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat History Window */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {chatMessages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-3 text-slate-500">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-sky-600 flex items-center justify-center text-white shadow-md">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">
                Ask ClearAir Saathi Anything
              </h3>
              <p className="text-xs leading-relaxed">
                Every answer gives you a 7-part action plan: Situation analysis, Recommended action,
                Why it matters, Expected benefit, Practical implementation, Measurable environmental
                impact, and Important precautions.
              </p>
            </div>
          )}

          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-600 flex items-center justify-center text-white shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-emerald-600 to-sky-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-600">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <span>Analyzing {profile.city} AQI &amp; crafting your 7-part clean-air plan...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div className="mx-4 mb-2 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about outdoor safety, kids' play, indoor air, or sustainable travel..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-700 hover:to-sky-700 text-white font-semibold text-sm inline-flex items-center gap-1.5 disabled:opacity-50 transition-all"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
