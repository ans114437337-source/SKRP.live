import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { router } from './auth-routes.js';
import { socialRouter } from './social-routes.js';

const app = express();
const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const fallbackRoot = path.resolve(serverDirectory, '..');
const configuredRoot = process.env.SOUTHKING_WEB_ROOT
  ? path.resolve(process.env.SOUTHKING_WEB_ROOT)
  : null;
const rootCandidates = [
  configuredRoot,
  fallbackRoot,
  process.cwd(),
  path.resolve(process.cwd(), '..')
].filter(Boolean);
const root = [...new Set(rootCandidates)].find(candidate =>
  ['index.html', 'app.js', 'styles.css'].every(file => fs.existsSync(path.join(candidate, file)))
) || fallbackRoot;
const port = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(self), geolocation=()'
  });
  next();
});
app.use(express.json({ limit: '32kb', strict: true }));
app.use(router);
app.use(socialRouter);

function serveFrontendFile(fileName, { cache = 'no-cache', extraHeaders = {} } = {}) {
  const filePath = path.join(root, fileName);
  return (_req, res, next) => {
    if (!fs.existsSync(filePath)) {
      return res.status(503)
        .set('Cache-Control', 'no-store')
        .type('text')
        .send('ملفات واجهة South King RP غير موجودة في نسخة الاستضافة. تأكد من رفع ملفات الواجهة الأساسية في جذر المشروع.');
    }
    res.set({ 'Cache-Control': cache, ...extraHeaders });
    return res.sendFile(filePath, error => {
      if (error && !res.headersSent) next(error);
    });
  };
}

app.get('/healthz', (_req, res) => res.status(200).json({ ok: true }));
app.get('/', serveFrontendFile('index.html'));
app.get('/index.html', serveFrontendFile('index.html'));
app.get('/app.js', serveFrontendFile('app.js'));
app.get('/calls.js', serveFrontendFile('calls.js'));
app.get('/styles.css', serveFrontendFile('styles.css'));
app.get('/manifest.webmanifest', serveFrontendFile('manifest.webmanifest'));
app.get('/service-worker.js', serveFrontendFile('service-worker.js', {
  extraHeaders: { 'Service-Worker-Allowed': '/' }
}));
app.get('/manus-routes.json', serveFrontendFile('manus-routes.json'));
app.get('/south-king-banner.mp4', serveFrontendFile('south-king-banner.mp4', { cache: 'public, max-age=86400' }));

// Public image/icon files are stored directly in the project root.
// Serve only this allowlist; never expose server-side source files via express.static(root).
const publicRootAssets = [
  'apple.png', 'applepay.svg', 'appstore.jpg', 'appstore.svg',
  'chatgpt.png', 'discord.svg', 'gemini.png', 'grok.png',
  'safari.svg', 'share.png', 'southking-180.png', 'southking-192.png',
  'southking-512.png', 'spotify.svg', 'tiktok.png', 'tiktok.svg',
  'whatsapp.png', 'whatsapp.svg', 'x.svg'
];
for (const assetName of publicRootAssets) {
  app.get(`/${assetName}`, serveFrontendFile(assetName, {
    cache: 'public, max-age=604800, immutable'
  }));
}
app.use('/api', (_req, res) => res.status(404).set('Cache-Control', 'no-store').json({ error: 'not_found' }));
app.use('/auth', (_req, res) => res.status(404).set('Cache-Control', 'no-store').json({ error: 'not_found' }));
app.use((_req, res) => res.status(404).type('text').send('Not found'));

app.listen(port, '0.0.0.0', () => {
  console.log(`South King RP server listening on ${port}; web root: ${root}`);
});
