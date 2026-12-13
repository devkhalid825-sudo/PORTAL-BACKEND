import crypto from 'node:crypto';
import { Router } from 'express';

const router = Router();

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin';
const TOKEN_SECRET = process.env.ADMIN_TOKEN_SECRET || 'pcp-datamining-portal-secret-2026';

function signToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ username, role: 'Portal Administrator', iat: Date.now() })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

// POST /api/auth/login
router.post('/login', (req, res) => {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '').trim();

  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = signToken(username);
    return res.json({
      ok: true,
      token,
      user: {
        username,
        role: 'Portal Administrator',
      },
    });
  }

  return res.status(401).json({
    ok: false,
    error: 'Invalid username or password. Use admin / admin.',
  });
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ ok: false, error: 'Not authenticated' });
  }
  return res.json({ ok: true, user: decoded });
});

export default router;
