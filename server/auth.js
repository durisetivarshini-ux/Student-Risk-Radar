import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const USERS_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), 'student-risk-radar-users.json')
  : path.join(__dirname, '..', 'data', 'users.json');

// Use SESSION_SECRET env var in production. On Vercel without a configured secret,
// derive a stable fallback per project so sessions survive across warm serverless instances.
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  (process.env.VERCEL
    ? crypto
        .createHash('sha256')
        .update(`student-risk-radar:${process.env.VERCEL_PROJECT_ID || process.env.VERCEL_URL || 'default'}`)
        .digest('hex')
    : crypto.randomBytes(32).toString('hex'));

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const REMEMBER_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

/**
 * Hash a password with Node's native scrypt + random 16-byte salt.
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/**
 * Constant-time scrypt password verification.
 */
export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function isValidEmail(email) {
  const value = String(email || '').trim();
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isStrongPassword(password) {
  const value = String(password || '');
  return value.length >= 8 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value);
}

/**
 * Load or initialize user store with one clearly separated DEMO account.
 * Note: Demo credentials are stored as a salted scrypt hash — never plaintext.
 */
function ensureUsersStore() {
  if (fs.existsSync(USERS_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // fall through to recreate
    }
  }

  const demoPass = process.env.DEMO_PASSWORD || 'RadarDemo2026!';
  const initialUsers = [
    {
      id: 'usr_demo_01',
      name: 'Duriseti Varshini',
      email: 'varshini@riskradar.edu',
      role: 'Lead Data Scientist (Demo)',
      regNumber: '252U1R5040',
      className: 'CSE-AIDE-2A/106',
      isDemo: true,
      passwordHash: hashPassword(demoPass),
      createdAt: new Date().toISOString(),
    },
    {
      id: 'usr_faculty_01',
      name: 'Faculty Evaluator',
      email: 'faculty@riskradar.edu',
      role: 'Faculty Reviewer (Demo)',
      regNumber: 'FAC-FDS',
      className: 'CSE-AIDE',
      isDemo: true,
      passwordHash: hashPassword('FacultyFDS2026!'),
      createdAt: new Date().toISOString(),
    },
  ];
  fs.mkdirSync(path.dirname(USERS_FILE), { recursive: true });
  fs.writeFileSync(USERS_FILE, JSON.stringify(initialUsers, null, 2), 'utf8');
  return initialUsers;
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

export function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    regNumber: user.regNumber || '—',
    className: user.className || '—',
    isDemo: Boolean(user.isDemo),
    status: 'Active',
    createdAt: user.createdAt,
  };
}

/**
 * Signed HMAC-SHA256 stateless session token (base64url payload + signature).
 */
export function signToken(user, remember = false) {
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    regNumber: user.regNumber || '—',
    className: user.className || '—',
    isDemo: Boolean(user.isDemo),
    createdAt: user.createdAt,
    exp: Date.now() + (remember ? REMEMBER_TTL_MS : TOKEN_TTL_MS),
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function authenticateUser(email, password) {
  const users = ensureUsersStore();
  const normalized = String(email || '').trim().toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return user;
}

export function registerUser({ name, email, password }) {
  const users = ensureUsersStore();
  const normalized = String(email || '').trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    return { error: 'An account with this email already exists.' };
  }
  const newUser = {
    id: `usr_${crypto.randomBytes(6).toString('hex')}`,
    name: String(name || '').trim(),
    email: normalized,
    role: 'Student Analyst',
    regNumber: 'External',
    className: 'FDS Platform',
    isDemo: false,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsers(users);
  return { user: newUser };
}

export function updateUserProfile(id, { name, email }) {
  const users = ensureUsersStore();
  const user = users.find((entry) => entry.id === id);
  if (!user) return { error: 'Account not found. Please sign in again.' };

  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (users.some((entry) => entry.id !== id && entry.email.toLowerCase() === normalizedEmail)) {
    return { error: 'An account with this email already exists.' };
  }

  user.name = String(name || '').trim();
  user.email = normalizedEmail;
  saveUsers(users);
  return { user };
}

export function updateUserPassword(id, currentPassword, newPassword) {
  const users = ensureUsersStore();
  const user = users.find((entry) => entry.id === id);
  if (!user) return { error: 'Account not found. Please sign in again.' };
  if (!verifyPassword(currentPassword, user.passwordHash)) {
    return { error: 'Current password is incorrect.' };
  }
  user.passwordHash = hashPassword(newPassword);
  saveUsers(users);
  return { user };
}

export function findUserById(id) {
  const users = ensureUsersStore();
  return users.find((u) => u.id === id) || null;
}

function parseTokenFromReq(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie || '';
  const match = cookieHeader.match(/(?:^|;\s*)srr_token=([^;]+)/);
  if (match) return decodeURIComponent(match[1]);
  return null;
}

export function requireAuth(req, res, next) {
  const token = parseTokenFromReq(req);
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  const user = findUserById(payload.sub);
  if (user) {
    req.user = sanitizeUser(user);
    return next();
  }
  // On Vercel serverless, ephemeral /tmp may reset across cold starts.
  // The token itself is HMAC-SHA256 verified and unexpired, so hydrate safely.
  if (process.env.VERCEL && payload.email && payload.name) {
    req.user = {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role || 'Student Analyst',
      regNumber: payload.regNumber || '—',
      className: payload.className || '—',
      isDemo: Boolean(payload.isDemo),
      status: 'Active',
      createdAt: payload.createdAt || null,
    };
    return next();
  }
  return res.status(401).json({ error: 'Session user not found. Please sign in again.' });
}

export function setAuthCookie(res, token, remember = false) {
  const maxAge = Math.floor((remember ? REMEMBER_TTL_MS : TOKEN_TTL_MS) / 1000);
  const secureFlag = process.env.VERCEL ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `srr_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${secureFlag}; Max-Age=${maxAge}`
  );
}

export function clearAuthCookie(res) {
  const secureFlag = process.env.VERCEL ? '; Secure' : '';
  res.setHeader('Set-Cookie', `srr_token=; Path=/; HttpOnly; SameSite=Lax${secureFlag}; Max-Age=0`);
}

// Initialize store eagerly on import
ensureUsersStore();
