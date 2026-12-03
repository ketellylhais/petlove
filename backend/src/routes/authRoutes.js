const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const prisma = require('../lib/prisma');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'petlove_chave_secreta_2026';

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

function formatarUsuario(u) {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    arroba: `@${u.nome.toLowerCase().replace(/\s+/g, '')}`,
    bio: u.bio || '',
    localizacao: u.localizacao || '',
    avatar: u.avatar || null,
  };
}

// POST /api/auth/cadastro
router.post('/cadastro', async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Preencha nome, e-mail e senha.' });
    }

    const existente = await prisma.usuario.findUnique({ where: { email } });
    if (existente) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const novo = await prisma.usuario.create({
      data: { nome, email, senha: senhaHash },
    });

    const token = jwt.sign({ id: novo.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({ token, usuario: formatarUsuario(novo) });
  } catch (error) {
    console.error('Erro no cadastro:', error);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const token = jwt.sign({ id: usuario.id }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({ token, usuario: formatarUsuario(usuario) });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ erro: 'Erro interno ao entrar.' });
  }
});

// PUT /api/auth/usuario/:id - Atualiza perfil e avatar no banco
router.put('/usuario/:id', upload.single('avatar'), async (req, res) => {
  try {
    const usuarioId = Number(req.params.id);
    const { nome, bio, localizacao } = req.body;

    const dadosAtualizacao = {};
    if (nome) dadosAtualizacao.nome = nome.trim();
    if (bio !== undefined) dadosAtualizacao.bio = bio;
    if (localizacao !== undefined) dadosAtualizacao.localizacao = localizacao;
    if (req.file) {
      dadosAtualizacao.avatar = `http://localhost:3001/uploads/${req.file.filename}`;
    }

    const atualizado = await prisma.usuario.update({
      where: { id: usuarioId },
      data: dadosAtualizacao,
    });

    return res.json({ usuario: formatarUsuario(atualizado) });
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    return res.status(500).json({ erro: 'Erro ao salvar perfil.' });
  }
});

// POST /api/auth/alterar-senha - Exige senha atual antes de alterar
router.post('/alterar-senha', async (req, res) => {
  try {
    const { usuarioId, senhaAtual, novaSenha } = req.body;
    if (!senhaAtual || !novaSenha || novaSenha.length < 4) {
      return res.status(400).json({ erro: 'Informe a senha atual e uma nova senha válida.' });
    }

    const usuario = await prisma.usuario.findUnique({ where: { id: Number(usuarioId) } });
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }

    const confere = await bcrypt.compare(senhaAtual, usuario.senha);
    if (!confere) {
      return res.status(401).json({ erro: 'A senha atual está incorreta.' });
    }

    const senhaHash = await bcrypt.hash(novaSenha, 10);
    await prisma.usuario.update({
      where: { id: usuario.id },
      data: { senha: senhaHash },
    });

    return res.json({ mensagem: 'Senha alterada com sucesso!' });
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    return res.status(500).json({ erro: 'Erro interno ao alterar senha.' });
  }
});

// GET /api/auth/usuarios - Lista usuários cadastrados
router.get('/usuarios', async (req, res) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      include: {
        pets: true,
        _count: { select: { seguidores: true, seguindo: true } },
      },
      orderBy: { id: 'desc' },
    });

    return res.json(
      usuarios.map((u) => ({
        ...formatarUsuario(u),
        pets: u.pets,
        seguidoresCount: u._count.seguidores,
        seguindoCount: u._count.seguindo,
      }))
    );
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    return res.status(500).json({ erro: 'Erro ao buscar usuários.' });
  }
});

