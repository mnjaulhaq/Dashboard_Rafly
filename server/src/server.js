require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const db = require('./db');
const { secret } = require('./middleware/auth');
const { corsAndCsrf } = require('./middleware/security');

// Gagal cepat kalau konfigurasi penting belum diisi (lebih baik crash saat start
// daripada error 500 misterius saat client login).
secret();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // di belakang proxy Railway: IP asli dipakai untuk rate limit
app.use((req, res, next) => { // header keamanan dasar
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());

// Health check untuk Railway (tidak menyentuh database supaya deploy tidak gagal karena DB lambat bangun)
app.get('/api/health', (req, res) => res.json({ ok: true }));
// Cek koneksi database (untuk Anda sendiri saat tes)
app.get('/api/health/db', async (req, res) => {
  try { await db.query('SELECT 1'); res.json({ ok: true, db: 'terhubung' }); }
  catch (e) { console.error(e); res.status(503).json({ ok: false, db: 'gagal' }); }
});

// ---- API ----
app.use('/api', corsAndCsrf);
app.use('/api/auth', require('./routes/auth'));
app.use('/api/public', require('./routes/public'));
app.use('/api', require('./routes/dashboard'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Rute API tidak ada.' }));

// ---- Halaman (opsional) ----
// Di produksi, frontend disajikan Netlify, jadi bagian ini otomatis nonaktif
// karena folder frontend tidak ikut ter-deploy ke Railway.
const ROOT = path.join(__dirname, '..', '..');
const WEDDING_DIR = path.join(ROOT, 'digital_wedding');
const DASH_DIR = path.join(ROOT, 'dashboard client');
const hasFrontend = fs.existsSync(path.join(WEDDING_DIR, 'index.html')) && fs.existsSync(DASH_DIR);

if (hasFrontend) {
  app.use('/dashboard', express.static(DASH_DIR));
  app.use(express.static(WEDDING_DIR, { index: 'index.html' }));
  // /raka-naura?to=Budi  -> halaman undangan milik slug "raka-naura"
  app.get('/:slug', async (req, res, next) => {
    try {
      const [rows] = await db.query('SELECT id FROM invitations WHERE slug = ?', [req.params.slug]);
      if (!rows.length) return res.status(404).send('Undangan tidak ditemukan.');
      res.sendFile(path.join(WEDDING_DIR, 'index.html'));
    } catch (e) { next(e); }
  });
}
app.use((req, res) => res.status(404).json({ error: 'Tidak ditemukan.' }));

// Penangkap error terakhir: jangan bocorkan detail ke pengunjung
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan di server.' });
});

const PORT = Number(process.env.PORT || 3000);
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`NantiKita berjalan di port ${PORT} (${process.env.NODE_ENV || 'development'})`);
});

// Railway mengirim SIGTERM saat redeploy: selesaikan request yang berjalan lalu tutup rapi.
process.on('SIGTERM', () => {
  server.close(() => db.end().finally(() => process.exit(0)));
  setTimeout(() => process.exit(0), 10000).unref();
});
