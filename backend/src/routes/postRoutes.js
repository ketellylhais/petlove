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
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});
const upload = multer({ storage });

// GET /api/postagens
router.get('/', async (req, res) => {
  try {
    const postagens = await prisma.postagem.findMany({
      include: {
        pet: {
          include: { usuario: { select: { id: true, nome: true } } },
        },
        curtidas: true,
        salvos: true,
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
      salvosUsuarios: post.salvos.map((s) => s.usuarioId),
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

// POST /api/postagens
router.post('/', upload.single('imagem'), async (req, res) => {
  try {
    const { usuarioId, petNome, legenda } = req.body;
    if (!req.file) {
      return res.status(400).json({ erro: 'Envie uma foto para publicar.' });
    }

    const userIdNum = Number(usuarioId);
    const nomeDoPet = (petNome || 'Meu Pet').trim();
    const midiaUrl = `http://localhost:3001/uploads/${req.file.filename}`;

    let pet = await prisma.pet.findFirst({
      where: { usuarioId: userIdNum, nome: nomeDoPet },
    });

    if (!pet) {
      pet = await prisma.pet.create({
        data: {
          nome: nomeDoPet,
          especie: 'Pet',
          foto: midiaUrl,
          usuarioId: userIdNum,
        },
      });
    }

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
      salvosUsuarios: [],
      comentarios: [],
    });
  } catch (error) {
    console.error('Erro ao criar postagem:', error);
    return res.status(500).json({ erro: 'Erro ao salvar publicação.' });
  }
});

// DELETE /api/postagens/:id - Apaga uma publicação do banco e a foto do servidor
router.delete('/:id', async (req, res) => {
  try {
    const postagemId = Number(req.params.id);
    const usuarioId = Number(req.body.usuarioId);

    const postagem = await prisma.postagem.findUnique({
      where: { id: postagemId },
      include: { pet: true },
    });

    if (!postagem) {
      return res.status(404).json({ erro: 'Publicação não encontrada.' });
    }

    if (usuarioId && postagem.pet.usuarioId !== usuarioId) {
      return res.status(403).json({ erro: 'Você só pode apagar suas próprias publicações.' });
    }

    if (postagem.midiaUrl) {
      const nomeArquivo = path.basename(postagem.midiaUrl);
      const caminhoArquivo = path.join(uploadDir, nomeArquivo);
      if (fs.existsSync(caminhoArquivo)) {
        fs.unlinkSync(caminhoArquivo);
      }
    }

    await prisma.postagem.delete({ where: { id: postagemId } });
    return res.json({ mensagem: 'Publicação excluída com sucesso.' });
  } catch (error) {
    console.error('Erro ao apagar publicação:', error);
    return res.status(500).json({ erro: 'Erro ao apagar publicação.' });
  }
});

// POST /api/postagens/:id/curtir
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

      const post = await prisma.postagem.findUnique({
        where: { id: postagemId },
        include: { pet: true },
      });

      if (post && post.pet.usuarioId !== usuarioId) {
        await prisma.notificacao.create({
          data: {
            tipo: 'curtida',
            texto: `curtiu a foto de ${post.pet.nome}.`,
            miniatura: post.midiaUrl,
            destinoId: post.pet.usuarioId,
            origemId: usuarioId,
          },
        });
      }
    }

    const totalCurtidas = await prisma.curtida.count({ where: { postagemId } });
    const estaCurtido = apenasCurtir ? true : !curtidaExistente;

    return res.json({ curtidas: totalCurtidas, curtido: estaCurtido });
  } catch (error) {
    console.error('Erro ao curtir:', error);
    return res.status(500).json({ erro: 'Erro ao atualizar curtida.' });
  }
});

// POST /api/postagens/:id/salvar
router.post('/:id/salvar', async (req, res) => {
  try {
    const postagemId = Number(req.params.id);
    const usuarioId = Number(req.body.usuarioId);

    const existente = await prisma.salvo.findFirst({
      where: { postagemId, usuarioId },
    });

    if (existente) {
      await prisma.salvo.delete({ where: { id: existente.id } });
      return res.json({ salvo: false });
    }

    await prisma.salvo.create({ data: { postagemId, usuarioId } });
    return res.json({ salvo: true });
  } catch (error) {
    console.error('Erro ao salvar publicação:', error);
    return res.status(500).json({ erro: 'Erro ao salvar publicação.' });
  }
});

// POST /api/postagens/:id/comentar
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
      include: {
        usuario: { select: { nome: true } },
        postagem: { include: { pet: true } },
      },
    });

    if (comentario.postagem.pet.usuarioId !== Number(usuarioId)) {
      await prisma.notificacao.create({
        data: {
          tipo: 'curtida',
          texto: `comentou na foto de ${comentario.postagem.pet.nome}: "${texto.trim()}"`,
          miniatura: comentario.postagem.midiaUrl,
          destinoId: comentario.postagem.pet.usuarioId,
          origemId: Number(usuarioId),
        },
      });
    }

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

// DELETE /api/postagens/comentarios/:comentarioId
router.delete('/comentarios/:comentarioId', async (req, res) => {
  try {
    await prisma.comentario.delete({ where: { id: Number(req.params.comentarioId) } });
    return res.json({ mensagem: 'Comentário removido.' });
  } catch (error) {
    console.error('Erro ao apagar comentário:', error);
    return res.status(500).json({ erro: 'Erro ao apagar comentário.' });
  }
});

module.exports = router;