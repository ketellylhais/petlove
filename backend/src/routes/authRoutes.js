const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'petlove_chave_secreta_2026';

// POST /api/auth/cadastro
router.post('/cadastro', async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Preencha nome, e-mail e senha.' });
    }

    const usuarioExistente = await prisma.usuario.findUnique({ where: { email } });
    if (usuarioExistente) {
      return res.status(400).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const novoUsuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        senha: senhaHash,
      },
    });

    const token = jwt.sign({ id: novoUsuario.id }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      token,
      usuario: {
        id: novoUsuario.id,
        nome: novoUsuario.nome,
        email: novoUsuario.email,
        arroba: `@${novoUsuario.nome.toLowerCase().replace(/\s+/g, '')}`,
      },
    });
  } catch (error) {
    console.error('Erro no cadastro:', error);
    return res.status(500).json({ erro: 'Erro interno ao cadastrar usuário.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const token = jwt.sign({ id: usuario.id }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        arroba: `@${usuario.nome.toLowerCase().replace(/\s+/g, '')}`,
      },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ erro: 'Erro interno ao fazer login.' });
  }
});

// POST /api/auth/redefinir-senha
router.post('/redefinir-senha', async (req, res) => {
  try {
    const { email, novaSenha } = req.body;
    if (!email || !novaSenha) {
      return res.status(400).json({ erro: 'Informe o e-mail e a nova senha.' });
    }

    const usuario = await prisma.usuario.findUnique({ where: { email } });
    if (!usuario) {
      return res.status(404).json({ erro: 'Nenhuma conta encontrada com este e-mail.' });
    }

    const senhaHash = await bcrypt.hash(novaSenha, 10);
    await prisma.usuario.update({
      where: { email },
      data: { senha: senhaHash },
    });

    return res.json({ mensagem: 'Senha redefinida com sucesso!' });
  } catch (error) {
    console.error('Erro ao redefinir senha:', error);
    return res.status(500).json({ erro: 'Erro interno ao redefinir senha.' });
  }
});

// DELETE /api/auth/usuario/:id
router.delete('/usuario/:id', async (req, res) => {
  try {
    const usuarioId = Number(req.params.id);

    // Remove curtidas, comentários, postagens e pets vinculados antes de apagar o usuário
    await prisma.curtida.deleteMany({ where: { usuarioId } });
    await prisma.comentario.deleteMany({ where: { usuarioId } });

    const pets = await prisma.pet.findMany({ where: { usuarioId } });
    const petIds = pets.map((p) => p.id);

    if (petIds.length > 0) {
      await prisma.curtida.deleteMany({ where: { postagem: { petId: { in: petIds } } } });
      await prisma.comentario.deleteMany({ where: { postagem: { petId: { in: petIds } } } });
      await prisma.postagem.deleteMany({ where: { petId: { in: petIds } } });
      await prisma.pet.deleteMany({ where: { usuarioId } });
    }

    await prisma.usuario.delete({ where: { id: usuarioId } });
    return res.json({ mensagem: 'Conta excluída permanentemente.' });
  } catch (error) {
    console.error('Erro ao excluir conta:', error);
    return res.status(500).json({ erro: 'Erro ao excluir conta.' });
  }
});

// GET /api/auth/usuarios - Lista usuários reais cadastrados
router.get('/usuarios', async (req, res) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      select: {
        id: true,
        nome: true,
        pets: { select: { id: true, nome: true, especie: true } },
      },
      orderBy: { id: 'desc' },
    });

    const formatados = usuarios.map((u) => ({
      id: u.id,
      nome: u.nome,
      arroba: `@${u.nome.toLowerCase().replace(/\s+/g, '')}`,
      pets: u.pets,
    }));

    return res.json(formatados);
  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    return res.status(500).json({ erro: 'Erro ao buscar usuários.' });
  }
});

// DELETE /api/auth/usuario/:id - Exclui conta e todos os vínculos
router.delete('/usuario/:id', async (req, res) => {
  try {
    const usuarioId = Number(req.params.id);

    await prisma.curtida.deleteMany({ where: { usuarioId } });
    await prisma.comentario.deleteMany({ where: { usuarioId } });

    const pets = await prisma.pet.findMany({ where: { usuarioId } });
    const petIds = pets.map((p) => p.id);

    if (petIds.length > 0) {
      const postagens = await prisma.postagem.findMany({
        where: { petId: { in: petIds } },
      });
      const postagemIds = postagens.map((p) => p.id);

      if (postagemIds.length > 0) {
        await prisma.curtida.deleteMany({
          where: { postagemId: { in: postagemIds } },
        });
        await prisma.comentario.deleteMany({
          where: { postagemId: { in: postagemIds } },
        });
        await prisma.postagem.deleteMany({
          where: { id: { in: postagemIds } },
        });
      }

      await prisma.pet.deleteMany({ where: { usuarioId } });
    }

    await prisma.usuario.delete({ where: { id: usuarioId } });
    return res.json({ mensagem: 'Conta excluída permanentemente.' });
  } catch (error) {
    console.error('Erro ao excluir conta:', error);
    return res.status(500).json({ erro: 'Erro ao excluir conta.' });
  }
});

module.exports = router;