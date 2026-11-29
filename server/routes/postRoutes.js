import express from 'express';
import { getDb, saveDb } from '../db/socialStore.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { requireCaller, resolveCallerId } from '../middleware/auth.js';
import { sanitizePlainText, toggleArrayItem, validateImageInput } from '../utils/security.js';

const router = express.Router();
const writeRateLimiter = createRateLimiter({ windowMs: 60_000, max: 40 });

const BLOCKED_MISINFO_PATTERNS = [
  /ozone generator cures/i,
  /aqi is a hoax/i,
  /guaranteed cure for asthma/i,
];

function containsMisinformation(text) {
  return BLOCKED_MISINFO_PATTERNS.some((re) => re.test(text));
}

function getUserMap(db) {
  const map = new Map();
  for (const u of db.users) map.set(u.id, u);
  return map;
}

function enrichPost(post, userMap) {
  const author = userMap.get(post.authorId) || {
    id: post.authorId,
    username: 'community_member',
    displayName: 'Community Member',
    avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Saathi',
    city: post.city,
  };
  return {
    ...post,
    author: {
      id: author.id,
      username: author.username,
      displayName: author.displayName,
      avatar: author.avatar,
      city: author.city,
    },
    comments: (post.comments || []).map((c) => {
      const ca = userMap.get(c.authorId);
      return {
        ...c,
        authorName: ca?.displayName || 'Member',
        authorUsername: ca?.username || 'member',
        authorAvatar: ca?.avatar || '',
        replies: (c.replies || []).map((r) => {
          const ra = userMap.get(r.authorId);
          return {
            ...r,
            authorName: ra?.displayName || 'Member',
            authorUsername: ra?.username || 'member',
          };
        }),
      };
    }),
  };
}

router.get('/posts', (req, res) => {
  const db = getDb();
  const currentUserId = resolveCallerId(req) || 'u-me';
  const me = db.users.find((u) => u.id === currentUserId);
  const hiddenIds = new Set([...(me?.blockedUsers || []), ...(me?.mutedUsers || [])]);

  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(20, Math.max(1, Number(req.query.limit || 6)));
  const filter = String(req.query.filter || 'all');
  const category = String(req.query.category || '');
  const q = String(req.query.q || '').trim().toLowerCase();
  const authorId = String(req.query.authorId || '');

  let list = db.posts.filter((p) => !hiddenIds.has(p.authorId));

  if (filter === 'following' && me) {
    list = list.filter((p) => me.following.includes(p.authorId) || p.authorId === me.id);
  } else if (filter === 'saved') {
    list = list.filter((p) => (p.bookmarks || []).includes(currentUserId));
  } else if (filter === 'trending') {
    list = [...list].sort((a, b) => (b.likes.length + b.shares) - (a.likes.length + a.shares));
  }

  if (category && category !== 'All') {
    list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (authorId) {
    list = list.filter((p) => p.authorId === authorId);
  }
  if (q) {
    list = list.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        (p.city || '').toLowerCase().includes(q) ||
        (p.hashtags || []).some((h) => h.toLowerCase().includes(q))
    );
  }

  const total = list.length;
  const start = (page - 1) * limit;
  const userMap = getUserMap(db);
  const items = list.slice(start, start + limit).map((p) => enrichPost(p, userMap));

  res.json({
    posts: items,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    total,
  });
});

