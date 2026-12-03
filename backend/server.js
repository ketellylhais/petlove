require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./src/routes/authRoutes');
const postRoutes = require('./src/routes/postRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/postagens', postRoutes);

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor PetLove rodando em http://localhost:${PORT}`);
});

server.on('error', (err) => {
  console.error('Erro ao iniciar servidor:', err);
});