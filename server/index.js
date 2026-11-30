import express from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { db, save, newId, UPLOAD_DIR } from './db.js';
import {
  hashPassword, verifyPassword, createSession, destroySession,
  userFromToken, publicUser, optionalAuth, requireAuth, bearer,
} from './auth.js';
import { TAGLINE, TOPICS, REGIONS, REPORT_REASONS, LIMITS } from './constants.js';
import { parseEmbed, linkDomain, imageExtension } from './media.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4000;
const PROD = process.env.NODE_ENV === 'production';
const HOUR = 3600000;
const DAY = 24 * HOUR;

const app = express();
app.disable('x-powered-by');

// ---------- helpers ----------
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };

function text(value, name, { min = 1, max = 5000 } = {}) {
  const s = typeof value === 'string' ? value.trim() : '';
  if (s.length < min) fail(400, min <= 1 ? `${name} is required` : `${name} must be at least ${min} characters`);
  if (s.length > max) fail(400, `${name} must be at most ${max} characters`);
  return s;
}
const optionalText = (value, name, max = 200) =>
  value == null || value === '' ? '' : text(value, name, { min: 0, max });

function optionalUrl(value, name = 'Link') {
  if (!value) return '';
  const s = text(value, name, { max: 500 });
  let u;
  try { u = new URL(s); } catch { fail(400, `${name} must be a full web address (https://…)`); }
  if (!['http:', 'https:'].includes(u.protocol)) fail(400, `${name} must start with http:// or https://`);
  return u.toString();
}

function oneOf(value, list, name) {
  if (!list.includes(value)) fail(400, `Choose a valid ${name}`);
  return value;
}

function optionalInt(value, min, max, name) {
  if (value === '' || value == null) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max) fail(400, `${name} must be between ${min} and ${max}`);
  return Math.round(n);
}

const now = () => new Date().toISOString();
const since = (iso) => Date.now() - Date.parse(iso);
const byNewest = (a, b) => b.createdAt.localeCompare(a.createdAt);
const byOldest = (a, b) => a.createdAt.localeCompare(b.createdAt);
const contains = (q, ...fields) => !q || fields.some((f) => f && String(f).toLowerCase().includes(q));
const userById = (id) => db().users.find((u) => u.id === id);
const userByName = (name) => db().users.find((u) => u.username === String(name || '').toLowerCase());
const author = (id) => publicUser(userById(id));
const topicIds = TOPICS.map((t) => t.id);

function findOr404(collection, id, label) {
  const item = db()[collection].find((x) => x.id === id);
  if (!item) fail(404, `${label} not found`);
  return item;
}

function rateLimit(count, max, message) {
  if (count >= max) fail(429, message);
}

// ---------- blocking ----------
function isBlocked(a, b) {
  return db().blocks.some((x) => (x.blockerId === a && x.blockedId === b) || (x.blockerId === b && x.blockedId === a));
}
function hiddenAuthors(me) {
  if (!me) return new Set();
  const s = new Set();
  for (const b of db().blocks) {
    if (b.blockerId === me.id) s.add(b.blockedId);
    if (b.blockedId === me.id) s.add(b.blockerId);
  }
  return s;
}

// ---------- serializers ----------
function excerpt(body, max = 320) {
  if (body.length <= max) return { body, truncated: false };
  const cut = body.slice(0, max);
  return { body: cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 40)) + '…', truncated: true };
}

function serializePost(p, me, full = false) {
  const { votes, ...rest } = p;
  return {
    ...rest,
    ...(full ? { truncated: false } : excerpt(p.body)),
    embed: parseEmbed(p.link),
    linkDomain: p.link ? linkDomain(p.link) : '',
    author: author(p.authorId),
    voteCount: votes.length,
    voted: !!me && votes.includes(me.id),
    commentCount: db().comments.filter((c) => c.postId === p.id && !c.deleted).length,
    mine: !!me && p.authorId === me.id,
  };
}

function serializeComment(c, me) {
  if (c.deleted) return { id: c.id, parentId: c.parentId, deleted: true, createdAt: c.createdAt, author: null, body: '' };
  return { ...c, author: author(c.authorId), mine: !!me && c.authorId === me.id };
}

