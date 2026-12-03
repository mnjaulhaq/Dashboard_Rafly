// API untuk dashboard client. Semua rute wajib login, dan SEMUA query dibatasi
// ke undangan milik user itu (req.invId) sehingga client A tidak bisa menyentuh data client B.
const router = require('express').Router();
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const { guestOut, wishOut, settingsOut } = require('../format');

router.use(requireAuth);

// Validasi input tamu dari dashboard
function readGuest(body) {
  const nama = String(body.nama || '').trim().replace(/\s+/g, ' ');
  const kat = String(body.kat || 'Teman').trim().slice(0, 40) || 'Teman';
  const pax = Math.min(20, Math.max(1, parseInt(body.pax, 10) || 1));
  if (!nama) return { error: 'Nama tamu wajib diisi.' };
  if (nama.length > 150) return { error: 'Nama tamu terlalu panjang.' };
  return { nama, kat, pax };
}

// Semua data awal dashboard dalam satu panggilan
router.get('/dashboard', async (req, res, next) => {
  try {
    const [[inv]] = await db.query('SELECT * FROM invitations WHERE id = ?', [req.invId]);
    const [guests] = await db.query('SELECT * FROM guests WHERE invitation_id = ? ORDER BY id', [req.invId]);
    const [wishes] = await db.query(
      `SELECT w.* FROM wishes w JOIN guests g ON g.id = w.guest_id
        WHERE g.invitation_id = ? ORDER BY w.created_at DESC`, [req.invId]);
    res.json({ set: settingsOut(inv), guests: guests.map(guestOut), wishes: wishes.map(wishOut) });
  } catch (e) { next(e); }
});

router.post('/guests', async (req, res, next) => {
  try {
    const g = readGuest(req.body);
    if (g.error) return res.status(400).json({ error: g.error });
    const [r] = await db.query(
      'INSERT INTO guests (invitation_id, nama, kat, pax) VALUES (?,?,?,?)',
      [req.invId, g.nama, g.kat, g.pax]);
    const [[row]] = await db.query('SELECT * FROM guests WHERE id = ?', [r.insertId]);
    res.status(201).json({ guest: guestOut(row) });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Tamu ini sudah ada di daftar tamu.' });
    next(e);
  }
});

router.put('/guests/:id', async (req, res, next) => {
  try {
    const g = readGuest(req.body);
    if (g.error) return res.status(400).json({ error: g.error });
    const [r] = await db.query(
      'UPDATE guests SET nama = ?, kat = ?, pax = ? WHERE id = ? AND invitation_id = ?',
      [g.nama, g.kat, g.pax, req.params.id, req.invId]);
    if (!r.affectedRows) return res.status(404).json({ error: 'Tamu tidak ditemukan.' });
    const [[row]] = await db.query('SELECT * FROM guests WHERE id = ?', [req.params.id]);
    res.json({ guest: guestOut(row) });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Nama itu sudah dipakai tamu lain.' });
    next(e);
  }
});

// Ucapan tamu dihapus eksplisit (tidak bergantung pada ON DELETE CASCADE, jaga-jaga di TiDB).
router.delete('/guests/:id', async (req, res, next) => {
  let conn;
  try {
    conn = await db.getConnection();
    await conn.beginTransaction();
    const [own] = await conn.query('SELECT id FROM guests WHERE id = ? AND invitation_id = ? FOR UPDATE', [req.params.id, req.invId]);
    if (!own.length) { await conn.rollback(); return res.status(404).json({ error: 'Tamu tidak ditemukan.' }); }
    await conn.query('DELETE FROM wishes WHERE guest_id = ?', [req.params.id]);
    await conn.query('DELETE FROM guests WHERE id = ? AND invitation_id = ?', [req.params.id, req.invId]);
    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    if (conn) await conn.rollback().catch(() => {});
    next(e);
  } finally { if (conn) conn.release(); }
});

module.exports = router;
