// utils/mailer.js
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.CORREO_USER,
    pass: process.env.CORREO_PASS // "Contraseña de aplicación" de Google
  }
});

const enviarCorreoReset = async (email, token) => {
  const base = (process.env.FRONTEND_URL || 'http://localhost:8100').replace(/\/$/, '');
  const resetLink = `${base}/reset-password?token=${token}`;

  const info = await transporter.sendMail({
    from: `"EvoFit" <${process.env.CORREO_USER}>`,
    to: email,
    subject: 'EvoFit - Recuperación de contraseña',
    html: `
      <h2 style="color:#d00006">EvoFit</h2>
      <p>Hola, has solicitado recuperar tu contraseña.</p>
      <p>Haz clic en el siguiente enlace para restablecerla:</p>
      <a href="${resetLink}">${resetLink}</a>
      <p>Este enlace expirará en 1 hora.</p>
    `
  });
  console.log('📬 Correo enviado:', info.response);
};

module.exports = { enviarCorreoReset };
