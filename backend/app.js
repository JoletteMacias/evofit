const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Ruta para comprobar que el servidor está vivo
app.get('/api', (req, res) => {
  res.json({ ok: true, app: 'EvoFit API' });
});

// Rutas
app.use('/api/usuarios', require('./routes/usuario'));
app.use('/api', require('./routes/formularios'));
app.use('/api/rutinas', require('./routes/rutinas'));
app.use('/api/progreso', require('./routes/progreso'));
app.use('/api/recetas', require('./routes/recetas'));
app.use('/recetas', require('./routes/recetas')); // ruta antigua, por compatibilidad

// Imágenes de las recetas
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// (Opcional) Si copias la app compilada (carpeta www del frontend) a "public",
// este mismo servidor la publica y todo queda en una sola dirección.
const publicDir = path.join(__dirname, 'public');
app.use(express.static(publicDir));
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
  res.sendFile(path.join(publicDir, 'index.html'), err => err && next());
});

// alwaysdata (y otros hostings) indican la IP y el puerto en variables de entorno
const PORT = process.env.ALWAYSDATA_HTTPD_PORT || process.env.PORT || 3000;
const HOST = process.env.ALWAYSDATA_HTTPD_IP || process.env.IP || undefined;
app.listen(PORT, HOST, () => {
  console.log(`EvoFit API corriendo en ${HOST || 'localhost'}:${PORT}`);
});
