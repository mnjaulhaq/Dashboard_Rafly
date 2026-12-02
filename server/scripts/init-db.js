// Membuat database (jika belum ada) lalu membuat tabel dari schema.sql
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

(async () => {
  const name = process.env.DB_NAME || 'nantikita';
  if (!/^[A-Za-z0-9_]+$/.test(name)) throw new Error('DB_NAME hanya boleh huruf, angka, underscore.');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  } catch (e) {
    console.log('Catatan: tidak bisa membuat database (mungkin hosting mewajibkan dibuat manual). Lanjut memakai database yang ada.');
  }
  await conn.query(`USE \`${name}\``);
  await conn.query(fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8'));
  console.log(`Selesai. Tabel siap di database "${name}".`);
  await conn.end();
})().catch((e) => { console.error('Gagal:', e.message); process.exit(1); });
