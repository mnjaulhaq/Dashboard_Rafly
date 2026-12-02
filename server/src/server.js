require('dotenv').config();
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const db = require('./db');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // di belakang Nginx/hosting: IP asli dipakai untuk rate limit
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());

const ROOT = path.join(__dirname, '..', '..');
const WEDDING_DIR = path.join(ROOT, 'digital_wedding');
const DASH_DIR = path.join(ROOT, 'dashboard client');

// ---- API ----
app.use('/api/auth', require('./routes/auth'));
app.use('/api/public', require('./routes/public'));
app.use('/api', require('./routes/dashboard'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Rute API tidak ada.' }));

// ---- Halaman ----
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

// Penangkap error terakhir: jangan bocorkan detail ke pengunjung
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan di server.' });
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => {
  console.log(`NantiKita berjalan di http://localhost:${PORT}`);
  console.log(`  Dashboard : http://localhost:${PORT}/dashboard/`);
});
