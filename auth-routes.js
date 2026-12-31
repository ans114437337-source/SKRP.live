import { randomBytes, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import {
  clearAuthCookies,
  getOAuthState,
  getSession,
  setSessionCookie,
  setStateCookie,
  signPayload,
  verifyPayload
} from './session.js';
import { acceptedCharacters, canOpenPhone, findGameUser, selectedCharacterData } from './game-data.js';

export const DISCORD_CLIENT_ID = '1578711246012817508';
export const DEFAULT_REDIRECT_URI = 'https://8328-irprakw0ympbkd47f2lwr-06cdcc11.sg1.manus.computer/auth/discord/callback';
export const router = Router();

function clientSecret() { return process.env.SOUTHKING_DISCORD_CLIENT_SECRET || ''; }
function redirectUri() { return process.env.SOUTHKING_DISCORD_REDIRECT_URI || DEFAULT_REDIRECT_URI; }
function appConfigured() {
  return Boolean(clientSecret() && process.env.SOUTHKING_MONGODB_URI && /^\d{15,22}$/.test(process.env.SOUTHKING_GUILD_ID || '') && /\/[^/?#]+(?:\?|$)/.test(process.env.SOUTHKING_MONGODB_URI));
}
function setNoStore(res) { res.set('Cache-Control', 'no-store, private'); }
function safeError(res, status, code) { return res.status(status).json({ error: code }); }
function isMatchingState(expected, supplied) {
  if (typeof expected !== 'string' || typeof supplied !== 'string') return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function sessionFrom(req) {
  return getSession(req, clientSecret());
}

router.get('/auth/discord', (req, res) => {
  setNoStore(res);
  if (!clientSecret()) return res.redirect('/?auth=not_configured');
  const state = randomBytes(32).toString('base64url');
  setStateCookie(res, state, clientSecret());
  const authorize = new URL('https://discord.com/oauth2/authorize');
  authorize.searchParams.set('client_id', DISCORD_CLIENT_ID);
  authorize.searchParams.set('redirect_uri', redirectUri());
  authorize.searchParams.set('response_type', 'code');
  authorize.searchParams.set('scope', 'identify');
  authorize.searchParams.set('state', state);
  return res.redirect(authorize.toString());
});

router.get('/auth/discord/callback', async (req, res) => {
  setNoStore(res);
  const secret = clientSecret();
  if (!secret) return res.redirect('/?auth=not_configured');
  const expected = getOAuthState(req, secret);
  const supplied = typeof req.query.state === 'string' ? req.query.state : '';
  clearAuthCookies(res);
  if (!isMatchingState(expected, supplied)) return res.redirect('/?auth=state_error');
  if (typeof req.query.error === 'string' || typeof req.query.code !== 'string' || req.query.code.length > 2048) {
    return res.redirect('/?auth=cancelled');
  }

  try {
    const body = new URLSearchParams({
      client_id: DISCORD_CLIENT_ID,
      client_secret: secret,
      grant_type: 'authorization_code',
      code: req.query.code,
      redirect_uri: redirectUri()
    });
    const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body,
      signal: AbortSignal.timeout(10000)
    });
    if (!tokenResponse.ok) return res.redirect('/?auth=exchange_error');
    const token = await tokenResponse.json();
    if (typeof token.access_token !== 'string' || token.token_type !== 'Bearer') return res.redirect('/?auth=exchange_error');

    const userResponse = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${token.access_token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(10000)
    });
    if (!userResponse.ok) return res.redirect('/?auth=identity_error');
    const discordUser = await userResponse.json();
    if (typeof discordUser.id !== 'string' || !/^\d{15,22}$/.test(discordUser.id) || typeof discordUser.username !== 'string') {
      return res.redirect('/?auth=identity_error');
    }
    setSessionCookie(res, {
      id: discordUser.id,
      username: discordUser.global_name || discordUser.username,
      avatar: typeof discordUser.avatar === 'string' ? discordUser.avatar : null
    }, secret);
    return res.redirect('/?auth=success');
  } catch {
    return res.redirect('/?auth=exchange_error');
  }
});

router.post('/auth/logout', (req, res) => {
  setNoStore(res);
  clearAuthCookies(res);
  return res.status(200).json({ ok: true });
});

router.get('/api/me', async (req, res) => {
  setNoStore(res);
  const session = sessionFrom(req);
  if (!session) return res.json({ configured: appConfigured(), authenticated: false, user: null, characters: [], selectedCharacterIndex: null });
  if (!appConfigured()) return safeError(res, 503, 'service_not_configured');
  try {
    const record = await findGameUser(session.sub);
    const characters = acceptedCharacters(record);
    const selectedExists = characters.some(item => item.index === session.characterIndex);
    return res.json({
      configured: true,
      authenticated: true,
      user: { id: session.sub, name: session.username, avatar: session.avatar },
      characters,
      selectedCharacterIndex: selectedExists ? session.characterIndex : null
    });
  } catch {
    return safeError(res, 503, 'game_data_unavailable');
  }
});

router.post('/api/character/select', async (req, res) => {
  setNoStore(res);
  const session = sessionFrom(req);
  if (!session) return safeError(res, 401, 'authentication_required');
  if (!appConfigured()) return safeError(res, 503, 'service_not_configured');
  const index = req.body?.index;
  if (!Number.isInteger(index) || index < 0 || index > 20) return safeError(res, 400, 'invalid_character');
  try {
    const record = await findGameUser(session.sub);
    const character = acceptedCharacters(record).find(item => item.index === index);
    if (!character) return safeError(res, 403, 'character_not_accepted');
    setSessionCookie(res, {
      id: session.sub,
      username: session.username,
      avatar: session.avatar,
      characterIndex: index
    }, clientSecret());
    return res.json({ ok: true, character, phoneAccess: canOpenPhone(record, index) });
  } catch {
    return safeError(res, 503, 'game_data_unavailable');
  }
});

router.get('/api/rp-data', async (req, res) => {
  setNoStore(res);
  const session = sessionFrom(req);
  if (!session) return safeError(res, 401, 'authentication_required');
  if (!Number.isInteger(session.characterIndex)) return safeError(res, 409, 'character_not_selected');
  if (!appConfigured()) return safeError(res, 503, 'service_not_configured');
  try {
    const record = await findGameUser(session.sub);
    const data = selectedCharacterData(record, session.characterIndex);
    if (!data) return safeError(res, 403, 'character_not_accepted');
    if (!canOpenPhone(record, session.characterIndex)) return safeError(res, 423, 'phone_not_owned');
    return res.json({ ...data, phoneAccess: true });
  } catch {
    return safeError(res, 503, 'game_data_unavailable');
  }
});

router.get('/api/phone/access', async (req, res) => {
  setNoStore(res);
  const session = sessionFrom(req);
  if (!session) return safeError(res, 401, 'authentication_required');
  if (!Number.isInteger(session.characterIndex)) return safeError(res, 409, 'character_not_selected');
  if (!appConfigured()) return safeError(res, 503, 'service_not_configured');
  try {
    const record = await findGameUser(session.sub);
    const canOpen = canOpenPhone(record, session.characterIndex);
    return res.status(canOpen ? 200 : 423).json({ canOpen, reason: canOpen ? null : 'phone_not_owned' });
  } catch {
    return safeError(res, 503, 'game_data_unavailable');
  }
});

export const authInternals = Object.freeze({ appConfigured, isMatchingState, redirectUri });
