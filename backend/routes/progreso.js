const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { DateTime } = require('luxon');

// Todas las fechas de progreso se guardan ya en hora de México,
// así que se comparan directo sin CONVERT_TZ.
const ahoraMx = () => DateTime.now().setZone('America/Mexico_City');

// ✅ Marcar rutina como completada
router.post('/marcar-completada', async (req, res) => {
  const { id_member, id_rutina, id_grupo } = req.body;

  try {
    const ahora = ahoraMx();
    const fecha = ahora.toFormat('yyyy-LL-dd HH:mm:ss');
    const dia = ahora.weekday; // 1 = lunes ... 7 = domingo

    const [existe] = await db.query(
      'SELECT id_progreso FROM usuario_rutina_progreso WHERE id_member = ? AND id_rutina = ? AND DATE(fecha) = ?',
      [id_member, id_rutina, ahora.toFormat('yyyy-LL-dd')]
    );

    if (existe.length > 0) {
      await db.query(
        'UPDATE usuario_rutina_progreso SET completada = 1, id_grupo = ?, fecha = ?, dia = ? WHERE id_progreso = ?',
        [id_grupo, fecha, dia, existe[0].id_progreso]
      );
    } else {
      await db.query(
        `INSERT INTO usuario_rutina_progreso (id_member, id_rutina, id_grupo, fecha, completada, dia)
         VALUES (?, ?, ?, ?, 1, ?)`,
        [id_member, id_rutina, id_grupo, fecha, dia]
      );
    }

    res.json({ ok: true });
  } catch (error) {
    console.error('❌ Error al marcar como completada:', error);
    res.status(500).json({ error: 'Error al guardar progreso' });
  }
});

// ✅ Progreso de la semana actual (lunes a domingo, hora de México)
router.get('/progreso-semanal/:id_member', async (req, res) => {
  try {
    const hoy = ahoraMx().toFormat('yyyy-LL-dd');
    const [rows] = await db.query(`
      SELECT dia, id_grupo, completada
      FROM usuario_rutina_progreso
      WHERE id_member = ? AND completada = 1
        AND YEARWEEK(fecha, 1) = YEARWEEK(?, 1)
    `, [req.params.id_member, hoy]);

    res.json({ progreso: rows });
  } catch (error) {
    console.error('❌ Error al consultar progreso semanal:', error);
    res.status(500).json({ error: 'Error al consultar progreso semanal' });
  }
});

// ✅ ¿Ya completó hoy este grupo?
router.get('/hoy/:id_member/:id_grupo', async (req, res) => {
  try {
    const hoy = ahoraMx().toFormat('yyyy-LL-dd');
    const [rows] = await db.query(`
      SELECT completada FROM usuario_rutina_progreso
      WHERE id_member = ? AND id_grupo = ? AND DATE(fecha) = ? AND completada = 1
      LIMIT 1
    `, [req.params.id_member, req.params.id_grupo, hoy]);

    res.json({ completada: rows.length > 0 });
  } catch (error) {
    console.error('❌ Error al consultar rutina de hoy:', error);
    res.status(500).json({ error: 'Error al consultar rutina de hoy' });
  }
});

// ✅ Total histórico de rutinas completadas (para el nivel)
router.get('/contar-completadas/:id_member', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT COUNT(*) AS total FROM usuario_rutina_progreso WHERE id_member = ? AND completada = 1',
      [req.params.id_member]
    );
    res.json({ total: rows[0].total });
  } catch (err) {
    console.error('❌ Error al contar completadas:', err);
    res.status(500).json({ mensaje: 'Error al contar rutinas completadas' });
  }
});

module.exports = router;