router.post('/posts', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const {
    category = 'Environmental Awareness',
    content,
    imageUrl = '',
    city = 'Delhi',
    locality = '',
    shareLocation = false,
    attachedAqi = null,
  } = req.body || {};

  const cleanContent = sanitizePlainText(content);
  if (!cleanContent || cleanContent.length < 3) {
    return res.status(400).json({ error: 'Post content must be at least 3 characters.' });
  }
  if (containsMisinformation(cleanContent)) {
    return res.status(400).json({
      error: 'Post blocked by safety moderation: contains prohibited health or pollution misinformation.',
    });
  }

  const imgCheck = validateImageInput(imageUrl);
  if (!imgCheck.ok) {
    return res.status(400).json({ error: imgCheck.error });
  }

  const hashtags = Array.from(new Set(cleanContent.match(/#[a-zA-Z0-9_]+/g) || []));
  const newPost = {
    id: `p-${Date.now()}`,
    authorId: req.callerId,
    category: sanitizePlainText(category) || 'Environmental Awareness',
    content: cleanContent,
    imageUrl: imgCheck.value,
    city: shareLocation ? sanitizePlainText(city) : 'Community',
    locality: shareLocation ? sanitizePlainText(locality) : '',
    shareLocation: Boolean(shareLocation),
    attachedAqi,
    hashtags,
    likes: [],
    bookmarks: [],
    shares: 0,
    comments: [],
    reportedBy: [],
    createdAt: new Date().toISOString(),
  };

  db.posts.unshift(newPost);
  const user = db.users.find((u) => u.id === req.callerId);
  if (user) user.points += 15;
  saveDb();

  res.status(201).json({ post: enrichPost(newPost, getUserMap(db)) });
});

router.patch('/posts/:id', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.authorId !== req.callerId) {
    return res.status(403).json({ error: 'You can only edit your own posts.' });
  }

  const cleanContent = sanitizePlainText(req.body?.content || '');
  if (cleanContent.length < 3) {
    return res.status(400).json({ error: 'Post content must be at least 3 characters.' });
  }
  if (containsMisinformation(cleanContent)) {
    return res.status(400).json({ error: 'Updated content blocked by safety moderation.' });
  }
  post.content = cleanContent;
  post.hashtags = Array.from(new Set(cleanContent.match(/#[a-zA-Z0-9_]+/g) || []));
  post.editedAt = new Date().toISOString();
  saveDb();
  res.json({ post: enrichPost(post, getUserMap(db)) });
});

router.delete('/posts/:id', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const caller = db.users.find((u) => u.id === req.callerId);
  if (post.authorId !== req.callerId && caller?.role !== 'moderator') {
    return res.status(403).json({ error: 'Not authorized to delete this post.' });
  }
  db.posts = db.posts.filter((p) => p.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

router.post('/posts/:id/like', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const added = toggleArrayItem(post.likes, req.callerId);
  if (added && post.authorId !== req.callerId) {
    const actor = db.users.find((u) => u.id === req.callerId);
    db.notifications.unshift({
      id: `n-${Date.now()}`,
      userId: post.authorId,
      type: 'like',
      text: `${actor?.displayName || 'Someone'} liked your post.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }
  saveDb();
  res.json({ likes: post.likes });
});

router.post('/posts/:id/bookmark', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  toggleArrayItem(post.bookmarks, req.callerId);
  saveDb();
  res.json({ bookmarks: post.bookmarks });
});

router.post('/posts/:id/share', writeRateLimiter, (req, res) => {
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  post.shares += 1;
  saveDb();
  res.json({ shares: post.shares });
});

router.post('/posts/:id/comments', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const cleanText = sanitizePlainText(req.body?.text || '');
  const parentCommentId = req.body?.parentCommentId;
  if (!cleanText) return res.status(400).json({ error: 'Comment text is required.' });
  if (containsMisinformation(cleanText)) {
    return res.status(400).json({ error: 'Comment blocked by safety moderation.' });
  }
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const actor = db.users.find((u) => u.id === req.callerId);

  if (parentCommentId) {
    const parent = post.comments.find((c) => c.id === parentCommentId);
    if (!parent) return res.status(404).json({ error: 'Parent comment not found' });
    parent.replies.push({
      id: `r-${Date.now()}`,
      authorId: req.callerId,
      text: cleanText,
      createdAt: new Date().toISOString(),
    });
    if (parent.authorId !== req.callerId) {
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        userId: parent.authorId,
        type: 'reply',
        text: `${actor?.displayName || 'Someone'} replied to your comment.`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  } else {
    post.comments.push({
      id: `c-${Date.now()}`,
      authorId: req.callerId,
      text: cleanText,
      createdAt: new Date().toISOString(),
      replies: [],
    });
    if (post.authorId !== req.callerId) {
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        userId: post.authorId,
        type: 'comment',
        text: `${actor?.displayName || 'Someone'} commented on your post.`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  saveDb();
  res.status(201).json({ post: enrichPost(post, getUserMap(db)) });
});

router.patch('/posts/:id/comments/:commentId', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  const comment = post?.comments.find((c) => c.id === req.params.commentId);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  if (comment.authorId !== req.callerId) return res.status(403).json({ error: 'Forbidden' });
  const cleanText = sanitizePlainText(req.body?.text || '');
  if (!cleanText) return res.status(400).json({ error: 'Comment text is required.' });
  comment.text = cleanText;
  saveDb();
  res.json({ post: enrichPost(post, getUserMap(db)) });
});

router.delete('/posts/:id/comments/:commentId', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  const comment = post?.comments.find((c) => c.id === req.params.commentId);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  const caller = db.users.find((u) => u.id === req.callerId);
  if (comment.authorId !== req.callerId && post.authorId !== req.callerId && caller?.role !== 'moderator') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  post.comments = post.comments.filter((c) => c.id !== req.params.commentId);
  saveDb();
  res.json({ post: enrichPost(post, getUserMap(db)) });
});

router.post('/posts/:id/report', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const reason = sanitizePlainText(req.body?.reason || 'Misleading information or spam');
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  post.reportedBy.push({ userId: req.callerId, reason, createdAt: new Date().toISOString() });
  saveDb();
  res.json({ ok: true, reportCount: post.reportedBy.length });
});

// Stories (24-hour expiration)
router.get('/stories', (_req, res) => {
  const db = getDb();
  const nowIso = new Date().toISOString();
  const active = db.stories.filter((s) => s.expiresAt > nowIso);
  const userMap = getUserMap(db);
  res.json({
    stories: active.map((s) => {
      const a = userMap.get(s.authorId);
      return {
        ...s,
        authorName: a?.displayName || 'Member',
        authorUsername: a?.username || 'member',
        authorAvatar: a?.avatar || '',
      };
    }),
  });
});

router.post('/stories', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const {
    type = 'text',
    mediaUrl = '',
    text = '',
    bgGradient = 'from-emerald-600 to-sky-600',
    city = 'Delhi',
    visibility = 'public',
  } = req.body || {};

  const cleanText = sanitizePlainText(text);
  const imgCheck = validateImageInput(mediaUrl);
  if (!imgCheck.ok) return res.status(400).json({ error: imgCheck.error });
  if (!cleanText && !imgCheck.value) {
    return res.status(400).json({ error: 'Story requires text or media.' });
  }
  const story = {
    id: `s-${Date.now()}`,
    authorId: req.callerId,
    type,
    mediaUrl: imgCheck.value,
    text: cleanText,
    bgGradient,
    city: sanitizePlainText(city),
    visibility: visibility === 'followers' ? 'followers' : 'public',
    reactions: [],
    replies: [],
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  };
  db.stories.unshift(story);
  saveDb();
  res.status(201).json({ story });
});

router.post('/stories/:id/react', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req) || 'u-me';
  const db = getDb();
  const story = db.stories.find((s) => s.id === req.params.id);
  if (!story) return res.status(404).json({ error: 'Story not found' });
  story.reactions.push({ userId: callerId, emoji: req.body?.emoji || '🌿' });
  saveDb();
  res.json({ reactions: story.reactions });
});

router.post('/stories/:id/reply', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req) || 'u-me';
  const db = getDb();
  const cleanText = sanitizePlainText(req.body?.text || '');
  const story = db.stories.find((s) => s.id === req.params.id);
  if (!story || !cleanText) return res.status(400).json({ error: 'Invalid story reply' });
  story.replies.push({ id: `sr-${Date.now()}`, userId: callerId, text: cleanText, createdAt: new Date().toISOString() });
  saveDb();
  res.json({ replies: story.replies });
});

export default router;
