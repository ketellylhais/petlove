const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors()); // Permite que o React acesse esta API
app.use(express.json());

app.listen(3001, () => {
  console.log('Servidor PetLove rodando na porta 3001');
});