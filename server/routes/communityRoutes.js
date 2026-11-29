import express from 'express';
import { getDb, saveDb } from '../db/socialStore.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { requireCaller, resolveCallerId } from '../middleware/auth.js';
import { sanitizePlainText, toggleArrayItem, validateImageInput } from '../utils/security.js';

const router = express.Router();
const writeRateLimiter = createRateLimiter({ windowMs: 60_000, max: 40 });

// Communities
router.get('/communities', (_req, res) => {
  res.json({ communities: getDb().communities });
});

router.post('/communities', requireCaller, writeRateLimiter, (req, res) => {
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
    members: [req.callerId],
    moderators: [req.callerId],
    events: [],
    posts: [],
  };
  db.communities.unshift(comm);
  saveDb();
  res.status(201).json({ community: comm });
});

router.post('/communities/:id/join', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const comm = db.communities.find((c) => c.id === req.params.id);
  if (!comm) return res.status(404).json({ error: 'Community not found' });
  toggleArrayItem(comm.members, req.callerId);
  saveDb();
  res.json({ community: comm });
});

router.post('/communities/:id/posts', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const title = sanitizePlainText(req.body?.title || '');
  const content = sanitizePlainText(req.body?.content || '');
  const comm = db.communities.find((c) => c.id === req.params.id);
  if (!comm || !title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }
  const post = {
    id: `cp-${Date.now()}`,
    authorId: req.callerId,
    title,
    content,
    isAnnouncement: Boolean(req.body?.isAnnouncement) && comm.moderators.includes(req.callerId),
    createdAt: new Date().toISOString(),
  };
  comm.posts.unshift(post);
  saveDb();
  res.status(201).json({ community: comm });
});

// Pollution Reports (unverified observations, reporter identity & exact location protected)
router.get('/reports', (_req, res) => {
  res.json({ reports: getDb().pollutionReports });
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

router.patch('/reports/:id/status', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const caller = db.users.find((u) => u.id === req.callerId);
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

// Challenges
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

// Notifications & Private Messages
router.get('/notifications', requireCaller, (req, res) => {
  const db = getDb();
  res.json({ notifications: db.notifications.filter((n) => n.userId === req.callerId) });
});

router.post('/notifications/read-all', requireCaller, (req, res) => {
  const db = getDb();
  for (const n of db.notifications) {
    if (n.userId === req.callerId) n.read = true;
  }
  saveDb();
  res.json({ ok: true });
});

router.get('/messages', requireCaller, (req, res) => {
  const db = getDb();
  const peerId = String(req.query.peerId || '');
  const list = db.messages.filter((m) => {
    const involvesCaller = m.fromUserId === req.callerId || m.toUserId === req.callerId;
    if (!involvesCaller) return false;
    if (!peerId) return true;
    return m.fromUserId === peerId || m.toUserId === peerId;
  });
  res.json({ messages: list });
});

router.post('/messages', requireCaller, writeRateLimiter, (req, res) => {
  const db = getDb();
  const { toUserId, text } = req.body || {};
  const cleanText = sanitizePlainText(text || '');
  if (!toUserId || !cleanText) return res.status(400).json({ error: 'Recipient and message text required.' });
  const recipient = db.users.find((u) => u.id === toUserId);
  if (!recipient) return res.status(404).json({ error: 'Recipient not found' });
  if (recipient.blockedUsers.includes(req.callerId)) {
    return res.status(403).json({ error: 'You cannot send messages to this user.' });
  }
  const msg = {
    id: `m-${Date.now()}`,
    fromUserId: req.callerId,
    toUserId,
    text: cleanText,
    createdAt: new Date().toISOString(),
  };
  db.messages.push(msg);
  saveDb();
  res.status(201).json({ message: msg });
});

// Moderation Dashboard
router.get('/moderation', requireCaller, (req, res) => {
  const db = getDb();
  const caller = db.users.find((u) => u.id === req.callerId);
  if (caller?.role !== 'moderator') {
    return res.status(403).json({ error: 'Moderator access required.' });
  }
  const flaggedPosts = db.posts.filter((p) => (p.reportedBy || []).length > 0);
  res.json({ flaggedPosts, reports: db.pollutionReports });
});

export default router;
