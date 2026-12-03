const express = require('express');
const router = express.Router();
const db = require('../config/db');

const ALERGIAS = { lactosa: 1, gluten: 2, frutos_secos: 3, mariscos: 4 };

// 1. Guardar (o cambiar) la dieta del usuario
router.post('/guardar-dieta', async (req, res) => {
  try {
    const { id_member, id_dieta } = req.body;
    if (!id_member || !id_dieta) return res.status(400).json({ mensaje: 'Faltan datos' });
    await db.query('DELETE FROM usuario_dieta WHERE id_member = ?', [id_member]);
    await db.query('INSERT INTO usuario_dieta (id_member, id_dieta, fecha) VALUES (?, ?, NOW())', [id_member, id_dieta]);
    res.json({ mensaje: 'Dieta guardada exitosamente' });
  } catch (err) {
    console.error('❌ Error al guardar dieta:', err);
    res.status(500).json({ mensaje: 'Error al guardar dieta' });
  }
});

// 2. Verificar si ya tiene dieta
router.post('/verificar-dieta', async (req, res) => {
  try {
    const { id_member } = req.body;
    const [results] = await db.query('SELECT 1 FROM usuario_dieta WHERE id_member = ? LIMIT 1', [id_member]);
    res.json({ tieneDieta: results.length > 0 });
  } catch (err) {
    console.error('❌ Error al verificar dieta:', err);
    res.status(500).json({ tieneDieta: false });
  }
});

// 3. Guardar (o actualizar) datos personales
router.post('/guardar-perfil', async (req, res) => {
  try {
    const { id_member, edad, peso, altura, id_genero } = req.body;
    if (!id_member) return res.status(400).json({ mensaje: 'Faltan datos' });
    await db.query('DELETE FROM perfil_usuario WHERE id_member = ?', [id_member]);
    await db.query(
      `INSERT INTO perfil_usuario (id_member, edad, peso, altura, cuenta_activa, id_genero)
       VALUES (?, ?, ?, ?, 1, ?)`,
      [id_member, edad, peso, altura, id_genero]
    );
    res.json({ mensaje: 'Perfil guardado exitosamente' });
  } catch (err) {
    console.error('❌ Error al guardar perfil:', err);
    res.status(500).json({ mensaje: 'Error al guardar perfil' });
  }
});

// 4. Verificar si ya tiene perfil
router.post('/verificar-perfil', async (req, res) => {
  try {
    const { id_member } = req.body;
    const [results] = await db.query('SELECT id_genero FROM perfil_usuario WHERE id_member = ? LIMIT 1', [id_member]);
    res.json({ tienePerfil: results.length > 0, id_genero: results[0]?.id_genero || null });
  } catch (err) {
    console.error('❌ Error al verificar perfil:', err);
    res.status(500).json({ tienePerfil: false });
  }
});

// 5. Guardar objetivo en plan_alimenticio
router.post('/guardar-plan', async (req, res) => {
  try {
    const { id_member, id_objetivo } = req.body;
    await db.query(
      'INSERT INTO plan_alimenticio (id_member, id_objetivo, fecha_generacion) VALUES (?, ?, NOW())',
      [id_member, id_objetivo]
    );
    res.json({ mensaje: 'Plan alimenticio guardado exitosamente' });
  } catch (err) {
    console.error('❌ Error al guardar plan:', err);
    res.status(500).json({ mensaje: 'Error al guardar plan alimenticio' });
  }
});

// 6. Guardar preferencias de rutina (y la alergia para filtrar recetas)
router.post('/guardar-rutina', async (req, res) => {
  try {
    const { id_member, frecuencia_entreno, duracion_entreno, tipo_ejercicio, alergia } = req.body;
    await db.query(
      `INSERT INTO usuario_rutina_preferencia
       (id_member, frecuencia_entreno, duracion_entreno, tipo_ejercicio, alergia, fecha)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [id_member, frecuencia_entreno, duracion_entreno, tipo_ejercicio, alergia]
    );

    await db.query('DELETE FROM usuario_alergia WHERE id_member = ?', [id_member]);
    const id_alergia = ALERGIAS[(alergia || '').toLowerCase()];
    if (id_alergia) {
      await db.query('INSERT INTO usuario_alergia (id_member, id_alergia) VALUES (?, ?)', [id_member, id_alergia]);
    }

    res.json({ mensaje: 'Rutina guardada exitosamente' });
  } catch (err) {
    console.error('❌ Error al guardar rutina:', err);
    res.status(500).json({ mensaje: 'Error al guardar rutina' });
  }
});

// 7. Actualizar campo 'nuevo' en members
router.post('/actualizar-nuevo', async (req, res) => {
  try {
    await db.query('UPDATE members SET nuevo = 1 WHERE id = ?', [req.body.id_member]);
    res.json({ mensaje: 'Campo nuevo actualizado exitosamente' });
  } catch (err) {
    res.status(500).json({ mensaje: 'Error al actualizar campo nuevo' });
  }
});

// 8. Verificar si ya tiene rutina generada en los últimos 7 días
router.post('/verificar-rutina-generada', async (req, res) => {
  try {
    const { id_member } = req.body;
    const [results] = await db.query(`
      SELECT 1 FROM rutina_entrenamiento
      WHERE id_member = ? AND fecha_generacion >= NOW() - INTERVAL 7 DAY
      LIMIT 1
    `, [id_member]);
    res.json({ rutinaGenerada: results.length > 0 });
  } catch (err) {
    console.error('❌ Error al verificar rutina:', err);
    res.status(500).json({ rutinaGenerada: false });
  }
});

module.exports = router;
