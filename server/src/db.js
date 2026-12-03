
// Koneksi MySQL berbentuk pool.
require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nantikita',

  // SSL/TLS untuk TiDB Cloud
  ssl: process.env.DB_HOST
    ? {
        minVersion: 'TLSv1.2'
      }
    : undefined,

  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  dateStrings: true,
});

// Semua koneksi memakai WIB.
pool.on('connection', (conn) => {
  conn.query("SET time_zone = '+07:00'");
});

module.exports = pool;
