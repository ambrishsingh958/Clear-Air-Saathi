import React, { useEffect, useState } from 'react';
import { Lock, MessageSquare, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface DirectMessage {
  id: string;
  fromUserId: string;
  toUserId: string;
  text: string;
  createdAt: string;
}

export const MessagesPage: React.FC = () => {
  const { socialUsers } = useApp();
  const peers = socialUsers.filter((u) => u.id !== 'u-me');
  const [peerId, setPeerId] = useState<string>('u-meera');
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadMessages = async (targetId: string) => {
    const res = await fetch(`/api/messages?userId=u-me&peerId=${targetId}`);
    const data = await res.json();
    if (Array.isArray(data.messages)) setMessages(data.messages);
  };

  useEffect(() => {
    if (peerId) loadMessages(peerId);
  }, [peerId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !peerId) return;
    setError(null);
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromUserId: 'u-me', toUserId: peerId, text: text.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not send message.');
      return;
    }
    setText('');
    await loadMessages(peerId);
  };

  const activePeer = peers.find((p) => p.id === peerId);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-display font-bold flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-emerald-600" />
          Private Messages
        </h1>
        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
          <Lock className="w-3.5 h-3.5 text-emerald-600" />
          Direct 1-on-1 conversations with block-list access controls.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs grid grid-cols-1 md:grid-cols-12 overflow-hidden min-h-[460px]">
        {/* Contacts */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 p-3 space-y-1">
          {peers.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeerId(p.id)}
              className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition-colors ${
                peerId === p.id
                  ? 'bg-emerald-500/15 text-emerald-900 dark:text-emerald-200'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <img src={p.avatar} alt={p.displayName} className="w-9 h-9 rounded-full shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{p.displayName}</div>
                <div className="text-[11px] text-slate-500 truncate">@{p.username}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Thread */}
        <div className="md:col-span-8 flex flex-col">
          <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
            {activePeer && (
              <>
                <img src={activePeer.avatar} alt={activePeer.displayName} className="w-8 h-8 rounded-full" />
                <div>
                  <div className="text-xs font-bold">{activePeer.displayName}</div>
                  <div className="text-[11px] text-slate-500">{activePeer.city}</div>
                </div>
              </>
            )}
          </div>

          <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-80">
            {messages.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">
                Say hello to start a clean-air conversation!
              </p>
            ) : (
              messages.map((m) => {
                const mine = m.fromUserId === 'u-me';
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                        mine
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {error && <div className="px-4 py-1 text-xs text-rose-600">{error}</div>}

          <form
            onSubmit={handleSend}
            className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2"
          >
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write a private message..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
