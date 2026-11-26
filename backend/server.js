require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./src/routes/authRoutes');
const postRoutes = require('./src/routes/postRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Libera acesso público às fotos salvas na pasta uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rotas da API
app.get('/api/status', (req, res) => {
  res.json({ status: 'API PetLove rodando!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/postagens', postRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor PetLove rodando em http://localhost:${PORT}`);
});