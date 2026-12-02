// Mengubah baris database menjadi bentuk yang sudah dipakai script dashboard
// (supaya fungsi-fungsi tampilan di dashboard tidak perlu ditulis ulang).

// Selisih hari antara "sekarang" dan sebuah waktu 'YYYY-MM-DD HH:MM:SS' (WIB).
function daysAgo(dt) {
  if (!dt) return null;
  const d = new Date(dt.replace(' ', 'T') + '+07:00');
  const now = new Date();
  const day = (x) => Math.floor((x.getTime() + 7 * 3600e3) / 864e5);
  return Math.max(0, day(now) - day(d));
}

const hhmm = (t) => String(t || '').slice(0, 5);

function guestOut(r) {
  return {
    id: r.id, nama: r.nama, kat: r.kat, pax: r.pax,
    st: r.status, sesi: r.sesi,
    d: daysAgo(r.responded_at), buka: !!r.buka,
  };
}

function wishOut(r) {
  return { id: r.id, gid: r.guest_id, t: r.teks, d: daysAgo(r.created_at), vis: !!r.visible, pin: !!r.pinned };
}

function settingsOut(r) {
  return {
    pn: r.pn, pw: r.pw, pria: r.pria, wanita: r.wanita,
    tanggal: r.tanggal, akad: hhmm(r.akad), resepsi: hhmm(r.resepsi), selesai: hhmm(r.selesai),
    lokasi: r.lokasi, alamat: r.alamat, peta: r.peta, slug: r.slug,
    kapasitas: r.kapasitas, email: r.email, wa: r.wa,
    notif: { rsvp: true, ucapan: true, mingguan: false },
  };
}

module.exports = { guestOut, wishOut, settingsOut, hhmm };
