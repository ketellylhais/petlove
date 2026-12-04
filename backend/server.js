require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./src/routes/authRoutes');
const postRoutes = require('./src/routes/postRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use('/uploads', express.static(uploadsDir));

app.get('/', (req, res) => {
  res.json({ status: 'API PetLove online!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/postagens', postRoutes);

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor PetLove rodando na porta ${PORT}`);
});

server.on('error', (err) => {
  console.error('Erro ao iniciar servidor:', err);
});