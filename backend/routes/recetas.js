const express = require('express');
const router = express.Router();
const db = require('../config/db');

const DIAS = 28; // 4 semanas de plan

// Plan de 28 días (desayuno, comida y cena) según dieta y alergias del usuario
router.get('/personalizadas', async (req, res) => {
  try {
    const id_member = parseInt(req.query.id_member);
    if (!id_member) {
      return res.status(400).json({ error: 'Falta el ID de usuario.' });
    }

    const [alergias] = await db.query('SELECT id_alergia FROM usuario_alergia WHERE id_member = ?', [id_member]);
    const excluidas = alergias.length ? alergias.map(a => a.id_alergia) : [-1];

    const [dieta] = await db.query(
      'SELECT id_dieta FROM usuario_dieta WHERE id_member = ? ORDER BY fecha DESC LIMIT 1',
      [id_member]
    );
    const id_dieta = dieta[0]?.id_dieta;
    let filtroDieta = '';
    if (id_dieta === 1) filtroDieta = 'AND apto_vegano = 1';
    if (id_dieta === 2) filtroDieta = 'AND apto_vegetariano = 1';

    const [recetas] = await db.query(`
      SELECT id_comida, nombre_plato, ingredientes, instrucciones, imagen, calorias, id_tipo_comida
      FROM comida
      WHERE id_comida NOT IN (SELECT id_comida FROM comida_alergia WHERE id_alergia IN (?))
      ${filtroDieta}
      ORDER BY RAND(?)
    `, [excluidas, id_member]); // RAND(id) = mismo orden siempre para ese usuario

    const base = (process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const porTipo = t => recetas.filter(r => r.id_tipo_comida === t);
    const desayunos = porTipo(1), comidas = porTipo(2), cenas = porTipo(3);
    const tomar = (lista, dia) => (lista.length ? formatear(lista[dia % lista.length], base) : null);

    const plan = [];
    for (let dia = 0; dia < DIAS; dia++) {
      plan.push({
        desayuno: tomar(desayunos, dia),
        comida: tomar(comidas, dia),
        cena: tomar(cenas, dia)
      });
    }

    res.json({ recetas: plan });
  } catch (error) {
    console.error('❌ Error en /recetas:', error.message);
    res.status(500).json({ error: 'Error al obtener recetas.' });
  }
});

function formatear(c, base) {
  return {
    id: c.id_comida,
    titulo: c.nombre_plato,
    instrucciones: (c.instrucciones || '').split('. ').map(i => i.trim()).filter(Boolean),
    ingredientes: (c.ingredientes || '').split(',').map(i => i.trim()).filter(Boolean),
    kcal: c.calorias,
    icon: `${base}/uploads/${c.imagen}`,
    check: false
  };
}

module.exports = router;