const hotScore = (p) => (p.votes.length + 1) / Math.pow(since(p.createdAt) / HOUR + 2, 1.4);

// ---------- realtime (declared early so routes can notify) ----------
const server = http.createServer(app);
const io = new Server(server);
const notify = (userId, event, payload = {}) => io.to(`user:${userId}`).emit(event, payload);

io.use((socket, next) => {
  socket.data.user = userFromToken(socket.handshake.auth?.token);
  next();
});
io.on('connection', (socket) => {
  if (socket.data.user) socket.join(`user:${socket.data.user.id}`);
});

// ---------- image upload (own body limit, registered before the global parser) ----------
app.post('/api/uploads', optionalAuth, requireAuth, express.json({ limit: '8mb' }), (req, res) => {
  const m = typeof req.body.data === 'string' && req.body.data.match(/^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!m) fail(400, 'Upload a JPG, PNG or WebP image');
  const buf = Buffer.from(m[1], 'base64');
  if (buf.length > 5 * 1024 * 1024) fail(413, 'Image is too large (max 5 MB)');
  const ext = imageExtension(buf);
  if (!ext) fail(400, 'That file is not a valid image');
  req.user.uploads = (req.user.uploads || []).filter((t) => Date.now() - t < DAY);
  rateLimit(req.user.uploads.length, 40, 'Upload limit reached for today');
  req.user.uploads.push(Date.now());
  const name = `${crypto.randomBytes(12).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  save();
  res.status(201).json({ url: `/uploads/${name}` });
});

app.use(express.json({ limit: '100kb' }));
app.use(optionalAuth);
app.use('/uploads', express.static(UPLOAD_DIR, {
  maxAge: '7d',
  setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
}));

function validImage(value) {
  if (!value) return '';
  if (typeof value !== 'string' || !/^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp)$/.test(value)) fail(400, 'Invalid image');
  if (!fs.existsSync(path.join(UPLOAD_DIR, path.basename(value)))) fail(400, 'Image not found — please upload it again');
  return value;
}

// ---------- meta ----------
app.get('/api/meta', (_req, res) => {
  res.json({ tagline: TAGLINE, topics: TOPICS, regions: REGIONS, reportReasons: REPORT_REASONS });
});

app.get('/api/stats', (_req, res) => {
  const d = db();
  const weekAgo = Date.now() - 7 * DAY;
  res.json({
    members: d.users.length,
    posts: d.posts.length,
    postsThisWeek: d.posts.filter((p) => Date.parse(p.createdAt) > weekAgo).length,
  });
});

// ---------- auth ----------
app.post('/api/auth/register', (req, res) => {
  const username = text(req.body.username, 'Username', { min: 3, max: 20 }).toLowerCase();
  if (!/^[a-z0-9_]+$/.test(username)) fail(400, 'Username can only use letters, numbers and underscores');
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (password.length < 8) fail(400, 'Password must be at least 8 characters');
  if (password.length > 200) fail(400, 'Password is too long');
  if (userByName(username)) fail(409, 'That username is taken');

  const user = {
    id: newId('u'),
    username,
    displayName: optionalText(req.body.displayName, 'Display name', 40) || username,
    car: optionalText(req.body.car, 'Car', 60),
    city: optionalText(req.body.city, 'City', 40),
    bio: '',
    password: hashPassword(password),
    createdAt: now(),
  };
  db().users.push(user);
  save();
  res.status(201).json({ token: createSession(user.id), user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const user = userByName(String(req.body.username || '').trim());
  const ok = verifyPassword(String(req.body.password || ''), user?.password);
  if (!ok || (user.sample && PROD)) fail(401, 'Wrong username or password');
  res.json({ token: createSession(user.id), user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  destroySession(bearer(req));
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

app.patch('/api/auth/me', requireAuth, (req, res) => {
  const u = req.user;
  if ('displayName' in req.body) u.displayName = optionalText(req.body.displayName, 'Display name', 40) || u.username;
  if ('car' in req.body) u.car = optionalText(req.body.car, 'Car', 60);
  if ('city' in req.body) u.city = optionalText(req.body.city, 'City', 40);
  if ('bio' in req.body) u.bio = optionalText(req.body.bio, 'Bio', 280);
  save();
  res.json({ user: publicUser(u) });
});

// ---------- feed & posts ----------
const PAGE_SIZE = 10;

app.get('/api/posts', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const { topic, sort = 'hot', author: authorName } = req.query;
  const page = Math.max(1, Number(req.query.page) || 1);
  const hidden = hiddenAuthors(req.user);
  const authorUser = authorName ? userByName(authorName) : null;
  if (authorName && !authorUser) return res.json({ posts: [], hasMore: false });

  let list = db().posts.filter((p) =>
    (!topic || p.topic === topic) &&
    (!authorUser || p.authorId === authorUser.id) &&
    !hidden.has(p.authorId) &&
    contains(q, p.title, p.body, p.drive?.from, p.drive?.to));

  if (sort === 'new') list.sort(byNewest);
  else if (sort === 'top') list.sort((a, b) => b.votes.length - a.votes.length || byNewest(a, b));
  else list.sort((a, b) => hotScore(b) - hotScore(a));

  const start = (page - 1) * PAGE_SIZE;
  res.json({
    posts: list.slice(start, start + PAGE_SIZE).map((p) => serializePost(p, req.user)),
    hasMore: list.length > start + PAGE_SIZE,
  });
});

app.get('/api/posts/:id', (req, res) => {
  const p = findOr404('posts', req.params.id, 'Post');
  const hidden = hiddenAuthors(req.user);
  const all = db().comments.filter((c) => c.postId === p.id && !hidden.has(c.authorId)).sort(byOldest);
  const top = all.filter((c) => !c.parentId).map((c) => ({
    ...serializeComment(c, req.user),
    replies: all.filter((r) => r.parentId === c.id).map((r) => serializeComment(r, req.user)),
  })).filter((c) => !c.deleted || c.replies.length > 0);
  res.json({ post: serializePost(p, req.user, true), comments: top });
});

app.post('/api/posts', requireAuth, (req, res) => {
  const b = req.body;
  const mine = db().posts.filter((p) => p.authorId === req.user.id && since(p.createdAt) < HOUR);
  rateLimit(mine.length, LIMITS.postsPerHour, 'You are posting a lot — take a short break and try again later');

  const topic = oneOf(b.topic, topicIds, 'topic');
  const post = {
    id: newId('p'),
    topic,
    title: text(b.title, 'Title', { min: 5, max: 150 }),
    body: optionalText(b.body, 'Text', 10000),
    link: optionalUrl(b.link),
    image: validImage(b.image),
    drive: null,
    hue: Math.floor(Math.random() * 360),
    authorId: req.user.id,
    votes: [req.user.id],
    createdAt: now(),
  };
  if (topic === 'media' && !post.image && !post.link) fail(400, 'Add a photo or a video link to post in Photos & Videos');

  if (topic === 'drives' && b.drive && typeof b.drive === 'object') {
    const d = b.drive;
    const drive = {
      from: optionalText(d.from, 'From', 60),
      to: optionalText(d.to, 'To', 60),
      distanceKm: optionalInt(d.distanceKm, 1, 5000, 'Distance'),
      region: d.region ? oneOf(d.region, REGIONS, 'region') : '',
      bestSeason: optionalText(d.bestSeason, 'Best season', 40),
      roadScore: optionalInt(d.roadScore, 1, 5, 'Road score'),
    };
    if (Object.values(drive).some((v) => v)) post.drive = drive;
  }

  db().posts.push(post);
  save();
  res.status(201).json({ post: serializePost(post, req.user, true) });
});

app.delete('/api/posts/:id', requireAuth, (req, res) => {
  const p = findOr404('posts', req.params.id, 'Post');
  if (p.authorId !== req.user.id && req.user.role !== 'team') fail(403, 'You can only delete your own posts');
  const d = db();
  d.posts = d.posts.filter((x) => x.id !== p.id);
  d.comments = d.comments.filter((c) => c.postId !== p.id);
  if (p.image) fs.rm(path.join(UPLOAD_DIR, path.basename(p.image)), () => {});
  save();
  res.json({ ok: true });
});

app.post('/api/posts/:id/vote', requireAuth, (req, res) => {
  const p = findOr404('posts', req.params.id, 'Post');
  const i = p.votes.indexOf(req.user.id);
  if (i >= 0) p.votes.splice(i, 1); else p.votes.push(req.user.id);
  save();
  res.json({ voteCount: p.votes.length, voted: i < 0 });
});

app.post('/api/posts/:id/comments', requireAuth, (req, res) => {
  const p = findOr404('posts', req.params.id, 'Post');
  if (isBlocked(req.user.id, p.authorId)) fail(403, 'You can’t comment on this post');
  const recent = db().comments.filter((c) => c.authorId === req.user.id && since(c.createdAt) < 10 * 60000);
  rateLimit(recent.length, LIMITS.commentsPer10Min, 'Slow down a little — try again in a few minutes');

  let parentId = null;
  if (req.body.parentId) {
    const parent = db().comments.find((c) => c.id === req.body.parentId && c.postId === p.id);
    if (!parent) fail(404, 'The comment you replied to was not found');
    parentId = parent.parentId || parent.id; // keep threads one level deep
  }
  const comment = {
    id: newId('c'), postId: p.id, parentId, authorId: req.user.id,
    body: text(req.body.body, 'Comment', { min: 1, max: 3000 }),
    createdAt: now(),
  };
  db().comments.push(comment);
  save();
  res.status(201).json({ comment: serializeComment(comment, req.user) });
});

app.delete('/api/comments/:id', requireAuth, (req, res) => {
  const c = findOr404('comments', req.params.id, 'Comment');
  if (c.authorId !== req.user.id && req.user.role !== 'team') fail(403, 'You can only delete your own comments');
  c.deleted = true;
  c.body = '';
  save();
  res.json({ ok: true });
});

// ---------- reports ----------
app.post('/api/reports', requireAuth, (req, res) => {
  const type = oneOf(req.body.type, ['post', 'comment', 'user'], 'report type');
  const collection = { post: 'posts', comment: 'comments', user: 'users' }[type];
  findOr404(collection, req.body.id, 'Item');
  const report = {
    id: newId('rep'), type, targetId: req.body.id, reporterId: req.user.id,
    reason: oneOf(req.body.reason, REPORT_REASONS, 'reason'),
    details: optionalText(req.body.details, 'Details', 500),
    status: 'open', createdAt: now(),
  };
  db().reports.push(report);
  save();
  res.status(201).json({ ok: true });
});

app.get('/api/reports', requireAuth, (req, res) => {
  if (req.user.role !== 'team') fail(403, 'Team only');
  res.json({ reports: [...db().reports].sort(byNewest) });
});

// ---------- profiles ----------
function relation(me, other) {
  if (!me) return { status: 'anonymous' };
  if (me.id === other.id) return { status: 'self' };
  const iBlocked = db().blocks.some((b) => b.blockerId === me.id && b.blockedId === other.id);
  if (iBlocked) return { status: 'blocked-by-me' };
  if (isBlocked(me.id, other.id)) return { status: 'unavailable' };
  const c = connectionBetween(me.id, other.id);
  if (!c) return { status: 'none' };
  if (c.status === 'accepted') return { status: 'connected', connectionId: c.id };
  if (c.status === 'pending') return { status: c.fromId === me.id ? 'pending-out' : 'pending-in', connectionId: c.id };
  if (c.status === 'declined') {
    const cooling = c.fromId === me.id && since(c.respondedAt) < LIMITS.declineCooldownDays * DAY;
    return { status: cooling ? 'declined' : 'none' };
  }
  return { status: 'none' };
}

app.get('/api/users/:username', (req, res) => {
  const u = userByName(req.params.username);
  if (!u) fail(404, 'Member not found');
  const d = db();
  const posts = d.posts.filter((p) => p.authorId === u.id);
  const topicCounts = {};
  for (const p of posts) topicCounts[p.topic] = (topicCounts[p.topic] || 0) + 1;
  const favTopic = Object.entries(topicCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  res.json({
    user: publicUser(u),
    stats: {
      posts: posts.length,
      upvotes: posts.reduce((n, p) => n + p.votes.filter((v) => v !== u.id).length, 0),
      comments: d.comments.filter((c) => c.authorId === u.id && !c.deleted).length,
      drives: posts.filter((p) => p.topic === 'drives').length,
      favTopic,
    },
    relation: relation(req.user, u),
  });
});

app.post('/api/users/:username/block', requireAuth, (req, res) => {
  const other = userByName(req.params.username);
  if (!other) fail(404, 'Member not found');
  if (other.id === req.user.id) fail(400, 'You can’t block yourself');
  const d = db();
  if (!d.blocks.some((b) => b.blockerId === req.user.id && b.blockedId === other.id)) {
    d.blocks.push({ blockerId: req.user.id, blockedId: other.id, createdAt: now() });
  }
  const c = connectionBetween(req.user.id, other.id);
  if (c) { c.status = 'blocked'; c.blockedBy = req.user.id; }
  save();
  notify(other.id, 'connections');
  notify(req.user.id, 'connections');
  res.json({ ok: true });
});

app.delete('/api/users/:username/block', requireAuth, (req, res) => {
  const other = userByName(req.params.username);
  if (!other) fail(404, 'Member not found');
  const d = db();
  d.blocks = d.blocks.filter((b) => !(b.blockerId === req.user.id && b.blockedId === other.id));
  const c = connectionBetween(req.user.id, other.id);
  if (c && c.status === 'blocked' && c.blockedBy === req.user.id && !isBlocked(req.user.id, other.id)) {
    d.connections = d.connections.filter((x) => x.id !== c.id);
    d.messages = d.messages.filter((m) => m.connectionId !== c.id);
  }
  save();
  res.json({ ok: true });
});

// ---------- chat requests & private messages ----------
function connectionBetween(a, b) {
  return db().connections.find((c) => (c.fromId === a && c.toId === b) || (c.fromId === b && c.toId === a));
}

function myConnection(req, id) {
  const c = findOr404('connections', id, 'Conversation');
  if (c.fromId !== req.user.id && c.toId !== req.user.id) fail(404, 'Conversation not found');
  return c;
}

const otherId = (c, me) => (c.fromId === me ? c.toId : c.fromId);

function unreadCount(c, me) {
  const last = c.lastRead?.[me] || '';
  return db().messages.filter((m) => m.connectionId === c.id && m.authorId !== me && m.createdAt > last).length;
}

app.post('/api/connections', requireAuth, (req, res) => {
  const me = req.user;
  const other = userByName(req.body.username);
  if (!other) fail(404, 'Member not found');
  if (other.id === me.id) fail(400, 'You can’t send a request to yourself');
  if (isBlocked(me.id, other.id)) fail(403, 'You can’t send a request to this member');
  const intro = text(req.body.intro, 'Intro message', { min: 5, max: 300 });

  const d = db();
  const sentToday = d.connections.filter((c) => c.fromId === me.id && since(c.createdAt) < DAY).length;
  rateLimit(sentToday, LIMITS.chatRequestsPerDay, 'You’ve sent a lot of requests today. Try again tomorrow.');

  let c = connectionBetween(me.id, other.id);
  if (c) {
    if (c.status === 'accepted') fail(409, 'You are already connected');
    if (c.status === 'pending' && c.fromId === me.id) fail(409, 'Request already sent');
    if (c.status === 'pending') fail(409, 'They already sent you a request — check your Messages');
    if (c.status === 'blocked') fail(403, 'You can’t send a request to this member');
    if (c.status === 'declined' && c.fromId === me.id && since(c.respondedAt) < LIMITS.declineCooldownDays * DAY) {
      fail(429, 'This member didn’t accept your last request. You can try again later.');
    }
    Object.assign(c, { fromId: me.id, toId: other.id, status: 'pending', intro, createdAt: now(), respondedAt: null, lastRead: {} });
  } else {
    c = { id: newId('k'), fromId: me.id, toId: other.id, status: 'pending', intro, createdAt: now(), respondedAt: null, lastRead: {} };
    d.connections.push(c);
  }
  save();
  notify(other.id, 'connections');
  res.status(201).json({ connectionId: c.id });
});

app.post('/api/connections/:id/:action(accept|decline|cancel)', requireAuth, (req, res) => {
  const c = myConnection(req, req.params.id);
  const me = req.user.id;
  if (c.status !== 'pending') fail(409, 'This request is no longer pending');
  const { action } = req.params;

  if (action === 'cancel') {
    if (c.fromId !== me) fail(403, 'Only the sender can cancel');
    db().connections = db().connections.filter((x) => x.id !== c.id);
  } else {
    if (c.toId !== me) fail(403, 'Only the receiver can respond');
    c.status = action === 'accept' ? 'accepted' : 'declined';
    c.respondedAt = now();
    if (action === 'accept') {
      // the intro becomes the first message of the conversation
      db().messages.push({ id: newId('dm'), connectionId: c.id, authorId: c.fromId, body: c.intro, createdAt: c.createdAt });
      c.lastRead = { [me]: now() };
    }
  }
  save();
  notify(c.fromId, 'connections');
  notify(c.toId, 'connections');
  res.json({ ok: true, connectionId: c.id });
});

app.get('/api/connections', requireAuth, (req, res) => {
  const me = req.user.id;
  const mine = db().connections.filter((c) => c.fromId === me || c.toId === me);
  const card = (c) => ({ id: c.id, intro: c.intro, createdAt: c.createdAt, user: author(otherId(c, me)) });

  const chats = mine.filter((c) => c.status === 'accepted').map((c) => {
    const msgs = db().messages.filter((m) => m.connectionId === c.id);
    const last = msgs.reduce((a, m) => (!a || m.createdAt > a.createdAt ? m : a), null);
    return {
      id: c.id,
      user: author(otherId(c, me)),
      lastMessage: last ? { body: last.body, mine: last.authorId === me, createdAt: last.createdAt } : null,
      unread: unreadCount(c, me),
      updatedAt: last?.createdAt || c.respondedAt,
    };
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  res.json({
    incoming: mine.filter((c) => c.status === 'pending' && c.toId === me).sort(byNewest).map(card),
    outgoing: mine.filter((c) => c.status === 'pending' && c.fromId === me).sort(byNewest).map(card),
    chats,
  });
});

app.get('/api/me/counts', requireAuth, (req, res) => {
  const me = req.user.id;
  const mine = db().connections.filter((c) => c.fromId === me || c.toId === me);
  res.json({
    requests: mine.filter((c) => c.status === 'pending' && c.toId === me).length,
    unread: mine.filter((c) => c.status === 'accepted').reduce((n, c) => n + unreadCount(c, me), 0),
  });
});

app.get('/api/connections/:id/messages', requireAuth, (req, res) => {
  const c = myConnection(req, req.params.id);
  if (c.status !== 'accepted') fail(403, 'This chat isn’t open');
  c.lastRead = { ...c.lastRead, [req.user.id]: now() };
  save();
  const messages = db().messages.filter((m) => m.connectionId === c.id).sort(byOldest).slice(-200);
  res.json({ chat: { id: c.id, user: author(otherId(c, req.user.id)) }, messages });
});

app.post('/api/connections/:id/read', requireAuth, (req, res) => {
  const c = myConnection(req, req.params.id);
  c.lastRead = { ...c.lastRead, [req.user.id]: now() };
  save();
  res.json({ ok: true });
});

app.post('/api/connections/:id/messages', requireAuth, (req, res) => {
  const c = myConnection(req, req.params.id);
  if (c.status !== 'accepted') fail(403, 'This chat isn’t open');
  const body = text(req.body.body, 'Message', { max: 1000 });
  const last = req.user.lastMessageAt || 0;
  if (Date.now() - last < 500) fail(429, 'Slow down a little');
  req.user.lastMessageAt = Date.now();

  const msg = { id: newId('dm'), connectionId: c.id, authorId: req.user.id, body, createdAt: now() };
  db().messages.push(msg);
  c.lastRead = { ...c.lastRead, [req.user.id]: msg.createdAt };
  save();
  for (const uid of [c.fromId, c.toId]) notify(uid, 'dm', msg);
  res.status(201).json({ message: msg });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// ---------- production static files ----------
const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api|\/socket\.io|\/uploads).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// ---------- errors ----------
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'That upload is too large' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request body' });
  if (err.expose && err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

server.listen(PORT, () => {
  console.log(`VibeMetrics API running on http://localhost:${PORT}`);
});
