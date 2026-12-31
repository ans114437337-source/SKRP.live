import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { router } from './auth-routes.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const app = express();
const port = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  });
  next();
});
app.use(express.json({ limit: '8kb', strict: true }));
app.use(router);

app.get('/healthz', (_req, res) => res.status(200).json({ ok: true }));
app.get('/', (_req, res) => res.sendFile(path.join(root, 'index.html')));
app.get('/index.html', (_req, res) => res.sendFile(path.join(root, 'index.html')));
app.get('/app.js', (_req, res) => res.sendFile(path.join(root, 'app.js')));
app.get('/styles.css', (_req, res) => res.sendFile(path.join(root, 'styles.css')));
app.get('/manifest.webmanifest', (_req, res) => res.sendFile(path.join(root, 'manifest.webmanifest')));
app.get('/service-worker.js', (_req, res) => {
  res.set('Service-Worker-Allowed', '/');
  res.sendFile(path.join(root, 'service-worker.js'));
});
app.get('/manus-routes.json', (_req, res) => res.sendFile(path.join(root, 'manus-routes.json')));
app.get('/south-king-banner.mp4', (_req, res) => res.sendFile(path.join(root, 'south-king-banner.mp4')));
// الصور بجانب بقية الملفات، فنسمح بالصور فقط حتى لا يُعرض أي ملف آخر.
app.use('/assets', (req, res) => {
  const name = path.basename(req.path);
  if (!/^[\w.-]+\.(png|jpe?g|svg|webp|ico)$/i.test(name)) return res.status(404).end();
  res.sendFile(name, { root, maxAge: '7d' }, error => { if (error && !res.headersSent) res.status(404).end(); });
});
app.get(/^\/[\w.-]+\.(png|jpe?g|svg)$/i, (req, res) => res.sendFile(path.basename(req.path), { root }, error => { if (error && !res.headersSent) res.status(404).end(); }));
app.use('/api', (_req, res) => res.status(404).set('Cache-Control', 'no-store').json({ error: 'not_found' }));
app.use('/auth', (_req, res) => res.status(404).set('Cache-Control', 'no-store').json({ error: 'not_found' }));
app.use((_req, res) => res.status(404).type('text').send('Not found'));

app.listen(port, '0.0.0.0', () => {
  console.log(`South King RP server listening on ${port}`);
});
