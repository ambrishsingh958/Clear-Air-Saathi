import crypto from 'node:crypto';

// Generate an ephemeral CSPRNG secret if SESSION_SECRET is not configured in .env
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret() {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_DEV_SECRET;
}

/** Signs a userId into an HMAC-SHA256 session token. */
export function signSessionToken(userId) {
  const payload = Buffer.from(JSON.stringify({ userId, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

/** Verifies an HMAC-SHA256 session token and returns { userId } or null. */
export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    return parsed?.userId ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Validates and sanitizes an uploaded image URL or Data URI.
 * Allows https:// URLs or safe raster image base64 data URIs up to ~2.5 MB.
 */
export function validateImageInput(url) {
  if (!url) return { ok: true, value: '' };
  if (typeof url !== 'string') return { ok: false, error: 'Invalid image format.' };
  const trimmed = url.trim();
  if (!trimmed) return { ok: true, value: '' };

  if (/^https:\/\//i.test(trimmed)) {
    return { ok: true, value: trimmed };
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    if (trimmed.length > 3_500_000) {
      return { ok: false, error: 'Uploaded image exceeds 2.5 MB limit.' };
    }
    return { ok: true, value: trimmed };
  }
  return { ok: false, error: 'Only HTTPS image URLs or PNG/JPG/WebP/GIF uploads are allowed.' };
}

/** Strips basic HTML angle brackets from user text to mitigate stored XSS. */
export function sanitizePlainText(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/[<>]/g, '').trim();
}

/** Strips private fields (blockedUsers, mutedUsers) from public user projections. */
export function toPublicUser(user) {
  if (!user) return null;
  const { blockedUsers: _b, mutedUsers: _m, ...publicFields } = user;
  return publicFields;
}

/** Toggles membership of `value` inside `arr` in place and returns whether it is now present. */
export function toggleArrayItem(arr, value) {
  const idx = arr.indexOf(value);
  if (idx >= 0) {
    arr.splice(idx, 1);
    return false;
  }
  arr.push(value);
  return true;
}
