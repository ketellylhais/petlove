import { useState, useEffect } from 'react';
import mascote from '../assets/mascote.png';
import { API_URL } from '../services/api';
import BottomNav from '../components/BottomNav';
import './AppPages.css';

export default function Explorar({
  postagens,
  usuarioAtual,
  seguindoIds,
  onAlternarSeguir,
  onAbrirPost,
  onAbrirPerfil,
  mudarTela,
}) {
  const [busca, setBusca] = useState('');
  const [usuariosReais, setUsuariosReais] = useState([]);

  useEffect(() => {
    async function carregarUsuarios() {
      try {
        const resposta = await fetch(`${API_URL}/auth/usuarios`);
        if (resposta.ok) {
          const lista = await resposta.json();
          setUsuariosReais(lista.filter((u) => u.id !== usuarioAtual?.id));
        }
      } catch (error) {
        console.error('Erro ao buscar usuários:', error);
      }
    }
    carregarUsuarios();
  }, [usuarioAtual?.id]);

  const termo = busca.toLowerCase().trim();

  const usuariosFiltrados = usuariosReais.filter((u) => {
    const bateUsuario =
      u.nome.toLowerCase().includes(termo) ||
      u.arroba.toLowerCase().includes(termo);
    const batePet = u.pets?.some((p) => p.nome.toLowerCase().includes(termo));
    return bateUsuario || batePet;
  });

  const postsFiltrados = postagens.filter(
    (post) =>
      post.petNome.toLowerCase().includes(termo) ||
      post.legenda.toLowerCase().includes(termo) ||
      (post.autorNome && post.autorNome.toLowerCase().includes(termo))
  );

  return (
    <div className="app-shell">
      <div className="mobile-frame">
        <header className="page-header">
          <div>
            <p className="page-subtitle">Descubra novos tutores e focinhos</p>
            <h1 className="page-title">Explorar.</h1>
          </div>
        </header>

        <div className="search-bar-box">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#8c887e" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Pesquisar usuário, @arroba ou pet..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          {busca && (
            <button type="button" className="clear-search-btn" onClick={() => setBusca('')}>
              ✕
            </button>
          )}
        </div>

        <div className="section-header-row" style={{ marginTop: '6px' }}>
          <span className="section-title">Usuários da comunidade</span>
        </div>

        <div className="suggested-list">
          {usuariosFiltrados.length === 0 ? (
            <p className="page-subtitle">
              {termo
                ? 'Nenhum usuário encontrado com esse nome.'
                : 'Ainda não há outros usuários cadastrados além de você.'}
            </p>
          ) : (
            usuariosFiltrados.map((u) => {
              const seguindo = seguindoIds.includes(u.id);
              const nomesPets =
                u.pets && u.pets.length > 0
                  ? ` • Pets: ${u.pets.map((p) => p.nome).join(', ')}`
                  : '';
              return (
                <div key={u.id} className="suggested-card">
                  <div
                    className="suggested-info"
                    onClick={() => onAbrirPerfil && onAbrirPerfil(u)}
                    style={{ cursor: 'pointer', flex: 1 }}
                  >
                    <img
                      src={u.avatar || mascote}
                      alt={u.nome}
                      className="suggested-avatar"
                    />
                    <div>
                      <div className="post-pet-name">{u.nome}</div>
                      <div className="profile-handle" style={{ fontSize: '12px' }}>
                        {u.arroba}
                        {nomesPets}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`follow-btn ${seguindo ? 'seguindo' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAlternarSeguir(u.id);
                    }}
                  >
                    {seguindo ? 'Seguindo' : 'Seguir'}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="section-header-row" style={{ marginTop: '18px' }}>
          <span className="section-title">Publicações</span>
        </div>

        {postsFiltrados.length === 0 ? (
          <p className="page-subtitle">Nenhuma publicação encontrada.</p>
        ) : (
          <div className="posts-masonry">
            {postsFiltrados.map((post) => (
              <article key={post.id} className="post-card">
                <img
                  src={post.imagem}
                  alt={post.petNome}
                  className="post-image"
                  style={{ height: '165px', cursor: 'pointer' }}
                  onClick={() => onAbrirPost(post)}
                />
                <div className="post-header-row">
                  <span className="post-pet-name">{post.petNome}</span>
                  <span className="like-btn">♡ {post.curtidas}</span>
                </div>
                <p className="post-caption">{post.legenda}</p>
              </article>
            ))}
          </div>
        )}

        <BottomNav
          abaAtiva="explorar"
          mudarAba={mudarTela}
          abrirCriar={() => mudarTela('criar')}
        />
      </div>
    </div>
  );
}