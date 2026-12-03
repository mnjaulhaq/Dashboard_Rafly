// Membuat akun client + undangannya.
// Contoh:
//   npm run client:create -- --email raka@contoh.com --password "RahasiaKuat123" \
//     --slug raka-naura --pria "Raka Pratama" --wanita "Naura Safitri" --tanggal 2027-02-20
// Opsional: --pn Rafly --pw Khofi (nama panggilan; kalau kosong diambil dari kata pertama nama lengkap)
// Opsional: --akad 09:00 --resepsi 11:00 --selesai 14:00 --lokasi "..." --alamat "..." --peta "https://..." --wa 0812... --kapasitas 250
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../src/db');

const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];

const need = ['email', 'password', 'slug', 'pria', 'wanita', 'tanggal'];
const miss = need.filter((k) => !a[k]);
if (miss.length) { console.error('Kurang: ' + miss.map((k) => '--' + k).join(', ')); process.exit(1); }
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug)) { console.error('slug hanya huruf kecil, angka, tanda minus. Contoh: raka-naura'); process.exit(1); }
if (['api', 'dashboard', 'assets', 'css', 'js', 'index'].includes(a.slug)) { console.error('slug itu dicadangkan sistem.'); process.exit(1); }
if (!/^\d{4}-\d{2}-\d{2}$/.test(a.tanggal)) { console.error('--tanggal formatnya YYYY-MM-DD'); process.exit(1); }
if (a.password.length < 8) { console.error('Kata sandi minimal 8 karakter.'); process.exit(1); }

(async () => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const hash = await bcrypt.hash(a.password, 10);
    const [u] = await conn.query('INSERT INTO users (email, password_hash) VALUES (?,?)', [a.email.toLowerCase(), hash]);
    await conn.query(
      `INSERT INTO invitations (user_id, slug, pn, pw, pria, wanita, tanggal, akad, resepsi, selesai,
                                lokasi, alamat, peta, kapasitas, email, wa)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [u.insertId, a.slug, a.pn || a.pria.split(' ')[0], a.pw || a.wanita.split(' ')[0], a.pria, a.wanita, a.tanggal,
       a.akad || '09:00', a.resepsi || '11:00', a.selesai || '14:00',
       a.lokasi || '', a.alamat || '', a.peta || '', parseInt(a.kapasitas, 10) || 0, a.email.toLowerCase(), a.wa || '']);
    await conn.commit();
    console.log(`Client dibuat. Login: ${a.email} | Link undangan: /${a.slug}`);
  } catch (e) {
    await conn.rollback();
    console.error(e.code === 'ER_DUP_ENTRY' ? 'Email atau slug sudah dipakai.' : 'Gagal: ' + e.message);
    process.exitCode = 1;
  } finally { conn.release(); await db.end(); }
})();
