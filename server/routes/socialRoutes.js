import express from 'express';
import { getDb, saveDb } from '../db/socialStore.js';
import { fetchEnvironmentalNews } from '../services/newsService.js';
import { explainNewsWithAI, generateSocialContent } from '../services/geminiService.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import {
  sanitizePlainText,
  signSessionToken,
  validateImageInput,
  verifySessionToken,
} from '../utils/security.js';

const router = express.Router();

const writeRateLimiter = createRateLimiter({ windowMs: 60_000, max: 40 });
const aiRateLimiter = createRateLimiter({ windowMs: 60_000, max: 25 });

const BLOCKED_MISINFO_PATTERNS = [
  /ozone generator cures/i,
  /aqi is a hoax/i,
  /guaranteed cure for asthma/i,
];

function containsMisinformation(text) {
  return BLOCKED_MISINFO_PATTERNS.some((re) => re.test(text));
}

/** Toggles membership of `value` inside `arr` in place and returns whether it is now present. */
function toggleArrayItem(arr, value) {
  const idx = arr.indexOf(value);
  if (idx >= 0) {
    arr.splice(idx, 1);
    return false;
  }
  arr.push(value);
  return true;
}

/**
 * Resolves the authenticated caller ID from Bearer token or x-saathi-user header.
 * Defaults to 'u-me' in local demo mode if no credentials are supplied.
 */
function resolveCallerId(req) {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const verified = verifySessionToken(authHeader.slice(7).trim());
    if (verified?.userId) return verified.userId;
    return null;
  }
  const headerUser = req.headers['x-saathi-user'];
  if (typeof headerUser === 'string' && headerUser.trim()) {
    return headerUser.trim();
  }
  return 'u-me';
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

// --- AUTH & SESSION MANAGEMENT ---
router.post('/auth/register', writeRateLimiter, (req, res) => {
  const db = getDb();
  const username = sanitizePlainText(req.body?.username || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
  const displayName = sanitizePlainText(req.body?.displayName || '');
  const city = sanitizePlainText(req.body?.city || 'Delhi');

  if (!username || username.length < 3 || !displayName) {
    return res.status(400).json({ error: 'Valid username (min 3 chars) and display name required.' });
  }
  if (db.users.some((u) => u.username.toLowerCase() === username)) {
    return res.status(409).json({ error: 'Username already exists.' });
  }

  const newUser = {
    id: `u-${Date.now()}`,
    username,
    displayName,
    avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(username)}`,
    bio: 'ClearAir Saathi community member.',
    city,
    followers: [],
    following: [],
    points: 0,
    badges: ['New Member'],
    blockedUsers: [],
    mutedUsers: [],
    role: 'member',
  };
  db.users.push(newUser);
  saveDb();
  const token = signSessionToken(newUser.id);
  res.status(201).json({ user: newUser, token });
});

router.post('/auth/login', writeRateLimiter, (req, res) => {
  const db = getDb();
  const username = sanitizePlainText(req.body?.username || '').toLowerCase();
  const user = db.users.find((u) => u.username.toLowerCase() === username);
  if (!user) return res.status(401).json({ error: 'Account not found.' });
  const token = signSessionToken(user.id);
  res.json({ user, token });
});

router.post('/auth/logout', (_req, res) => {
  res.json({ ok: true });
});

router.get('/auth/session', (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Invalid session token.' });
  const db = getDb();
  const user = db.users.find((u) => u.id === callerId);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ user });
});

// --- USERS & PROFILES ---
router.get('/users', (req, res) => {
  const db = getDb();
  const callerId = resolveCallerId(req) || 'u-me';
  const me = db.users.find((u) => u.id === callerId) || db.users[0];
  res.json({ users: db.users, currentUser: me });
});

router.patch('/users/:id', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  if (callerId !== req.params.id) {
    return res.status(403).json({ error: 'You can only edit your own profile.' });
  }
  const db = getDb();
  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const { displayName, bio, city, avatar } = req.body || {};
  if (typeof displayName === 'string' && sanitizePlainText(displayName)) {
    user.displayName = sanitizePlainText(displayName);
  }
  if (typeof bio === 'string') user.bio = sanitizePlainText(bio);
  if (typeof city === 'string' && sanitizePlainText(city)) user.city = sanitizePlainText(city);
  if (typeof avatar === 'string' && avatar.trim()) {
    const imgCheck = validateImageInput(avatar);
    if (!imgCheck.ok) return res.status(400).json({ error: imgCheck.error });
    user.avatar = imgCheck.value;
  }
  saveDb();
  res.json({ user });
});

router.post('/users/:id/follow', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const target = db.users.find((u) => u.id === req.params.id);
  const me = db.users.find((u) => u.id === callerId);
  if (!target || !me || target.id === me.id) {
    return res.status(400).json({ error: 'Invalid follow target' });
  }
  const already = me.following.includes(target.id);
  if (already) {
    me.following = me.following.filter((id) => id !== target.id);
    target.followers = target.followers.filter((id) => id !== me.id);
  } else {
    me.following.push(target.id);
    target.followers.push(me.id);
    db.notifications.unshift({
      id: `n-${Date.now()}`,
      userId: target.id,
      type: 'new_follower',
      text: `${me.displayName} started following you.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }
  saveDb();
  res.json({ following: !already, currentUser: me, targetUser: target });
});

