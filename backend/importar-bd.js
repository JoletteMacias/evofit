// Carga evofit.sql en la base configurada en el .env
// Uso:  node importar-bd.js
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
  const env = process.env;
  const nombreBD = env.DB_NAME || 'evofit';
  let conn;
  try {
    conn = await mysql.createConnection({
      host: env.DB_HOST,
      port: Number(env.DB_PORT) || 3306,
      user: env.DB_USER,
      password: env.DB_PASS,
      ssl: env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
      multipleStatements: true,
      charset: 'utf8mb4'
    });
    console.log('✅ Conectado a', env.DB_HOST);

    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${nombreBD}\``);
    await conn.query(`USE \`${nombreBD}\``);

    const sql = fs.readFileSync(path.join(__dirname, 'evofit.sql'), 'utf8');
    console.log('⏳ Cargando tablas y datos...');
    await conn.query(sql);

    const [[r]] = await conn.query('SELECT (SELECT COUNT(*) FROM comida) recetas, (SELECT COUNT(*) FROM ejercicio) ejercicios');
    console.log(`🎉 Listo: ${r.recetas} recetas y ${r.ejercicios} ejercicios en la base "${nombreBD}"`);
  } catch (e) {
    console.error('❌ Error:', e.message);
  } finally {
    if (conn) await conn.end();
  }
})();
