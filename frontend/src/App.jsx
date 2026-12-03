import { useState, useEffect, useCallback } from 'react';
import { API_URL } from './services/api';
import './pages/AppPages.css';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Feed from './pages/Feed';
import Perfil from './pages/Perfil';
import PerfilPublico from './pages/PerfilPublico';
import CriarPublicacao from './pages/CriarPublicacao';
import Explorar from './pages/Explorar';
import Interacoes from './pages/Interacoes';
import Configuracoes from './pages/Configuracoes';
import PostModal from './components/PostModal';

export default function App() {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('petlove_usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  const [tela, setTela] = useState(() =>
    localStorage.getItem('petlove_usuario') ? 'feed' : 'login'
  );
  const [meusPets, setMeusPets] = useState([]);
  const [postagens, setPostagens] = useState([]);
  const [seguindoIds, setSeguindoIds] = useState([]);
  const [seguidoresCount, setSeguidoresCount] = useState(0);
  const [atividades, setAtividades] = useState([]);
  const [postAbertoId, setPostAbertoId] = useState(null);
  const [perfilVisitado, setPerfilVisitado] = useState(null);

  const carregarTudo = useCallback(async (userId) => {
    try {
      const resPosts = await fetch(`${API_URL}/postagens`);
      if (resPosts.ok) {
        setPostagens(await resPosts.json());
      }

      if (userId) {
        const resSocial = await fetch(`${API_URL}/auth/usuario/${userId}/dados-sociais`);
        if (resSocial.ok) {
          const dados = await resSocial.json();
          setMeusPets(dados.pets || []);
          setSeguindoIds(dados.seguindoIds || []);
          setSeguidoresCount(dados.seguidoresCount || 0);
          setAtividades(dados.notificacoes || []);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  }, []);

  useEffect(() => {
    carregarTudo(usuario?.id);
  }, [usuario?.id, carregarTudo]);

  async function abrirPerfilUsuario(alvo) {
    const alvoId = typeof alvo === 'object' ? alvo?.id : Number(alvo);
    if (!alvoId || alvoId === usuario?.id) {
      setPerfilVisitado(null);
      setPostAbertoId(null);
      setTela('perfil');
      return;
    }

    if (typeof alvo === 'object' && alvo.nome) {
      setPostAbertoId(null);
      setPerfilVisitado(alvo);
      setTela('perfil-publico');
      return;
    }

    try {
      const resposta = await fetch(`${API_URL}/auth/usuarios`);
      if (resposta.ok) {
        const lista = await resposta.json();
        const encontrado = lista.find((u) => u.id === alvoId);
        if (encontrado) {
          setPostAbertoId(null);
          setPerfilVisitado(encontrado);
          setTela('perfil-publico');
        }
      }
    } catch (error) {
      console.error('Erro ao abrir perfil:', error);
    }
  }

  function autenticarUsuario(dadosUsuario, token) {
    localStorage.setItem('petlove_usuario', JSON.stringify(dadosUsuario));
    localStorage.setItem('petlove_token', token);
    setUsuario(dadosUsuario);
    setTela('feed');
  }

  function sairDaConta() {
    localStorage.removeItem('petlove_usuario');
    localStorage.removeItem('petlove_token');
    setUsuario(null);
    setPostAbertoId(null);
    setPerfilVisitado(null);
    setTela('login');
  }

  async function excluirContaUsuario() {
    if (!usuario) return;
    try {
      const resposta = await fetch(`${API_URL}/auth/usuario/${usuario.id}`, {
        method: 'DELETE',
      });
      if (resposta.ok) {
        setPostagens((lista) => lista.filter((p) => p.usuarioId !== usuario.id));
        sairDaConta();
      }
    } catch (error) {
      console.error('Erro ao excluir conta:', error);
    }
  }

  async function alternarCurtida(id, apenasCurtir = false) {
    if (!usuario) return;
    try {
      const resposta = await fetch(`${API_URL}/postagens/${id}/curtir`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: usuario.id, apenasCurtir }),
      });

      if (resposta.ok) {
        const { curtidas, curtido } = await resposta.json();
        setPostagens((lista) =>
          lista.map((post) => {
            if (post.id !== id) return post;
            const usuariosAtualizados = curtido
              ? Array.from(new Set([...(post.curtidasUsuarios || []), usuario.id]))
              : (post.curtidasUsuarios || []).filter((uid) => uid !== usuario.id);
            return { ...post, curtidas, curtido, curtidasUsuarios: usuariosAtualizados };
          })
        );
      }
    } catch (error) {
      console.error('Erro ao curtir:', error);
    }
  }

  async function alternarSalvarPost(postId) {
    if (!usuario) return;
    try {
      const resposta = await fetch(`${API_URL}/postagens/${postId}/salvar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: usuario.id }),
      });

      if (resposta.ok) {
        const { salvo } = await resposta.json();
        setPostagens((lista) =>
          lista.map((post) => {
            if (post.id !== postId) return post;
            const salvosAtualizados = salvo
              ? Array.from(new Set([...(post.salvosUsuarios || []), usuario.id]))
              : (post.salvosUsuarios || []).filter((uid) => uid !== usuario.id);
            return { ...post, salvosUsuarios: salvosAtualizados };
          })
        );
      }
    } catch (error) {
      console.error('Erro ao salvar publicação:', error);
    }
  }

  async function enviarComentario(postId, texto) {
    if (!usuario || !texto.trim()) return;
    try {
      const resposta = await fetch(`${API_URL}/postagens/${postId}/comentar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: usuario.id, texto }),
      });
      if (resposta.ok) {
        const novoComentario = await resposta.json();
        setPostagens((lista) =>
          lista.map((post) =>
            post.id === postId
              ? { ...post, comentarios: [...(post.comentarios || []), novoComentario] }
              : post
          )
        );
      }
    } catch (error) {
      console.error('Erro ao comentar:', error);
    }
  }

  async function apagarComentario(postId, comentarioId) {
    try {
      const resposta = await fetch(`${API_URL}/postagens/comentarios/${comentarioId}`, {
        method: 'DELETE',
      });
      if (resposta.ok) {
        setPostagens((lista) =>
          lista.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  comentarios: (post.comentarios || []).filter((c) => c.id !== comentarioId),
                }
              : post
          )
        );
      }
    } catch (error) {
      console.error('Erro ao apagar comentário:', error);
    }
  }

  async function excluirPublicacao(postId) {
    if (!usuario) return;
    try {
      const resposta = await fetch(`${API_URL}/postagens/${postId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuarioId: usuario.id }),
      });

      if (resposta.ok) {
        setPostagens((lista) => lista.filter((p) => p.id !== postId));
        setPostAbertoId(null);
      }
    } catch (error) {
      console.error('Erro ao excluir publicação:', error);
    }
  }

  async function adicionarPublicacao({ petNome, legenda, arquivo }) {
    if (!usuario) return;
    const formData = new FormData();
    formData.append('imagem', arquivo);
    formData.append('usuarioId', usuario.id);
    formData.append('petNome', petNome);
    formData.append('legenda', legenda);

    try {
      const resposta = await fetch(`${API_URL}/postagens`, {
        method: 'POST',
        body: formData,
      });
      if (resposta.ok) {
        const novaPostagem = await resposta.json();
        setPostagens((anteriores) => [novaPostagem, ...anteriores]);
        carregarTudo(usuario.id);
        setTela('feed');
      }
    } catch (error) {
      console.error('Erro ao publicar:', error);
    }
  }

  async function adicionarPet({ nome, arquivo }) {
    if (!usuario) return;
    const formData = new FormData();
    formData.append('usuarioId', usuario.id);
    formData.append('nome', nome);
    if (arquivo) formData.append('foto', arquivo);

    try {
      const resposta = await fetch(`${API_URL}/auth/pets`, {
        method: 'POST',
        body: formData,
      });
      if (resposta.ok) {
        const novoPet = await resposta.json();
        setMeusPets((lista) => [...lista, novoPet]);
      }
    } catch (error) {
      console.error('Erro ao cadastrar pet:', error);
    }
  }

  async function removerPet(petId) {
    try {
      const resposta = await fetch(`${API_URL}/auth/pets/${petId}`, {
        method: 'DELETE',
      });
      if (resposta.ok) {
        setMeusPets((lista) => lista.filter((p) => p.id !== petId));
      }
    } catch (error) {
      console.error('Erro ao remover pet:', error);
    }
  }

  async function alternarSeguir(alvoId) {
    if (!usuario) return;
    try {
      const resposta = await fetch(`${API_URL}/auth/seguir`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seguidorId: usuario.id, seguidoId: alvoId }),
      });
      if (resposta.ok) {
        const { seguindo } = await resposta.json();
        setSeguindoIds((lista) =>
          seguindo ? [...lista, alvoId] : lista.filter((id) => id !== alvoId)
        );
        setPerfilVisitado((atual) =>
          atual && atual.id === alvoId
            ? {
                ...atual,
                seguidoresCount: (atual.seguidoresCount ?? 0) + (seguindo ? 1 : -1),
              }
            : atual
        );
      }
    } catch (error) {
      console.error('Erro ao seguir:', error);
    }
  }

  const postAberto = postagens.find((p) => p.id === postAbertoId) || null;

  if (!usuario) {
    if (tela === 'cadastro') {
      return (
        <Cadastro
          irParaLogin={() => setTela('login')}
          onCadastroSucesso={autenticarUsuario}
        />
      );
    }

    return (
      <Login
        irParaCadastro={() => setTela('cadastro')}
        onLoginSucesso={autenticarUsuario}
      />
    );
  }

  return (
    <>
      {tela === 'perfil' && (
        <Perfil
          usuario={usuario}
          onAtualizarUsuario={(atualizado) => {
            setUsuario(atualizado);
            localStorage.setItem('petlove_usuario', JSON.stringify(atualizado));
          }}
          postagensUsuario={postagens.filter((p) => p.usuarioId === usuario.id)}
          postagensSalvas={postagens.filter((p) => p.salvosUsuarios?.includes(usuario.id))}
          seguidoresCount={seguidoresCount}
          seguindoCount={seguindoIds.length}
          meusPets={meusPets}
          onAdicionarPet={adicionarPet}
          onRemoverPet={removerPet}
          onAbrirPost={(post) => setPostAbertoId(post.id)}
          onCurtir={alternarCurtida}
          mudarTela={setTela}
        />
      )}

      {tela === 'criar' && (
        <CriarPublicacao
          meusPets={meusPets}
          onPublicar={adicionarPublicacao}
          voltar={() => setTela('feed')}
        />
      )}

      {tela === 'explorar' && (
        <Explorar
          postagens={postagens}
          usuarioAtual={usuario}
          seguindoIds={seguindoIds}
          onAlternarSeguir={alternarSeguir}
          onAbrirPost={(post) => setPostAbertoId(post.id)}
          mudarTela={setTela}
          onAbrirPerfil={abrirPerfilUsuario}
        />
      )}

      {tela === 'interacoes' && (
        <Interacoes
          atividades={atividades}
          seguindoIds={seguindoIds}
          onAlternarSeguir={alternarSeguir}
          mudarTela={setTela}
        />
      )}

      {tela === 'configuracoes' && (
        <Configuracoes
          usuario={usuario}
          voltar={() => setTela('perfil')}
          sair={sairDaConta}
          onExcluirConta={excluirContaUsuario}
        />
      )}

      {tela === 'feed' && (
        <Feed
          postagens={postagens}
          usuarioAtual={usuario}
          seguindoIds={seguindoIds}
          onCurtir={alternarCurtida}
          onAbrirPost={(post) => setPostAbertoId(post.id)}
          mudarTela={setTela}
          onAbrirPerfil={abrirPerfilUsuario}
        />
      )}

      {tela === 'perfil-publico' && (
        <PerfilPublico
          perfil={perfilVisitado}
          usuarioAtual={usuario}
          postagens={postagens}
          seguindoIds={seguindoIds}
          onAlternarSeguir={alternarSeguir}
          onAbrirPost={(post) => setPostAbertoId(post.id)}
          mudarTela={setTela}
        />
      )}

      <PostModal
        post={postAberto}
        usuarioAtual={usuario}
        onFechar={() => setPostAbertoId(null)}
        onCurtir={alternarCurtida}
        onSalvar={alternarSalvarPost}
        onExcluirPost={excluirPublicacao}
        onComentar={enviarComentario}
        onApagarComentario={apagarComentario}
        onAbrirPerfil={abrirPerfilUsuario}
      />
    </>
  );
}