router.post('/users/:id/block', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const me = db.users.find((u) => u.id === callerId);
  if (!me) return res.status(404).json({ error: 'User not found' });
  toggleArrayItem(me.blockedUsers, req.params.id);
  saveDb();
  res.json({ blockedUsers: me.blockedUsers });
});

router.post('/users/:id/mute', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const me = db.users.find((u) => u.id === callerId);
  if (!me) return res.status(404).json({ error: 'User not found' });
  toggleArrayItem(me.mutedUsers, req.params.id);
  saveDb();
  res.json({ mutedUsers: me.mutedUsers });
});

// --- POSTS (PAGINATED FEED, CREATE, EDIT, DELETE, LIKE, COMMENT, REPLY, BOOKMARK, SHARE, REPORT) ---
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

router.post('/posts', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });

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
    authorId: callerId,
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
  const user = db.users.find((u) => u.id === callerId);
  if (user) user.points += 15;
  saveDb();

  const userMap = getUserMap(db);
  res.status(201).json({ post: enrichPost(newPost, userMap) });
});

router.patch('/posts/:id', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.authorId !== callerId) {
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
  const userMap = getUserMap(db);
  res.json({ post: enrichPost(post, userMap) });
});

router.delete('/posts/:id', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const caller = db.users.find((u) => u.id === callerId);
  if (post.authorId !== callerId && caller?.role !== 'moderator') {
    return res.status(403).json({ error: 'Not authorized to delete this post.' });
  }
  db.posts = db.posts.filter((p) => p.id !== req.params.id);
  saveDb();
  res.json({ ok: true });
});

router.post('/posts/:id/like', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const added = toggleArrayItem(post.likes, callerId);
  if (added && post.authorId !== callerId) {
    const actor = db.users.find((u) => u.id === callerId);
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

router.post('/posts/:id/bookmark', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  toggleArrayItem(post.bookmarks, callerId);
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

router.post('/posts/:id/comments', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const cleanText = sanitizePlainText(req.body?.text || '');
  const parentCommentId = req.body?.parentCommentId;
  if (!cleanText) return res.status(400).json({ error: 'Comment text is required.' });
  if (containsMisinformation(cleanText)) {
    return res.status(400).json({ error: 'Comment blocked by safety moderation.' });
  }
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const actor = db.users.find((u) => u.id === callerId);

  if (parentCommentId) {
    const parent = post.comments.find((c) => c.id === parentCommentId);
    if (!parent) return res.status(404).json({ error: 'Parent comment not found' });
    parent.replies.push({
      id: `r-${Date.now()}`,
      authorId: callerId,
      text: cleanText,
      createdAt: new Date().toISOString(),
    });
    if (parent.authorId !== callerId) {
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
      authorId: callerId,
      text: cleanText,
      createdAt: new Date().toISOString(),
      replies: [],
    });
    if (post.authorId !== callerId) {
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
  const userMap = getUserMap(db);
  res.status(201).json({ post: enrichPost(post, userMap) });
});

router.patch('/posts/:id/comments/:commentId', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  const comment = post?.comments.find((c) => c.id === req.params.commentId);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  if (comment.authorId !== callerId) return res.status(403).json({ error: 'Forbidden' });
  const cleanText = sanitizePlainText(req.body?.text || '');
  if (!cleanText) return res.status(400).json({ error: 'Comment text is required.' });
  comment.text = cleanText;
  saveDb();
  const userMap = getUserMap(db);
  res.json({ post: enrichPost(post, userMap) });
});

router.delete('/posts/:id/comments/:commentId', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);
  const comment = post?.comments.find((c) => c.id === req.params.commentId);
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  const caller = db.users.find((u) => u.id === callerId);
  if (comment.authorId !== callerId && post.authorId !== callerId && caller?.role !== 'moderator') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  post.comments = post.comments.filter((c) => c.id !== req.params.commentId);
  saveDb();
  const userMap = getUserMap(db);
  res.json({ post: enrichPost(post, userMap) });
});

router.post('/posts/:id/report', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const reason = sanitizePlainText(req.body?.reason || 'Misleading information or spam');
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  post.reportedBy.push({ userId: callerId, reason, createdAt: new Date().toISOString() });
  saveDb();
  res.json({ ok: true, reportCount: post.reportedBy.length });
});

