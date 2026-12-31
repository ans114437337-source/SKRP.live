import { randomBytes } from 'node:crypto';
import { MongoClient, ObjectId } from 'mongodb';
import { Router } from 'express';
import { acceptedCharacters, canOpenPhone, findGameUser, writeConfigurationReady } from './game-data.js';
import { hasSameOrigin, sessionFrom } from './auth-routes.js';

export const socialRouter = Router();
const POSTS_COLLECTION = 'southking_rp_social_posts';
const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
const MAX_FEED_ITEMS = 40;
let socialClientPromise;

const VIDEO_TYPES = Object.freeze({
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov'
});

function safeText(value, maxLength) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLength)
    : '';
}

function socialKind(value) {
  return value === 'x' || value === 'tiktok' ? value : null;
}

function validAmountOfBytes(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= MAX_VIDEO_BYTES;
}

async function getPosts() {
  if (!writeConfigurationReady()) throw new Error('social_write_not_configured');
  if (!socialClientPromise) {
    const client = new MongoClient(process.env.SOUTHKING_MONGODB_WRITE_URI, {
      appName: 'SouthKingRP-Social',
      serverSelectionTimeoutMS: 7000,
      connectTimeoutMS: 7000,
      maxPoolSize: 5
    });
    socialClientPromise = client.connect().then(connected => connected.db().collection(POSTS_COLLECTION)).catch(error => {
      socialClientPromise = undefined;
      throw error;
    });
  }
  return socialClientPromise;
}

async function authorizedCharacter(req, res) {
  const session = sessionFrom(req);
  if (!session) {
    res.status(401).set('Cache-Control', 'no-store').json({ error: 'authentication_required' });
    return null;
  }
  if (!Number.isInteger(session.characterIndex)) {
    res.status(409).set('Cache-Control', 'no-store').json({ error: 'character_not_selected' });
    return null;
  }
  try {
    const record = await findGameUser(session.sub);
    const characterSummary = acceptedCharacters(record).find(item => item.index === session.characterIndex);
    if (!characterSummary) {
      res.status(403).set('Cache-Control', 'no-store').json({ error: 'character_not_accepted' });
      return null;
    }
    if (!canOpenPhone(record, session.characterIndex)) {
      res.status(423).set('Cache-Control', 'no-store').json({ error: 'sim_not_owned' });
      return null;
    }
    return {
      session,
      character: characterSummary,
      actorKey: `${session.sub}:${session.characterIndex}`
    };
  } catch {
    res.status(503).set('Cache-Control', 'no-store').json({ error: 'game_data_unavailable' });
    return null;
  }
}

function publicVideoPath(key) {
  return `/manus-storage/${key}`;
}

function serializePost(post, actorKey) {
  return {
    id: String(post._id),
    kind: post.kind,
    author: safeText(post.author, 80) || 'مواطن',
    text: safeText(post.text, post.kind === 'x' ? 280 : 300),
    createdAt: post.createdAt instanceof Date ? post.createdAt.getTime() : Number(post.createdAt) || Date.now(),
    mediaUrl: typeof post.mediaKey === 'string' && post.mediaKey.startsWith('public/') ? publicVideoPath(post.mediaKey) : null,
    likeCount: Array.isArray(post.likes) ? post.likes.length : 0,
    viewerLiked: Array.isArray(post.likes) && post.likes.includes(actorKey),
    comments: Array.isArray(post.comments) ? post.comments.slice(-30).map(comment => ({
      id: safeText(comment.id, 40),
      author: safeText(comment.author, 80) || 'مواطن',
      text: safeText(comment.text, 500),
      createdAt: comment.createdAt instanceof Date ? comment.createdAt.getTime() : Number(comment.createdAt) || Date.now()
    })) : [],
    isOwner: post.ownerKey === actorKey
  };
}

socialRouter.get('/api/social/:kind', async (req, res) => {
  res.set('Cache-Control', 'no-store, private');
  const kind = socialKind(req.params.kind);
  if (!kind) return res.status(404).json({ error: 'not_found' });
  const actor = await authorizedCharacter(req, res);
  if (!actor) return;
  try {
    const collection = await getPosts();
    const posts = await collection.find({ kind }).sort({ createdAt: -1 }).limit(MAX_FEED_ITEMS).toArray();
    return res.json({ posts: posts.map(post => serializePost(post, actor.actorKey)) });
  } catch {
    return res.status(503).json({ error: 'social_feed_unavailable' });
  }
});

socialRouter.post('/api/social/tiktok/upload', async (req, res) => {
  res.set('Cache-Control', 'no-store, private');
  const actor = await authorizedCharacter(req, res);
  if (!actor) return;
  if (!hasSameOrigin(req)) return res.status(403).json({ error: 'same_origin_required' });
  const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.toLowerCase() : '';
  const size = req.body?.size;
  const extension = VIDEO_TYPES[mimeType];
  if (!extension || !validAmountOfBytes(size)) return res.status(400).json({ error: 'unsupported_video' });
  if (!process.env.MANUS_API_URL || !process.env.MANUS_API_KEY) return res.status(503).json({ error: 'storage_not_configured' });
  try {
    const guildId = process.env.SOUTHKING_GUILD_ID;
    const key = `public/southking-rp/videos/${guildId}/${actor.session.sub}/${randomBytes(16).toString('hex')}.${extension}`;
    const endpoint = new URL('/v1/storage/presign/put', process.env.MANUS_API_URL);
    endpoint.searchParams.set('path', key);
    const response = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${process.env.MANUS_API_KEY}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(12000)
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || typeof payload.url !== 'string') return res.status(503).json({ error: 'storage_upload_unavailable' });
    return res.json({ uploadUrl: payload.url, mediaPath: publicVideoPath(key), mediaKey: key, mimeType, maxBytes: MAX_VIDEO_BYTES });
  } catch {
    return res.status(503).json({ error: 'storage_upload_unavailable' });
  }
});

