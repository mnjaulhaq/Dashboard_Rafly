const router = require('express').Router();
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const db = require('../db');
const { requireAuth, signIn, signOut } = require('../middleware/auth');
const { clientKey } = require('../middleware/security');

// Batasi percobaan login (anti tebak-tebak password): 10x per 15 menit per IP.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, keyGenerator: clientKey, validate: false,
  message: { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' },
});

// Hash palsu: dipakai supaya waktu respons sama baik email ada maupun tidak.
const DUMMY_HASH = bcrypt.hashSync('tidak-dipakai', 10);

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!email || !password) return res.status(400).json({ error: 'Isi email dan kata sandi terlebih dahulu.' });

    const [rows] = await db.query('SELECT id, password_hash FROM users WHERE email = ?', [email]);
    const ok = await bcrypt.compare(password, rows.length ? rows[0].password_hash : DUMMY_HASH);
    if (!rows.length || !ok) return res.status(401).json({ error: 'Email atau kata sandi salah. Coba lagi.' });

    signIn(res, rows[0].id, !!req.body.remember);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.post('/logout', (req, res) => { signOut(res); res.json({ ok: true }); });

// Dipakai dashboard saat dibuka: "apakah saya masih login?"
router.get('/me', requireAuth, (req, res) => res.json({ email: req.user.email }));

module.exports = router;