// --- STORIES (24-HOUR EXPIRY) ---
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

router.post('/stories', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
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
    authorId: callerId,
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
  const { emoji = '🌿' } = req.body || {};
  const story = db.stories.find((s) => s.id === req.params.id);
  if (!story) return res.status(404).json({ error: 'Story not found' });
  story.reactions.push({ userId: callerId, emoji });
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

// --- COMMUNITIES ---
router.get('/communities', (_req, res) => {
  const db = getDb();
  res.json({ communities: db.communities });
});

router.post('/communities', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const name = sanitizePlainText(req.body?.name || '');
  const city = sanitizePlainText(req.body?.city || 'Pan-India');
  const description = sanitizePlainText(req.body?.description || '');
  if (!name || !description) {
    return res.status(400).json({ error: 'Community name and description are required.' });
  }
  const comm = {
    id: `comm-${Date.now()}`,
    name,
    city,
    description,
    members: [callerId],
    moderators: [callerId],
    events: [],
    posts: [],
  };
  db.communities.unshift(comm);
  saveDb();
  res.status(201).json({ community: comm });
});

router.post('/communities/:id/join', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const comm = db.communities.find((c) => c.id === req.params.id);
  if (!comm) return res.status(404).json({ error: 'Community not found' });
  toggleArrayItem(comm.members, callerId);
  saveDb();
  res.json({ community: comm });
});

router.post('/communities/:id/posts', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const title = sanitizePlainText(req.body?.title || '');
  const content = sanitizePlainText(req.body?.content || '');
  const comm = db.communities.find((c) => c.id === req.params.id);
  if (!comm || !title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }
  const post = {
    id: `cp-${Date.now()}`,
    authorId: callerId,
    title,
    content,
    isAnnouncement: Boolean(req.body?.isAnnouncement) && comm.moderators.includes(callerId),
    createdAt: new Date().toISOString(),
  };
  comm.posts.unshift(post);
  saveDb();
  res.status(201).json({ community: comm });
});

// --- POLLUTION REPORTS (UNVERIFIED OBSERVATIONS, PRIVACY PROTECTED) ---
router.get('/reports', (_req, res) => {
  const db = getDb();
  res.json({ reports: db.pollutionReports });
});

router.post('/reports', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req) || 'u-me';
  const db = getDb();
  const category = sanitizePlainText(req.body?.category || 'Visible Smoke');
  const description = sanitizePlainText(req.body?.description || '');
  const generalLocation = sanitizePlainText(req.body?.generalLocation || '');
  const city = sanitizePlainText(req.body?.city || 'Delhi');
  const imgCheck = validateImageInput(req.body?.imageUrl || '');
  if (!imgCheck.ok) return res.status(400).json({ error: imgCheck.error });

  if (!description || !generalLocation) {
    return res.status(400).json({ error: 'Description and general area are required.' });
  }
  const report = {
    id: `rep-${Date.now()}`,
    reporterAlias: `Community Observer #${Math.floor(100 + Math.random() * 899)}`,
    category,
    description,
    imageUrl: imgCheck.value,
    generalLocation,
    city,
    status: 'Submitted',
    upvotes: [callerId],
    createdAt: new Date().toISOString(),
  };
  db.pollutionReports.unshift(report);
  saveDb();
  res.status(201).json({ report });
});

router.post('/reports/:id/upvote', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req) || 'u-me';
  const db = getDb();
  const rep = db.pollutionReports.find((r) => r.id === req.params.id);
  if (!rep) return res.status(404).json({ error: 'Report not found' });
  toggleArrayItem(rep.upvotes, callerId);
  saveDb();
  res.json({ report: rep });
});

router.patch('/reports/:id/status', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const caller = db.users.find((u) => u.id === callerId);
  if (caller?.role !== 'moderator') {
    return res.status(403).json({ error: 'Only moderators can update report status.' });
  }
  const { status } = req.body || {};
  const rep = db.pollutionReports.find((r) => r.id === req.params.id);
  if (!rep || !['Submitted', 'Under Review', 'Resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  rep.status = status;
  saveDb();
  res.json({ report: rep });
});

// --- GAMIFIED CHALLENGES ---
router.get('/challenges', (_req, res) => {
  const db = getDb();
  const leaderboard = [...db.users]
    .sort((a, b) => b.points - a.points)
    .map((u, idx) => ({
      rank: idx + 1,
      id: u.id,
      displayName: u.displayName,
      username: u.username,
      city: u.city,
      points: u.points,
      badges: u.badges,
    }));
  res.json({ challenges: db.challenges, leaderboard });
});

router.post('/challenges/:id/join', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req) || 'u-me';
  const db = getDb();
  const ch = db.challenges.find((c) => c.id === req.params.id);
  if (!ch) return res.status(404).json({ error: 'Challenge not found' });
  toggleArrayItem(ch.participants, callerId);
  saveDb();
  res.json({ challenge: ch });
});

