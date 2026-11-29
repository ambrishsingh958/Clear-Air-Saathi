import express from 'express';
import { getDb, saveDb } from '../db/socialStore.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { requireCaller, resolveCallerId } from '../middleware/auth.js';
import {
  sanitizePlainText,
  signSessionToken,
  toggleArrayItem,
  toPublicUser,
  validateImageInput,
} from '../utils/security.js';

const router = express.Router();
const writeRateLimiter = createRateLimiter({ windowMs: 60_000, max: 40 });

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

router.get('/auth/session', requireCaller, (req, res) => {
  const db = getDb();
  const user = db.users.find((u) => u.id === req.callerId);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ user });
});

router.get('/users', (req, res) => {
  const db = getDb();
  const callerId = resolveCallerId(req) || 'u-me';
  const me = db.users.find((u) => u.id === callerId) || db.users[0];
  res.json({ users: db.users.map(toPublicUser), currentUser: me });
});

router.patch('/users/:id', requireCaller, writeRateLimiter, (req, res) => {
  if (req.callerId !== req.params.id) {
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

router.post('/users/:id/follow', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const target = db.users.find((u) => u.id === req.params.id);
  const me = db.users.find((u) => u.id === req.callerId);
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
  res.json({ following: !already, currentUser: me, targetUser: toPublicUser(target) });
});

router.post('/users/:id/block', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const me = db.users.find((u) => u.id === req.callerId);
  if (!me) return res.status(404).json({ error: 'User not found' });
  toggleArrayItem(me.blockedUsers, req.params.id);
  saveDb();
  res.json({ blockedUsers: me.blockedUsers });
});

router.post('/users/:id/mute', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const me = db.users.find((u) => u.id === req.callerId);
  if (!me) return res.status(404).json({ error: 'User not found' });
  toggleArrayItem(me.mutedUsers, req.params.id);
  saveDb();
  res.json({ mutedUsers: me.mutedUsers });
});

export default router;
