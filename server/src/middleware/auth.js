const jwt = require('jsonwebtoken');
const db = require('../db');

const COOKIE = 'nk_token';

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) {
    throw new Error('JWT_SECRET belum diisi di .env (minimal 32 karakter).');
  }
  return s;
}

function cookieOpts(remember) {
  return {
    httpOnly: true, // tidak bisa dibaca JavaScript di browser
    sameSite: process.env.COOKIE_SAMESITE || 'lax', // 'lax' (default, dipakai bila lewat proxy Netlify) atau 'none' (frontend memanggil Railway langsung)
    secure: process.env.NODE_ENV === 'production', // HTTPS saja saat production
    maxAge: (remember ? 30 * 24 : 12) * 3600 * 1000,
    path: '/',
  };
}

function signIn(res, userId, remember) {
  const token = jwt.sign({ uid: userId }, secret(), { expiresIn: remember ? '30d' : '12h' });
  res.cookie(COOKIE, token, cookieOpts(remember));
}

function signOut(res) {
  res.clearCookie(COOKIE, { ...cookieOpts(false), maxAge: undefined });
}

// Middleware: wajib login. Hasilnya: req.user dan req.inv (undangan milik user).
async function requireAuth(req, res, next) {
  try {
    const token = req.cookies[COOKIE];
    if (!token) return res.status(401).json({ error: 'Belum masuk.' });
    const { uid } = jwt.verify(token, secret());
    const [rows] = await db.query(
      `SELECT u.id AS uid, u.email, i.id AS inv_id
         FROM users u JOIN invitations i ON i.user_id = u.id
        WHERE u.id = ?`, [uid]);
    if (!rows.length) return res.status(401).json({ error: 'Akun tidak ditemukan.' });
    req.user = { id: rows[0].uid, email: rows[0].email };
    req.invId = rows[0].inv_id;
    next();
  } catch (e) {
    if (e.name === 'JsonWebTokenError' || e.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Sesi berakhir, silakan masuk lagi.' });
    }
    next(e);
  }
}

module.exports = { requireAuth, signIn, signOut, secret };