router.post('/challenges/:id/checkin', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req) || 'u-me';
  const db = getDb();
  const note = sanitizePlainText(req.body?.note || '');
  const imgCheck = validateImageInput(req.body?.photoUrl || '');
  if (!imgCheck.ok) return res.status(400).json({ error: imgCheck.error });

  const ch = db.challenges.find((c) => c.id === req.params.id);
  if (!ch) return res.status(404).json({ error: 'Challenge not found' });
  if (!ch.participants.includes(callerId)) ch.participants.push(callerId);
  const earned = ch.pointsPerCheckIn + (imgCheck.value ? 15 : 0);
  ch.logs.unshift({
    id: `cl-${Date.now()}`,
    userId: callerId,
    note: note || 'Completed daily challenge action!',
    photoUrl: imgCheck.value,
    points: earned,
    createdAt: new Date().toISOString(),
  });
  const user = db.users.find((u) => u.id === callerId);
  if (user) {
    user.points += earned;
    if (!user.badges.includes(ch.badge)) user.badges.push(ch.badge);
  }
  saveDb();
  res.json({ challenge: ch, earnedPoints: earned, userPoints: user?.points });
});

// --- NOTIFICATIONS & PRIVATE MESSAGES ---
router.get('/notifications', (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  res.json({ notifications: db.notifications.filter((n) => n.userId === callerId) });
});

router.post('/notifications/read-all', (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  for (const n of db.notifications) {
    if (n.userId === callerId) n.read = true;
  }
  saveDb();
  res.json({ ok: true });
});

router.get('/messages', (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const peerId = String(req.query.peerId || '');
  const list = db.messages.filter((m) => {
    const involvesCaller = m.fromUserId === callerId || m.toUserId === callerId;
    if (!involvesCaller) return false;
    if (!peerId) return true;
    return m.fromUserId === peerId || m.toUserId === peerId;
  });
  res.json({ messages: list });
});

router.post('/messages', writeRateLimiter, (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const { toUserId, text } = req.body || {};
  const cleanText = sanitizePlainText(text || '');
  if (!toUserId || !cleanText) return res.status(400).json({ error: 'Recipient and message text required.' });
  const recipient = db.users.find((u) => u.id === toUserId);
  if (!recipient) return res.status(404).json({ error: 'Recipient not found' });
  if (recipient.blockedUsers.includes(callerId)) {
    return res.status(403).json({ error: 'You cannot send messages to this user.' });
  }
  const msg = {
    id: `m-${Date.now()}`,
    fromUserId: callerId,
    toUserId,
    text: cleanText,
    createdAt: new Date().toISOString(),
  };
  db.messages.push(msg);
  saveDb();
  res.status(201).json({ message: msg });
});

// --- MODERATION DASHBOARD ---
router.get('/moderation', (req, res) => {
  const callerId = resolveCallerId(req);
  if (!callerId) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDb();
  const caller = db.users.find((u) => u.id === callerId);
  if (caller?.role !== 'moderator') {
    return res.status(403).json({ error: 'Moderator access required.' });
  }
  const flaggedPosts = db.posts.filter((p) => (p.reportedBy || []).length > 0);
  res.json({ flaggedPosts, reports: db.pollutionReports });
});

// --- NEWS & GEMINI AI NEWS EXPLAINER + AI CONTENT ASSISTANT ---
router.get('/news', async (req, res) => {
  try {
    const { category = 'All News', q = '', city = '', page = '1', limit = '12' } = req.query;
    const data = await fetchEnvironmentalNews({
      category: String(category),
      q: String(q),
      city: String(city),
      page: Number(page) || 1,
      limit: Number(limit) || 12,
    });
    res.json(data);
  } catch (err) {
    console.error('Error in /api/news:', err);
    res.status(500).json({ error: 'Unable to load environmental news.' });
  }
});

router.post('/news/explain', aiRateLimiter, async (req, res) => {
  try {
    const { article, mode = 'simple', userCity = 'Delhi' } = req.body || {};
    if (!article?.title) return res.status(400).json({ error: 'Article details required.' });
    const result = await explainNewsWithAI({ article, mode, userCity });
    res.json(result);
  } catch (err) {
    console.error('Error in /api/news/explain:', err);
    res.status(500).json({ error: 'Unable to explain article with AI.' });
  }
});

router.post('/ai/content-assist', aiRateLimiter, async (req, res) => {
  try {
    const { task, topic, city, aqiData } = req.body || {};
    const result = await generateSocialContent({ task, topic, city, aqiData });
    res.json(result);
  } catch (err) {
    console.error('Error in /api/ai/content-assist:', err);
    res.status(500).json({ error: 'AI writing assistant failed.' });
  }
});

export default router;
