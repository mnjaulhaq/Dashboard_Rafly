// Koneksi MySQL berbentuk "pool": koneksi dipakai ulang, tidak buka-tutup tiap request.
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nantikita',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  dateStrings: true, // DATE/TIME/DATETIME dikirim sebagai teks, bukan objek Date (hindari geser zona waktu)
});

// Semua koneksi memakai WIB agar NOW() cocok dengan jam di Indonesia.
pool.on('connection', (conn) => conn.query("SET time_zone = '+07:00'"));

module.exports = pool;
