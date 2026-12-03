// Koneksi MySQL/TiDB berbentuk "pool": koneksi dipakai ulang, tidak buka-tutup tiap request.
require('dotenv').config();
const mysql = require('mysql2/promise');

// TiDB Cloud WAJIB memakai TLS. Aktifkan dengan DB_SSL=true di environment.
function sslOption() {
  const on = String(process.env.DB_SSL || '').toLowerCase();
  if (on !== 'true' && on !== '1') return undefined;
  return { minVersion: 'TLSv1.2', rejectUnauthorized: true };
}

// Dipakai juga oleh scripts/init-db.js
const baseConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nantikita',
  ssl: sslOption(),
  charset: 'utf8mb4',
};

const pool = mysql.createPool({
  ...baseConfig,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL || 10),
  maxIdle: 2,
  idleTimeout: 60000,        // tutup koneksi nganggur sebelum diputus oleh TiDB/proxy
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  dateStrings: true, // DATE/TIME/DATETIME dikirim sebagai teks, bukan objek Date (hindari geser zona waktu)
});

// Semua koneksi memakai WIB agar NOW() cocok dengan jam di Indonesia.
pool.on('connection', (conn) => conn.query("SET time_zone = '+07:00'"));

module.exports = pool;
module.exports.baseConfig = baseConfig;
