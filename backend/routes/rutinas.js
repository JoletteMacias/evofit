const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Rutina de esta semana para un grupo muscular
router.get('/actual', async (req, res) => {
  const { id_member, id_grupo } = req.query;

  try {
    const [rutinas] = await db.query(`
      SELECT id_rutina
      FROM rutina_entrenamiento
      WHERE id_member = ? AND id_grupo = ?
        AND YEARWEEK(fecha_generacion, 1) = YEARWEEK(NOW(), 1)
      ORDER BY id_rutina DESC
      LIMIT 1
    `, [id_member, id_grupo]);

    if (rutinas.length === 0) return res.json({ existe: false });

    const id_rutina = rutinas[0].id_rutina;
    const [ejercicios] = await db.query(`
      SELECT e.id_ejercicio, e.nombre, e.descripcion, e.series, e.repeticiones,
             e.duracion, e.nivel, e.instrucciones, e.errores_comunes
      FROM ejercicio_asignado ea
      JOIN ejercicio e ON ea.id_ejercicio = e.id_ejercicio
      WHERE ea.id_rutina = ?
      ORDER BY ea.id_asignado
    `, [id_rutina]);

    res.json({ existe: true, id_rutina, ejercicios });
  } catch (error) {
    console.error('❌ Error al obtener rutina actual:', error);
    res.status(500).json({ mensaje: 'Error al obtener rutina actual' });
  }
});

// Últimas preferencias del usuario
router.get('/preferencias/:id_member', async (req, res) => {
  try {
    const [preferencias] = await db.query(`
      SELECT * FROM usuario_rutina_preferencia
      WHERE id_member = ?
      ORDER BY fecha DESC, id_preferencia DESC
      LIMIT 1
    `, [req.params.id_member]);

    if (preferencias.length === 0) {
      return res.json({ existe: false, mensaje: 'No se encontraron preferencias del usuario.' });
    }
    res.json({ existe: true, ...preferencias[0] });
  } catch (error) {
    console.error('❌ Error al obtener preferencias:', error);
    res.status(500).json({ mensaje: 'Error al obtener preferencias' });
  }
});

// Genera la rutina de un grupo muscular según duración y tipo de ejercicio
router.post('/generar-rutina', async (req, res) => {
  const { id_member, duracion_entreno, tipo_ejercicio, id_grupo } = req.body;
  const id_genero = Number(req.body.id_genero) || 3;

  try {
    const minutos = parseInt(duracion_entreno) || 45;
    const tipo = parseInt(tipo_ejercicio) || 2;
    if (!id_member || !id_grupo) {
      return res.status(400).json({ mensaje: 'Faltan datos en las preferencias. Por favor completa el formulario.' });
    }

    // Primero los del tipo elegido; si faltan se completa con otros del mismo grupo.
    // "Mixto" (3) toma cardio, pesas y funcional por igual.
    const [disponibles] = await db.query(`
      SELECT * FROM ejercicio
      WHERE id_grupo = ? AND (id_genero = ? OR id_genero = 3)
      ORDER BY CASE WHEN ? = 3 OR id_tipo_ejercicio = ? THEN 0 ELSE 1 END, RAND()
    `, [id_grupo, id_genero, tipo, tipo]);

    if (disponibles.length === 0) {
      return res.status(400).json({ mensaje: 'No hay ejercicios disponibles para este grupo.' });
    }

    let rango = [4, 5];
    if (minutos > 90) rango = [10, 12];
    else if (minutos > 60) rango = [8, 10];
    else if (minutos > 45) rango = [7, 8];
    else if (minutos > 30) rango = [6, 7];

    const cantidad = Math.min(
      Math.floor(Math.random() * (rango[1] - rango[0] + 1)) + rango[0],
      disponibles.length
    );
    const seleccionados = disponibles.slice(0, cantidad);

    const [result] = await db.query(
      'INSERT INTO rutina_entrenamiento (id_member, id_grupo, fecha_generacion) VALUES (?, ?, NOW())',
      [id_member, id_grupo]
    );
    const id_rutina = result.insertId;

    for (const e of seleccionados) {
      await db.query(
        'INSERT INTO ejercicio_asignado (id_rutina, id_ejercicio, completado) VALUES (?, ?, 0)',
        [id_rutina, e.id_ejercicio]
      );
    }

    res.json({
      mensaje: 'Rutina generada exitosamente',
      id_rutina,
      tiempo_solicitado: minutos,
      ejercicios: seleccionados.length,
      ejercicios_detalle: seleccionados.map(e => ({ nombre: e.nombre, duracion: e.duracion }))
    });
  } catch (error) {
    console.error('❌ Error al generar rutina:', error);
    res.status(500).json({ mensaje: 'Error al generar rutina' });
  }
});

module.exports = router;
