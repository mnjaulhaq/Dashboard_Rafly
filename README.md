# NantiKita – Undangan Digital + Dashboard + MySQL

```
NantiKita/
├─ digital_wedding/     halaman undangan (dibuka tamu)
├─ dashboard client/    dashboard client (login, tamu, RSVP)
└─ server/              backend Node.js + MySQL (menyajikan keduanya + API)
```

## Cara menjalankan (lokal)
1. Pasang Node.js 18+ dan MySQL 5.7+/MariaDB 10.3+.
2. `cd server && npm install`
3. `cp .env.example .env` lalu isi `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` (perintah pembuatnya ada di dalam file).
4. `npm run db:init` → membuat database + tabel.
5. Buat akun client:
   `npm run client:create -- --email raka@contoh.com --password "SandiMinimal8" --slug raka-naura --pria "Raka Pratama" --wanita "Naura Safitri" --tanggal 2027-02-20`
   - Opsional `--pn Raka --pw Naura` = nama panggilan yang tampil besar di undangan (monogram juga diambil dari huruf pertamanya). Kalau dikosongkan, diambil dari kata pertama nama lengkap.
6. `npm start`
   - Dashboard: http://localhost:3000/dashboard/
   - Undangan tamu: http://localhost:3000/raka-naura?to=Budi+Santoso  (link ini yang disalin dari menu "Daftar Tamu")

## Alur data
Dashboard → tambah tamu → tersimpan di tabel `guests` → link `?to=Nama` dikirim ke tamu →
tamu buka undangan (`buka=1`) → isi form Best Wishes → status/jumlah orang masuk `guests`,
ucapan masuk `wishes` → langsung terlihat di menu RSVP & Ucapan dashboard.

## Saat online (production)
- Set `NODE_ENV=production` dan pasang HTTPS (cookie login hanya dikirim lewat HTTPS).
- Jalankan dengan PM2 / systemd; arahkan domain lewat Nginx ke port 3000.
