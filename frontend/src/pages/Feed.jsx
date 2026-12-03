import { useState } from 'react';
import BottomNav from '../components/BottomNav';
import './AppPages.css';

export default function Feed({
  postagens,
  usuarioAtual,
  seguindoIds = [],
  onCurtir,
  onAbrirPost,
  mudarTela,
}) {
  const [filtro, setFiltro] = useState('para-voce');

  const listaExibida =
    filtro === 'seguindo'
      ? postagens.filter((p) => seguindoIds.includes(p.usuarioId))
      : postagens;

  return (
    <div className="app-shell">
      <div className="mobile-frame">
        <header className="page-header">
          <div>
            <p className="page-subtitle">Oi, que bom ver vocês!</p>
            <h1 className="page-title">Um mundo de amigos.</h1>
          </div>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => mudarTela('interacoes')}
            aria-label="Notificações"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </button>
        </header>

        <div className="tabs-row">
          <button
            type="button"
            className={`tab-pill ${filtro === 'para-voce' ? 'ativo' : ''}`}
            onClick={() => setFiltro('para-voce')}
          >
            Para você
          </button>
          <button
            type="button"
            className={`tab-pill ${filtro === 'seguindo' ? 'ativo' : ''}`}
            onClick={() => setFiltro('seguindo')}
          >
            Seguindo
          </button>
        </div>

        {listaExibida.length === 0 ? (
          <p className="page-subtitle" style={{ textAlign: 'center', marginTop: '32px' }}>
            {filtro === 'seguindo'
              ? 'Você ainda não segue ninguém com publicações. Visite a aba Explorar!'
              : 'Nenhuma publicação no feed ainda. Clique no + abaixo para postar!'}
          </p>
        ) : (
          <main className="posts-masonry">
            {listaExibida.map((post) => {
              const jaCurtiu =
                post.curtidasUsuarios?.includes(usuarioAtual?.id) || post.curtido;

              return (
                <article key={post.id} className="post-card">
                  <img
                    src={post.imagem}
                    alt={post.petNome}
                    className="post-image"
                    style={{ height: post.altura || '185px', cursor: 'pointer' }}
                    onClick={() => onAbrirPost(post)}
                    onDoubleClick={() => onCurtir(post.id, true)}
                  />
                  <div className="post-header-row">
                    <span className="post-pet-name">{post.petNome}</span>
                    <button
                      type="button"
                      className={`like-btn ${jaCurtiu ? 'curtido' : ''}`}
                      onClick={() => onCurtir(post.id, false)}
                    >
                      <span>{jaCurtiu ? '♥' : '♡'}</span>
                      <span>{post.curtidas}</span>
                    </button>
                  </div>
                  <p className="post-caption">{post.legenda}</p>
                </article>
              );
            })}
          </main>
        )}

        <BottomNav
          abaAtiva="feed"
          mudarAba={mudarTela}
          abrirCriar={() => mudarTela('criar')}
        />
      </div>
    </div>
  );
}