import { useState, useEffect } from 'react';
import { API_URL } from './services/api';
import './pages/AppPages.css';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import EsqueciSenha from './pages/EsqueciSenha';
import Feed from './pages/Feed';
import Perfil from './pages/Perfil';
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
  const [atividades] = useState([]);
  const [postAbertoId, setPostAbertoId] = useState(null);

  useEffect(() => {
    async function buscarPostagens() {
      try {
        const resposta = await fetch(`${API_URL}/postagens`);
        if (resposta.ok) {
          const lista = await resposta.json();
          setPostagens(lista);
        }
      } catch (error) {
        console.error('Erro ao buscar postagens:', error);
      }
    }
    buscarPostagens();
  }, []);

  async function recarregarFeed() {
    try {
      const resposta = await fetch(`${API_URL}/postagens`);
      if (resposta.ok) {
        const lista = await resposta.json();
        setPostagens(lista);
      }
    } catch (error) {
      console.error('Erro ao buscar postagens:', error);
    }
  }

  function autenticarUsuario(dadosUsuario, token) {
    const usuarioCompleto = {
      bio: '',
      localizacao: '',
      avatar: null,
      ...dadosUsuario,
    };
    localStorage.setItem('petlove_usuario', JSON.stringify(usuarioCompleto));
    localStorage.setItem('petlove_token', token);
    setUsuario(usuarioCompleto);
    recarregarFeed();
    setTela('feed');
  }

  function sairDaConta() {
    localStorage.removeItem('petlove_usuario');
    localStorage.removeItem('petlove_token');
    setUsuario(null);
    setPostAbertoId(null);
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
      } else {
        alert('Não foi possível excluir a conta.');
      }
    } catch (error) {
      console.error('Erro ao excluir conta:', error);
      alert('Erro ao conectar com o servidor.');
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

            return {
              ...post,
              curtidas,
              curtido,
              curtidasUsuarios: usuariosAtualizados,
            };
          })
        );
      }
    } catch (error) {
      console.error('Erro ao curtir:', error);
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
              ? {
                  ...post,
                  comentarios: [...(post.comentarios || []), novoComentario],
                }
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
      const resposta = await fetch(
        `${API_URL}/postagens/comentarios/${comentarioId}`,
        { method: 'DELETE' }
      );

      if (resposta.ok) {
        setPostagens((lista) =>
          lista.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  comentarios: (post.comentarios || []).filter(
                    (c) => c.id !== comentarioId
                  ),
                }
              : post
          )
        );
      }
    } catch (error) {
      console.error('Erro ao apagar comentário:', error);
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
        setTela('feed');
      } else {
        alert('Erro ao publicar foto.');
      }
    } catch (error) {
      console.error('Erro ao enviar postagem:', error);
      alert('Não foi possível conectar ao servidor.');
    }
  }

  function alternarSeguir(id) {
    setSeguindoIds((lista) =>
      lista.includes(id) ? lista.filter((item) => item !== id) : [...lista, id]
    );
  }

  const petsCombinados = (() => {
    if (!usuario) return meusPets;
    const mapa = new Map();
    meusPets.forEach((p) => mapa.set(p.nome.toLowerCase(), p));
    postagens
      .filter((p) => p.usuarioId === usuario.id)
      .forEach((post) => {
        const chave = post.petNome.toLowerCase();
        if (!mapa.has(chave)) {
          mapa.set(chave, {
            id: `post-pet-${chave}`,
            nome: post.petNome,
            foto: post.imagem,
          });
        }
      });
    return Array.from(mapa.values());
  })();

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

    if (tela === 'esqueci-senha') {
      return <EsqueciSenha voltarLogin={() => setTela('login')} />;
    }

    return (
      <Login
        irParaCadastro={() => setTela('cadastro')}
        irParaEsqueciSenha={() => setTela('esqueci-senha')}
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
          meusPets={petsCombinados}
          onAdicionarPet={(novoPet) => setMeusPets([...meusPets, novoPet])}
          onRemoverPet={(id) => setMeusPets(meusPets.filter((p) => p.id !== id))}
          onAbrirPost={(post) => setPostAbertoId(post.id)}
          onCurtir={alternarCurtida}
          mudarTela={setTela}
        />
      )}

      {tela === 'criar' && (
        <CriarPublicacao
          meusPets={petsCombinados}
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
          onCurtir={alternarCurtida}
          onAbrirPost={(post) => setPostAbertoId(post.id)}
          mudarTela={setTela}
        />
      )}

      <PostModal
        post={postAberto}
        usuarioAtual={usuario}
        onFechar={() => setPostAbertoId(null)}
        onCurtir={alternarCurtida}
        onComentar={enviarComentario}
        onApagarComentario={apagarComentario}
      />
    </>
  );
}