// Membuat database (jika belum ada) lalu membuat tabel dari schema.sql
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { baseConfig } = require('../src/db');

(async () => {
  const name = process.env.DB_NAME || 'nantikita';
  if (!/^[A-Za-z0-9_-]+$/.test(name)) throw new Error('DB_NAME hanya boleh huruf, angka, underscore, dan tanda minus.');
  console.log(`Menyambung ke ${baseConfig.host}:${baseConfig.port} sebagai ${baseConfig.user} (SSL: ${baseConfig.ssl ? 'ya' : 'TIDAK'})`);
  const conn = await mysql.createConnection({ ...baseConfig, database: undefined, multipleStatements: true });
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  } catch (e) {
    console.log('Catatan: tidak bisa membuat database (mungkin hosting mewajibkan dibuat manual). Lanjut memakai database yang ada.');
  }
  await conn.query(`USE \`${name}\``);
  await conn.query(fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8'));
  console.log(`Selesai. Tabel siap di database "${name}".`);
  await conn.end();
  process.exit(0); // pool dari db.js tidak ikut dipakai, pastikan proses benar-benar berhenti
})().catch((e) => { console.error('Gagal:', e.message); process.exit(1); });
