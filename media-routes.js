// تخزين الفيديو داخل MongoDB (GridFS) بدون خدمة خارجية
import express from 'express';
import { MongoClient, GridFSBucket } from 'mongodb';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';

export const mediaRouter = express.Router();
export const MAX_BYTES = 100 * 1024 * 1024;
let bucketPromise;
function getBucket() {
  bucketPromise ||= new MongoClient(process.env.SOUTHKING_MONGODB_WRITE_URI).connect()
    .then(c => new GridFSBucket(c.db(), { bucketName: 'southking_videos' }))
    .catch(error => { bucketPromise = undefined; throw error; });
  return bucketPromise;
}

export function mediaUpload(authorize, sameOrigin) {
  mediaRouter.put(/^\/api\/media\/(.+)$/, async (req, res) => {
    const actor = await authorize(req, res);
    if (!actor) return;
    const key = req.params[0];
    const prefix = `public/southking-rp/videos/${process.env.SOUTHKING_GUILD_ID}/${actor.session.sub}/`;
    const type = req.get('content-type');
    if (!sameOrigin(req) || !key.startsWith(prefix) || !/^[a-f0-9]{32}\.(mp4|webm|mov)$/.test(key.slice(prefix.length))
      || !/^video\/(mp4|webm|quicktime)$/.test(type || '')) return res.status(400).json({ error: 'unsupported_video' });
    let upload;
    try {
      const bucket = await getBucket();
      if (await bucket.find({ filename: key }).hasNext()) return res.status(409).json({ error: 'storage_upload_unavailable' });
      upload = bucket.openUploadStream(key, { metadata: { type } });
      let size = 0;
      await pipeline(req, new Transform({ transform(chunk, _e, done) {
        size += chunk.length;
        done(size > MAX_BYTES ? new Error('too_large') : null, chunk);
      } }), upload);
      res.json({ ok: true });
    } catch (error) {
      await upload?.abort().catch(() => {});
      console.error('[MEDIA] upload failed', error?.message);
      if (!res.headersSent) res.status(503).json({ error: 'storage_upload_unavailable' });
    }
  });
}

mediaRouter.get(/^\/manus-storage\/(public\/southking-rp\/videos\/.+)$/, async (req, res) => {
  try {
    const bucket = await getBucket();
    const file = await bucket.find({ filename: req.params[0] }).next();
    if (!file) return res.status(404).end();
    let start = 0, end = file.length - 1;
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.get('range') || '');
    if (range && (range[1] || range[2])) {
      if (!range[1]) start = Math.max(0, file.length - Number(range[2]));
      else { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); }
      if (start > end) return res.status(416).set('Content-Range', `bytes */${file.length}`).end();
      res.status(206).set('Content-Range', `bytes ${start}-${end}/${file.length}`);
    }
    res.set({ 'Content-Type': file.metadata?.type || 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': String(end - start + 1) });
    await pipeline(bucket.openDownloadStream(file._id, { start, end: end + 1 }), res);
  } catch {
    if (!res.headersSent) res.status(503).end();
  }
});