// GET /api/auth/usuario/:id/dados-sociais - Pets, seguidores, seguindo e notificações
router.get('/usuario/:id/dados-sociais', async (req, res) => {
  try {
    const usuarioId = Number(req.params.id);

    const [pets, seguindo, seguidoresCount, notificacoes] = await Promise.all([
      prisma.pet.findMany({ where: { usuarioId } }),
      prisma.seguidor.findMany({ where: { seguidorId: usuarioId } }),
      prisma.seguidor.count({ where: { seguidoId: usuarioId } }),
      prisma.notificacao.findMany({
        where: { destinoId: usuarioId },
        include: { origem: { select: { id: true, nome: true, avatar: true } } },
        orderBy: { criadoEm: 'desc' },
      }),
    ]);

    return res.json({
      pets,
      seguindoIds: seguindo.map((s) => s.seguidoId),
      seguidoresCount,
      notificacoes: notificacoes.map((n) => ({
        id: n.id,
        tipo: n.tipo,
        usuarioId: n.origem.id,
        nome: `${n.origem.nome} (@${n.origem.nome.toLowerCase().replace(/\s+/g, '')})`,
        avatar: n.origem.avatar,
        texto: n.texto,
        miniatura: n.miniatura,
        lida: n.lida,
        tempo: new Date(n.criadoEm).toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      })),
    });
  } catch (error) {
    console.error('Erro ao carregar dados sociais:', error);
    return res.status(500).json({ erro: 'Erro ao carregar dados do usuário.' });
  }
});

// POST /api/auth/pets - Cadastra pet com foto no banco
router.post('/pets', upload.single('foto'), async (req, res) => {
  try {
    const { usuarioId, nome, especie } = req.body;
    const fotoUrl = req.file ? `http://localhost:3001/uploads/${req.file.filename}` : null;

    const pet = await prisma.pet.create({
      data: {
        nome: nome.trim(),
        especie: especie || 'Pet',
        foto: fotoUrl,
        usuarioId: Number(usuarioId),
      },
    });

    return res.status(201).json(pet);
  } catch (error) {
    console.error('Erro ao cadastrar pet:', error);
    return res.status(500).json({ erro: 'Erro ao cadastrar pet.' });
  }
});

// DELETE /api/auth/pets/:id
router.delete('/pets/:id', async (req, res) => {
  try {
    await prisma.pet.delete({ where: { id: Number(req.params.id) } });
    return res.json({ mensagem: 'Pet removido.' });
  } catch (error) {
    console.error('Erro ao remover pet:', error);
    return res.status(500).json({ erro: 'Erro ao remover pet.' });
  }
});

// POST /api/auth/seguir - Alterna seguir/deixar de seguir e cria notificação
router.post('/seguir', async (req, res) => {
  try {
    const seguidorId = Number(req.body.seguidorId);
    const seguidoId = Number(req.body.seguidoId);

    const existente = await prisma.seguidor.findFirst({
      where: { seguidorId, seguidoId },
    });

    if (existente) {
      await prisma.seguidor.delete({ where: { id: existente.id } });
      return res.json({ seguindo: false });
    }

    await prisma.seguidor.create({ data: { seguidorId, seguidoId } });

    if (seguidorId !== seguidoId) {
      await prisma.notificacao.create({
        data: {
          tipo: 'seguidor',
          texto: 'começou a seguir vocês.',
          destinoId: seguidoId,
          origemId: seguidorId,
        },
      });
    }

    return res.json({ seguindo: true });
  } catch (error) {
    console.error('Erro ao seguir:', error);
    return res.status(500).json({ erro: 'Erro ao atualizar seguidor.' });
  }
});

// POST /api/auth/notificacoes/:usuarioId/ler-todas
router.post('/notificacoes/:usuarioId/ler-todas', async (req, res) => {
  try {
    await prisma.notificacao.updateMany({
      where: { destinoId: Number(req.params.usuarioId) },
      data: { lida: true },
    });
    return res.json({ ok: true });
  } catch (error) {
    console.error('Erro ao marcar lidas:', error);
    return res.status(500).json({ erro: 'Erro ao atualizar notificações.' });
  }
});

// DELETE /api/auth/usuario/:id
router.delete('/usuario/:id', async (req, res) => {
  try {
    await prisma.usuario.delete({ where: { id: Number(req.params.id) } });
    return res.json({ mensagem: 'Conta excluída permanentemente.' });
  } catch (error) {
    console.error('Erro ao excluir conta:', error);
    return res.status(500).json({ erro: 'Erro ao excluir conta.' });
  }
});

module.exports = router;