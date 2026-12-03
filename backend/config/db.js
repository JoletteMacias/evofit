const mysql = require('mysql2/promise');
require('dotenv').config();

// Usa DB_* del .env (o las MYSQL* si algún día lo subes a Railway)
const env = process.env;
const pool = mysql.createPool({
  host: env.DB_HOST || env.MYSQLHOST,
  port: Number(env.DB_PORT || env.MYSQLPORT) || 3306,
  user: env.DB_USER || env.MYSQLUSER,
  password: env.DB_PASS || env.MYSQLPASSWORD,
  database: env.DB_NAME || env.MYSQLDATABASE,
  // TiDB Cloud exige conexión segura (SSL)
  ssl: env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

module.exports = pool;