socialRouter.post('/api/social/:kind', async (req, res) => {
  res.set('Cache-Control', 'no-store, private');
  const kind = socialKind(req.params.kind);
  if (!kind) return res.status(404).json({ error: 'not_found' });
  const actor = await authorizedCharacter(req, res);
  if (!actor) return;
  if (!hasSameOrigin(req)) return res.status(403).json({ error: 'same_origin_required' });
  const text = safeText(req.body?.text, kind === 'x' ? 280 : 300);
  if (!text && kind === 'x') return res.status(400).json({ error: 'empty_post' });
  let mediaKey = null;
  if (kind === 'tiktok') {
    const candidate = req.body?.mediaKey;
    const prefix = `public/southking-rp/videos/${process.env.SOUTHKING_GUILD_ID}/${actor.session.sub}/`;
    if (typeof candidate !== 'string' || !candidate.startsWith(prefix) || !/^[A-Za-z0-9_./-]+\.\w{2,5}$/.test(candidate)) {
      return res.status(400).json({ error: 'video_upload_required' });
    }
    mediaKey = candidate;
  }
  try {
    const collection = await getPosts();
    const post = {
      kind,
      ownerKey: actor.actorKey,
      ownerDiscordId: actor.session.sub,
      ownerCharacterIndex: actor.session.characterIndex,
      author: actor.character.fullName || actor.character.first || 'مواطن',
      text,
      mediaKey,
      likes: [],
      comments: [],
      createdAt: new Date()
    };
    const result = await collection.insertOne(post);
    return res.status(201).json({ post: serializePost({ ...post, _id: result.insertedId }, actor.actorKey) });
  } catch {
    return res.status(503).json({ error: 'social_post_unavailable' });
  }
});

socialRouter.post('/api/social/:kind/:postId/like', async (req, res) => {
  res.set('Cache-Control', 'no-store, private');
  const kind = socialKind(req.params.kind);
  const actor = await authorizedCharacter(req, res);
  if (!actor) return;
  if (!kind) return res.status(404).json({ error: 'not_found' });
  if (!hasSameOrigin(req)) return res.status(403).json({ error: 'same_origin_required' });
  if (!ObjectId.isValid(req.params.postId)) return res.status(400).json({ error: 'invalid_post' });
  try {
    const collection = await getPosts();
    const id = new ObjectId(req.params.postId);
    const post = await collection.findOne({ _id: id, kind });
    if (!post) return res.status(404).json({ error: 'post_not_found' });
    const liked = Array.isArray(post.likes) && post.likes.includes(actor.actorKey);
    await collection.updateOne(
      { _id: id, kind, ...(liked ? { likes: actor.actorKey } : { likes: { $ne: actor.actorKey } }) },
      liked ? { $pull: { likes: actor.actorKey } } : { $addToSet: { likes: actor.actorKey } }
    );
    const updated = await collection.findOne({ _id: id, kind });
    if (!updated) return res.status(404).json({ error: 'post_not_found' });
    return res.json({ post: serializePost(updated, actor.actorKey) });
  } catch {
    return res.status(503).json({ error: 'social_like_unavailable' });
  }
});

socialRouter.post('/api/social/:kind/:postId/comments', async (req, res) => {
  res.set('Cache-Control', 'no-store, private');
  const kind = socialKind(req.params.kind);
  const actor = await authorizedCharacter(req, res);
  if (!actor) return;
  if (!kind) return res.status(404).json({ error: 'not_found' });
  if (!hasSameOrigin(req)) return res.status(403).json({ error: 'same_origin_required' });
  if (!ObjectId.isValid(req.params.postId)) return res.status(400).json({ error: 'invalid_post' });
  const text = safeText(req.body?.text, 500);
  if (!text) return res.status(400).json({ error: 'empty_comment' });
  try {
    const collection = await getPosts();
    const comment = {
      id: randomBytes(10).toString('hex'),
      ownerKey: actor.actorKey,
      author: actor.character.fullName || actor.character.first || 'مواطن',
      text,
      createdAt: new Date()
    };
    const id = new ObjectId(req.params.postId);
    const update = await collection.updateOne(
      { _id: id, kind },
      { $push: { comments: { $each: [comment], $slice: -200 } } }
    );
    if (update.matchedCount !== 1) return res.status(404).json({ error: 'post_not_found' });
    const updated = await collection.findOne({ _id: id, kind });
    return res.json({ post: serializePost(updated, actor.actorKey) });
  } catch {
    return res.status(503).json({ error: 'social_comment_unavailable' });
  }
});

socialRouter.delete('/api/social/:kind/:postId', async (req, res) => {
  res.set('Cache-Control', 'no-store, private');
  const kind = socialKind(req.params.kind);
  const actor = await authorizedCharacter(req, res);
  if (!actor) return;
  if (!kind) return res.status(404).json({ error: 'not_found' });
  if (!hasSameOrigin(req)) return res.status(403).json({ error: 'same_origin_required' });
  if (!ObjectId.isValid(req.params.postId)) return res.status(400).json({ error: 'invalid_post' });
  try {
    const collection = await getPosts();
    const result = await collection.deleteOne({ _id: new ObjectId(req.params.postId), kind, ownerKey: actor.actorKey });
    if (result.deletedCount !== 1) return res.status(404).json({ error: 'post_not_found_or_not_owner' });
    return res.json({ ok: true });
  } catch {
    return res.status(503).json({ error: 'social_delete_unavailable' });
  }
});

export const socialInternals = Object.freeze({ MAX_VIDEO_BYTES, socialKind, safeText, validAmountOfBytes, serializePost });
