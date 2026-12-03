// API untuk halaman undangan (dibuka tamu, tanpa login).
const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const db = require('../db');
const { hhmm } = require('../format');
const { clientKey } = require('../middleware/security');

const rsvpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, keyGenerator: clientKey, validate: false,
  message: { error: 'Terlalu banyak kiriman. Coba lagi beberapa menit lagi.' },
});

async function findInvitation(slug) {
  const [rows] = await db.query('SELECT * FROM invitations WHERE slug = ?', [slug]);
  return rows[0];
}

// Data yang ditampilkan di undangan. Hanya field publik yang dikirim.
router.get('/:slug', async (req, res, next) => {
  try {
    const inv = await findInvitation(req.params.slug);
    if (!inv) return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
    const out = {
      pn: inv.pn, pw: inv.pw, pria: inv.pria, wanita: inv.wanita,
      tanggal: inv.tanggal, akad: hhmm(inv.akad), resepsi: hhmm(inv.resepsi), selesai: hhmm(inv.selesai),
      peta: inv.peta, guest: null,
    };
    const to = String(req.query.to || '').trim();
    if (to) {
      const [g] = await db.query('SELECT nama, status FROM guests WHERE invitation_id = ? AND nama = ?', [inv.id, to]);
      out.guest = g.length ? { nama: g[0].nama, status: g[0].status } : { nama: to, status: 'belum' };
    }
    res.json(out);
  } catch (e) { next(e); }
});

// Tamu menekan "Open Invitation" -> tandai sudah membuka (hanya untuk tamu yang terdaftar)
router.post('/:slug/open', rsvpLimiter, async (req, res, next) => {
  try {
    const inv = await findInvitation(req.params.slug);
    if (!inv) return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
    const to = String(req.body.nama || '').trim();
    if (to) await db.query('UPDATE guests SET buka = 1 WHERE invitation_id = ? AND nama = ?', [inv.id, to]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Form "Best Wishes": simpan kehadiran + ucapan.
router.post('/:slug/rsvp', rsvpLimiter, async (req, res, next) => {
  let conn;
  try {
    const inv = await findInvitation(req.params.slug);
    if (!inv) return res.status(404).json({ error: 'Undangan tidak ditemukan.' });

    const nama = String(req.body.nama || '').trim().replace(/\s+/g, ' ');
    const ucapan = String(req.body.ucapan || '').trim();
    const status = req.body.status === 'tidak' ? 'tidak' : req.body.status === 'hadir' ? 'hadir' : null;
    const pax = Math.min(20, Math.max(1, parseInt(req.body.pax, 10) || 1));
    if (!nama || nama.length > 150) return res.status(400).json({ error: 'Nama wajib diisi (maks. 150 huruf).' });
    if (!ucapan || ucapan.length > 1000) return res.status(400).json({ error: 'Ucapan wajib diisi (maks. 1000 huruf).' });
    if (!status) return res.status(400).json({ error: 'Pilih kehadiran.' });

    const sesi = status === 'hadir' ? 'Resepsi' : '';

    // Transaksi: tamu + ucapan tersimpan bersama, atau tidak sama sekali.
    conn = await db.getConnection();
    await conn.beginTransaction();
    // Tamu dikenali dari NAMA DI LINK (to), bukan dari nama yang diketik di form.
    // Jadi kalau tamu mengganti isi kolom nama, datanya tetap masuk ke baris tamu yang sama.
    const to = String(req.body.to || '').trim();
    let found = [];
    if (to) {
      [found] = await conn.query('SELECT id FROM guests WHERE invitation_id = ? AND nama = ? FOR UPDATE', [inv.id, to]);
    }
    // Link tanpa ?to= (atau to tidak dikenal): cocokkan dengan nama yang diketik
    if (!found.length) {
      [found] = await conn.query('SELECT id FROM guests WHERE invitation_id = ? AND nama = ? FOR UPDATE', [inv.id, nama]);
    }
    let guestId;
    if (found.length) {
      guestId = found[0].id;
      await conn.query(
        'UPDATE guests SET status = ?, pax = ?, sesi = ?, buka = 1, responded_at = NOW() WHERE id = ?',
        [status, pax, sesi, guestId]);
    } else {
      // Tamu belum ada di daftar (mis. link diteruskan ke orang lain) -> otomatis ditambahkan
      const [ins] = await conn.query(
        `INSERT INTO guests (invitation_id, nama, kat, pax, status, sesi, buka, responded_at)
         VALUES (?,?,?,?,?,?,1,NOW())`,
        [inv.id, nama, 'Lainnya', pax, status, sesi]);
      guestId = ins.insertId;
    }
    await conn.query(
      `INSERT INTO wishes (guest_id, teks) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE teks = VALUES(teks), created_at = NOW()`,
      [guestId, ucapan]);
    await conn.commit();
    res.status(201).json({ ok: true });
  } catch (e) {
    if (conn) await conn.rollback().catch(() => {});
    next(e);
  } finally {
    if (conn) conn.release();
  }
});

module.exports = router;
