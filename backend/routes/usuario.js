const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { enviarCorreoReset } = require('../utils/mailer');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Datos que se mandan a la app (nunca la contraseña)
async function datosUsuario(id) {
  const [rows] = await db.query(`
    SELECT m.id, m.name, m.email, p.id_genero
    FROM members m
    LEFT JOIN perfil_usuario p ON p.id_member = m.id
    WHERE m.id = ?
    ORDER BY p.id_perfil DESC
    LIMIT 1
  `, [id]);
  return rows[0] || null;
}

router.get('/test', (req, res) => {
  res.json({ message: 'Rutas de usuarios funcionando' });
});

// ✅ Registro de usuario nuevo
router.post('/registro', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nombre, correo y contraseña son requeridos' });
    }
    if (!EMAIL_RE.test(email)) {
      return res.status(400).json({ success: false, message: 'El correo no es válido' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const [existe] = await db.query('SELECT id FROM members WHERE email = ?', [email]);
    if (existe.length > 0) {
      return res.status(409).json({ success: false, message: 'Ese correo ya está registrado' });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO members (name, email, password) VALUES (?, ?, ?)',
      [name, email, hash]
    );

    const user = await datosUsuario(result.insertId);
    res.status(201).json({ success: true, message: 'Cuenta creada correctamente', user });
  } catch (error) {
    console.error('❌ Error en registro:', error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
});

// ✅ Login con correo y contraseña
router.post('/login', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Correo y contraseña son requeridos' });
    }

    const [rows] = await db.query('SELECT id, password FROM members WHERE email = ?', [email]);
    if (rows.length === 0 || !(await bcrypt.compare(password, rows[0].password))) {
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos' });
    }

    const user = await datosUsuario(rows[0].id);
    res.json({ success: true, message: 'Login exitoso', user });
  } catch (error) {
    console.error('❌ Error en login:', error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
});

// Datos del usuario por id
router.get('/perfil/:id', async (req, res) => {
  try {
    const user = await datosUsuario(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    res.json({ success: true, user });
  } catch (error) {
    console.error('❌ Error obteniendo perfil:', error);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});

router.post('/actualizar-nombre', async (req, res) => {
  try {
    const { id_member } = req.body;
    const nuevo_nombre = (req.body.nuevo_nombre || '').trim();

    if (!id_member || !nuevo_nombre) {
      return res.status(400).json({ success: false, message: 'Faltan datos' });
    }

    const [result] = await db.query('UPDATE members SET name = ? WHERE id = ?', [nuevo_nombre, id_member]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }
    res.json({ success: true, message: 'Nombre actualizado correctamente' });
  } catch (error) {
    console.error('❌ Error al actualizar nombre:', error);
    res.status(500).json({ success: false, message: 'Error interno del servidor' });
  }
});

router.post('/cambiar-contrasena', async (req, res) => {
  const { email, contrasena_actual, nueva_contrasena } = req.body;

  if (!email || !contrasena_actual || !nueva_contrasena) {
    return res.status(400).json({ success: false, message: 'Faltan datos' });
  }
  if (nueva_contrasena.length < 6) {
    return res.status(400).json({ success: false, message: 'La nueva contraseña debe tener al menos 6 caracteres' });
  }

  try {
    const [rows] = await db.query('SELECT id, password FROM members WHERE email = ?', [email.trim().toLowerCase()]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }
    if (!(await bcrypt.compare(contrasena_actual, rows[0].password))) {
      return res.status(401).json({ success: false, message: 'Contraseña actual incorrecta' });
    }

    const hash = await bcrypt.hash(nueva_contrasena, 10);
    await db.query('UPDATE members SET password = ? WHERE id = ?', [hash, rows[0].id]);
    res.json({ success: true, message: 'Tu contraseña se actualizó exitosamente.' });
  } catch (error) {
    console.error('❌ Error al actualizar contraseña:', error);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});

router.post('/solicitar-reset', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Correo requerido' });
    }

    const [rows] = await db.query('SELECT id FROM members WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Correo no encontrado' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiracion = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    await db.query(
      'UPDATE members SET reset_token = ?, reset_token_expiration = ? WHERE id = ?',
      [token, expiracion, rows[0].id]
    );

    await enviarCorreoReset(email, token);
    res.json({ success: true, message: 'Correo enviado con el enlace de recuperación' });
  } catch (error) {
    console.error('❌ Error al generar token de reset:', error);
    res.status(500).json({ success: false, message: 'No se pudo enviar el correo. Revisa la configuración del correo en el servidor.' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { token, nueva_contrasena } = req.body;
    if (!token || !nueva_contrasena) {
      return res.status(400).json({ success: false, message: 'Token y nueva contraseña son requeridos' });
    }
    if (nueva_contrasena.length < 6) {
      return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const [rows] = await db.query(
      'SELECT id, reset_token_expiration FROM members WHERE reset_token = ?',
      [token]
    );
    if (rows.length === 0) {
      return res.status(400).json({ success: false, message: 'Token inválido' });
    }
    if (new Date() > new Date(rows[0].reset_token_expiration)) {
      return res.status(400).json({ success: false, message: 'Token expirado' });
    }

    const hash = await bcrypt.hash(nueva_contrasena, 10);
    await db.query(
      'UPDATE members SET password = ?, reset_token = NULL, reset_token_expiration = NULL WHERE id = ?',
      [hash, rows[0].id]
    );
    res.json({ success: true, message: 'Tu contraseña se actualizó con éxito. Ya puedes iniciar sesión con tu nueva contraseña.' });
  } catch (error) {
    console.error('❌ Error al resetear contraseña:', error);
    res.status(500).json({ success: false, message: 'Error del servidor' });
  }
});

module.exports = router;
