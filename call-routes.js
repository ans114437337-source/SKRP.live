// إشارات مكالمات WebRTC بين أرقام الشرايح (الذاكرة فقط، نسخة سيرفر واحدة)
import { randomUUID } from 'node:crypto';

const online = new Map(); // number -> last poll
const calls = new Map();  // id -> call
const ice = () => [{ urls: 'stun:stun.l.google.com:19302' }, ...(process.env.TURN_URL
  ? [{ urls: process.env.TURN_URL, username: process.env.TURN_USER, credential: process.env.TURN_PASS }] : [])];

export function registerCalls(router, authorize, sameOrigin) {
  router.post('/api/call', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const actor = await authorize(req, res);
    if (!actor) return;
    const me = actor.character.phoneNumber;
    if (!me || !sameOrigin(req)) return res.status(403).json({ error: 'sim_not_owned' });
    const now = Date.now();
    online.set(me, now);
    for (const [id, c] of calls) {
      if (now - (online.get(c.from) || 0) > 15000 || now - (online.get(c.to) || 0) > 15000 || (!c.answer && now - c.at > 45000)) calls.delete(id);
    }
    const { action, to, id, sdp } = req.body || {};
    const mine = [...calls.values()].find(c => c.from === me || c.to === me);
    if (action === 'start') {
      if (typeof to !== 'string' || !/^05\d{8}$/.test(to) || to === me || typeof sdp !== 'string') return res.json({ problem: 'رقم غير صحيح' });
      if (now - (online.get(to) || 0) > 10000) return res.json({ problem: 'صاحب الرقم غير متصل بالموقع الآن' });
      if (mine || [...calls.values()].some(c => c.from === to || c.to === to)) return res.json({ problem: 'الخط مشغول' });
      const call = { id: randomUUID(), from: me, to, name: actor.character.fullName, offer: sdp, at: now };
      calls.set(call.id, call);
      return res.json({ me, ice: ice(), call });
    }
    if (action === 'answer' && mine?.id === id && mine.to === me && typeof sdp === 'string') mine.answer = sdp;
    if (action === 'end' && mine?.id === id) calls.delete(id);
    res.json({ me, ice: ice(), call: calls.get(mine?.id) || null });
  });
}
