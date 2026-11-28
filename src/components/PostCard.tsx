import React, { useState } from 'react';
import {
  Bookmark,
  Edit3,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Share2,
  ShieldBan,
  Trash2,
  VolumeX,
} from 'lucide-react';
import { SocialPost } from '../types';
import { useApp } from '../context/AppContext';

interface PostCardProps {
  post: SocialPost;
  onUpdated: () => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onUpdated }) => {
  const { openUserProfile, refreshSocialUsers } = useApp();
  const [likes, setLikes] = useState<string[]>(post.likes || []);
  const [bookmarks, setBookmarks] = useState<string[]>(post.bookmarks || []);
  const [shares, setShares] = useState<number>(post.shares || 0);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [editingPost, setEditingPost] = useState(false);
  const [editPostText, setEditPostText] = useState(post.content);

  const isLiked = likes.includes('u-me');
  const isSaved = bookmarks.includes('u-me');
  const isAuthor = post.author.id === 'u-me';

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleLike = async () => {
    const res = await fetch(`/api/posts/${post.id}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me' }),
    });
    const data = await res.json();
    if (Array.isArray(data.likes)) setLikes(data.likes);
  };

  const handleBookmark = async () => {
    const res = await fetch(`/api/posts/${post.id}/bookmark`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me' }),
    });
    const data = await res.json();
    if (Array.isArray(data.bookmarks)) {
      setBookmarks(data.bookmarks);
      notify(data.bookmarks.includes('u-me') ? 'Saved to bookmarks' : 'Removed from bookmarks');
    }
  };

  const handleShare = async () => {
    const res = await fetch(`/api/posts/${post.id}/share`, { method: 'POST' });
    const data = await res.json();
    if (typeof data.shares === 'number') setShares(data.shares);
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?post=${post.id}`);
    } catch {}
    notify('Post link copied!');
  };

  const handleComment = async (e: React.FormEvent, parentCommentId?: string) => {
    e.preventDefault();
    const text = parentCommentId ? replyText : commentText;
    if (!text.trim()) return;
    const res = await fetch(`/api/posts/${post.id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorId: 'u-me', text: text.trim(), parentCommentId }),
    });
    if (res.ok) {
      setCommentText('');
      setReplyText('');
      setReplyingTo(null);
      onUpdated();
    }
  };

  const handleReport = async () => {
    await fetch(`/api/posts/${post.id}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'u-me', reason: 'Reported by community member' }),
    });
    setShowMenu(false);
    notify('Post reported for moderation review');
  };

  const handleBlockOrMute = async (action: 'block' | 'mute') => {
    await fetch(`/api/users/${post.author.id}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentUserId: 'u-me' }),
    });
    setShowMenu(false);
    await refreshSocialUsers();
    onUpdated();
  };

  const handleSavePostEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editPostText.trim().length < 3) return;
    const res = await fetch(`/api/posts/${post.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: editPostText.trim() }),
    });
    if (res.ok) {
      setEditingPost(false);
      notify('Post updated');
      onUpdated();
    }
  };

  const handleDeletePost = async () => {
    const res = await fetch(`/api/posts/${post.id}`, { method: 'DELETE' });
    if (res.ok) onUpdated();
  };

  const handleDeleteComment = async (commentId: string) => {
    const res = await fetch(`/api/posts/${post.id}/comments/${commentId}`, { method: 'DELETE' });
    if (res.ok) onUpdated();
  };

  return (
    <article className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3.5 relative">
      {toast && (
        <div className="absolute top-3 right-12 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-semibold shadow-md z-10">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <button
          onClick={() => openUserProfile(post.author.id)}
          className="flex items-center gap-3 text-left group"
        >
          <img
            src={post.author.avatar}
            alt={post.author.displayName}
            className="w-10 h-10 rounded-full bg-slate-100 shrink-0"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600">
                {post.author.displayName}
              </span>
              <span className="text-xs text-slate-500">@{post.author.username}</span>
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-2 flex-wrap">
              <span>{new Date(post.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
              {post.shareLocation && (
                <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 font-medium">
                  <MapPin className="w-3 h-3" />
                  {post.city}
                  {post.locality ? `, ${post.locality}` : ''}
                </span>
              )}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 relative">
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            {post.category}
          </span>
          <button
            onClick={() => setShowMenu((m) => !m)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Post options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 w-44 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg py-1 z-20 text-xs">
              {isAuthor && (
                <>
                  <button
                    onClick={() => {
                      setEditingPost(true);
                      setShowMenu(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Post
                  </button>
                  <button
                    onClick={handleDeletePost}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Post
                  </button>
                </>
              )}
              <button
                onClick={handleReport}
                className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 text-rose-600"
              >
                <Flag className="w-3.5 h-3.5" /> Report Post
              </button>
              {!isAuthor && (
                <>
                  <button
                    onClick={() => handleBlockOrMute('mute')}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2"
                  >
                    <VolumeX className="w-3.5 h-3.5" /> Mute User
                  </button>
                  <button
                    onClick={() => handleBlockOrMute('block')}
                    className="w-full px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2 text-rose-600"
                  >
                    <ShieldBan className="w-3.5 h-3.5" /> Block User
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      {editingPost ? (
        <form onSubmit={handleSavePostEdit} className="space-y-2">
          <textarea
            rows={3}
            value={editPostText}
            onChange={(e) => setEditPostText(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <div className="flex justify-end gap-2 text-xs">
            <button type="button" onClick={() => setEditingPost(false)} className="px-3 py-1 text-slate-500">
              Cancel
            </button>
            <button type="submit" className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold">
              Save
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
      )}

      {/* Optional Official AQI Context Pill */}
      {post.attachedAqi && post.attachedAqi.aqi !== null && (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs text-sky-900 dark:text-sky-200">
          <span className="font-bold">
            City AQI Context: {post.attachedAqi.aqi} ({post.attachedAqi.category})
          </span>
          <span className="opacity-75">
            {post.attachedAqi.isDemo ? '• Demo Reference' : '• Official Feed'}
          </span>
        </div>
      )}

      {/* Optional Uploaded Image */}
      {post.imageUrl && (
        <div className="rounded-2xl overflow-hidden border border-slate-200/70 dark:border-slate-800">
          <img
            src={post.imageUrl}
            alt="Community post attachment"
            className="w-full max-h-96 object-cover"
          />
        </div>
      )}

      {/* Actions Bar */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-4">
          <button
            onClick={handleLike}
            className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${
              isLiked ? 'text-rose-600' : 'hover:text-rose-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-600' : ''}`} />
            <span>{likes.length}</span>
          </button>

          <button
            onClick={() => setShowComments((s) => !s)}
            className="inline-flex items-center gap-1.5 font-semibold hover:text-sky-600"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{post.comments.length}</span>
          </button>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 font-semibold hover:text-emerald-600"
          >
            <Share2 className="w-4 h-4" />
            <span>{shares}</span>
          </button>
        </div>

        <button
          onClick={handleBookmark}
          className={`inline-flex items-center gap-1 font-semibold transition-colors ${
            isSaved ? 'text-emerald-600' : 'hover:text-emerald-600'
          }`}
          aria-label="Save post"
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-emerald-600' : ''}`} />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {/* Comments & Replies */}
      {showComments && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {post.comments.map((c) => (
            <div key={c.id} className="space-y-2">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">{c.authorName}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
                      className="text-[11px] font-semibold text-sky-600 hover:underline"
                    >
                      Reply
                    </button>
                    {(c.authorId === 'u-me' || isAuthor) && (
                      <button
                        onClick={() => handleDeleteComment(c.id)}
                        className="text-[11px] font-semibold text-rose-600 hover:underline"
                        aria-label="Delete comment"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-slate-700 dark:text-slate-300 mt-1">{c.text}</p>
              </div>

              {c.replies.map((r) => (
                <div
                  key={r.id}
                  className="ml-6 p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs"
                >
                  <span className="font-bold text-slate-900 dark:text-white">{r.authorName}: </span>
                  <span className="text-slate-700 dark:text-slate-300">{r.text}</span>
                </div>
              ))}

              {replyingTo === c.id && (
                <form onSubmit={(e) => handleComment(e, c.id)} className="ml-6 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${c.authorName}...`}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                  >
                    Reply
                  </button>
                </form>
              )}
            </div>
          ))}

          <form onSubmit={(e) => handleComment(e)} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a supportive comment..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Comment
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
