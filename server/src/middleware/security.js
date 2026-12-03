// CORS (opsional) + perlindungan CSRF sederhana + kunci rate limit.
//
// FRONTEND_ORIGINS = daftar alamat frontend yang diizinkan, pisahkan koma.
// Contoh: https://nantikita.netlify.app,https://undangan.namadomain.com
// Kosong = tidak ada pembatasan (cocok untuk development lokal).

function origins() {
  return String(process.env.FRONTEND_ORIGINS || '')
    .split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
}

function corsAndCsrf(req, res, next) {
  const allowed = origins();
  const origin = req.headers.origin;

  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Vary', 'Origin');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
  }

  // CSRF: permintaan yang mengubah data hanya boleh datang dari frontend kita.
  const safe = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
  if (!safe && origin && allowed.length && !allowed.includes(origin)) {
    return res.status(403).json({ error: 'Asal permintaan tidak diizinkan.' });
  }
  next();
}

// Lewat proxy Netlify, IP yang terlihat Railway adalah IP Netlify (semua pengunjung
// jadi "satu orang" bagi rate limit). Netlify menyertakan IP asli di header ini.
// Aktifkan dengan CLIENT_IP_HEADER=x-nf-client-connection-ip
function clientKey(req) {
  const h = String(process.env.CLIENT_IP_HEADER || '').toLowerCase();
  const v = h && req.headers[h];
  return String(Array.isArray(v) ? v[0] : v || req.ip || 'unknown');
}

module.exports = { corsAndCsrf, clientKey };
