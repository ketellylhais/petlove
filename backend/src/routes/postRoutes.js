const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const prisma = require('../lib/prisma');

const router = express.Router();

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const extensao = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extensao}`);
  },
});

const upload = multer({ storage });

// GET /api/postagens - Lista todas as postagens para o Feed
router.get('/', async (req, res) => {
  try {
    const postagens = await prisma.postagem.findMany({
      include: {
        pet: {
          include: { usuario: { select: { id: true, nome: true } } },
        },
        curtidas: true,
        comentarios: {
          include: { usuario: { select: { id: true, nome: true } } },
          orderBy: { criadoEm: 'asc' },
        },
      },
      orderBy: { criadoEm: 'desc' },
    });

    const formatadas = postagens.map((post) => ({
      id: post.id,
      petNome: post.pet.nome,
      usuarioId: post.pet.usuarioId,
      autorNome: post.pet.usuario.nome,
      legenda: post.legenda || '',
      imagem: post.midiaUrl,
      curtidas: post.curtidas.length,
      curtidasUsuarios: post.curtidas.map((c) => c.usuarioId),
      comentarios: post.comentarios.map((c) => ({
        id: c.id,
        usuarioId: c.usuarioId,
        autor: c.usuario.nome,
        texto: c.texto,
      })),
    }));

    return res.json(formatadas);
  } catch (error) {
    console.error('Erro ao listar postagens:', error);
    return res.status(500).json({ erro: 'Erro ao carregar o feed.' });
  }
});

// POST /api/postagens - Cria nova postagem com foto
router.post('/', upload.single('imagem'), async (req, res) => {
  try {
    const { usuarioId, petNome, legenda } = req.body;
    if (!req.file) {
      return res.status(400).json({ erro: 'Envie uma foto para publicar.' });
    }

    const userIdNum = Number(usuarioId);
    const nomeDoPet = (petNome || 'Meu Pet').trim();

    let pet = await prisma.pet.findFirst({
      where: { usuarioId: userIdNum, nome: nomeDoPet },
    });

    if (!pet) {
      pet = await prisma.pet.create({
        data: {
          nome: nomeDoPet,
          especie: 'Pet',
          usuarioId: userIdNum,
        },
      });
    }

    const midiaUrl = `http://localhost:3001/uploads/${req.file.filename}`;

    const novaPostagem = await prisma.postagem.create({
      data: {
        legenda,
        midiaUrl,
        tipoMidia: 'foto',
        petId: pet.id,
      },
      include: {
        pet: { include: { usuario: { select: { nome: true } } } },
      },
    });

    return res.status(201).json({
      id: novaPostagem.id,
      petNome: novaPostagem.pet.nome,
      usuarioId: userIdNum,
      autorNome: novaPostagem.pet.usuario.nome,
      legenda: novaPostagem.legenda || '',
      imagem: novaPostagem.midiaUrl,
      curtidas: 0,
      curtidasUsuarios: [],
      comentarios: [],
    });
  } catch (error) {
    console.error('Erro ao criar postagem:', error);
    return res.status(500).json({ erro: 'Erro ao salvar publicação.' });
  }
});

// POST /api/postagens/:id/curtir - Alterna ou aplica curtida no banco
router.post('/:id/curtir', async (req, res) => {
  try {
    const postagemId = Number(req.params.id);
    const usuarioId = Number(req.body.usuarioId);
    const apenasCurtir = Boolean(req.body.apenasCurtir);

    const curtidaExistente = await prisma.curtida.findFirst({
      where: { postagemId, usuarioId },
    });

    if (curtidaExistente && !apenasCurtir) {
      await prisma.curtida.delete({ where: { id: curtidaExistente.id } });
    } else if (!curtidaExistente) {
      await prisma.curtida.create({ data: { postagemId, usuarioId } });
    }

    const totalCurtidas = await prisma.curtida.count({ where: { postagemId } });
    const estaCurtido = apenasCurtir ? true : !curtidaExistente;

    return res.json({ curtidas: totalCurtidas, curtido: estaCurtido });
  } catch (error) {
    console.error('Erro ao curtir:', error);
    return res.status(500).json({ erro: 'Erro ao atualizar curtida.' });
  }
});

// POST /api/postagens/:id/comentar - Cria um novo comentário
router.post('/:id/comentar', async (req, res) => {
  try {
    const postagemId = Number(req.params.id);
    const { usuarioId, texto } = req.body;

    if (!texto || !texto.trim()) {
      return res.status(400).json({ erro: 'Escreva um comentário.' });
    }

    const comentario = await prisma.comentario.create({
      data: {
        texto: texto.trim(),
        postagemId,
        usuarioId: Number(usuarioId),
      },
      include: { usuario: { select: { nome: true } } },
    });

    return res.status(201).json({
      id: comentario.id,
      usuarioId: comentario.usuarioId,
      autor: comentario.usuario.nome,
      texto: comentario.texto,
    });
  } catch (error) {
    console.error('Erro ao comentar:', error);
    return res.status(500).json({ erro: 'Erro ao enviar comentário.' });
  }
});

// DELETE /api/postagens/comentarios/:comentarioId - Apaga um comentário
router.delete('/comentarios/:comentarioId', async (req, res) => {
  try {
    const comentarioId = Number(req.params.comentarioId);
    await prisma.comentario.delete({ where: { id: comentarioId } });
    return res.json({ mensagem: 'Comentário removido.' });
  } catch (error) {
    console.error('Erro ao apagar comentário:', error);
    return res.status(500).json({ erro: 'Erro ao apagar comentário.' });
  }
});

module.exports = router;