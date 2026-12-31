import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'southking_session';
const STATE_COOKIE_NAME = 'southking_oauth_state';
const SESSION_SECONDS = 8 * 60 * 60;

function signingKey(secret) {
  if (!secret) throw new Error('session_not_configured');
  return createHmac('sha256', secret).update('southking-session-v1').digest();
}

export function signPayload(payload, secret) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = createHmac('sha256', signingKey(secret)).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifyPayload(token, secret, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  let expected;
  try {
    expected = createHmac('sha256', signingKey(secret)).update(parts[0]).digest();
  } catch {
    return null;
  }
  let actual;
  try { actual = Buffer.from(parts[1], 'base64url'); } catch { return null; }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    if (!payload || typeof payload !== 'object' || !Number.isFinite(payload.exp) || payload.exp <= now) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(header = '') {
  const cookies = Object.create(null);
  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 1) continue;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    try { cookies[key] = decodeURIComponent(value); } catch { /* Ignore malformed cookie values. */ }
  }
  return cookies;
}

function cookieHeader(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None`;
}

export function setSessionCookie(res, identity, secret, now = Date.now()) {
  const payload = {
    sub: identity.id,
    username: identity.username,
    avatar: identity.avatar || null,
    characterIndex: Number.isInteger(identity.characterIndex) ? identity.characterIndex : null,
    iat: now,
    exp: now + SESSION_SECONDS * 1000
  };
  res.append('Set-Cookie', cookieHeader(COOKIE_NAME, signPayload(payload, secret), SESSION_SECONDS));
}

export function setStateCookie(res, state, secret, now = Date.now()) {
  const maxAge = 10 * 60;
  const token = signPayload({ state, exp: now + maxAge * 1000 }, secret);
  res.append('Set-Cookie', cookieHeader(STATE_COOKIE_NAME, token, maxAge));
}

export function clearAuthCookies(res) {
  res.append('Set-Cookie', cookieHeader(COOKIE_NAME, '', 0));
  res.append('Set-Cookie', cookieHeader(STATE_COOKIE_NAME, '', 0));
}

export function getSession(req, secret) {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  const payload = verifyPayload(token, secret);
  if (!payload || typeof payload.sub !== 'string' || !/^\d{15,22}$/.test(payload.sub)) return null;
  return payload;
}

export function getOAuthState(req, secret) {
  const token = parseCookies(req.headers.cookie)[STATE_COOKIE_NAME];
  const payload = verifyPayload(token, secret);
  return typeof payload?.state === 'string' ? payload.state : null;
}

export const sessionCookieNames = Object.freeze({ session: COOKIE_NAME, state: STATE_COOKIE_NAME });
