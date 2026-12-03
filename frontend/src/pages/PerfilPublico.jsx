import mascote from '../assets/mascote.png';
import BottomNav from '../components/BottomNav';
import './AppPages.css';

export default function PerfilPublico({
  perfil,
  usuarioAtual,
  postagens,
  seguindoIds,
  onAlternarSeguir,
  onAbrirPost,
  mudarTela,
}) {
  if (!perfil) return null;

  const estaSeguindo = seguindoIds.includes(perfil.id);
  const postsDoUsuario = postagens.filter((p) => p.usuarioId === perfil.id);

  return (
    <div className="app-shell">
      <div className="mobile-frame">
        <header className="page-header" style={{ alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => mudarTela('explorar')}
            title="Voltar"
          >
            ←
          </button>
          <div>
            <p className="page-subtitle">{perfil.arroba}</p>
            <h1 className="page-title" style={{ fontSize: '20px' }}>{perfil.nome}</h1>
          </div>
        </header>

        <div className="suggested-info" style={{ marginBottom: '12px' }}>
          <img
            src={perfil.avatar || mascote}
            alt={perfil.nome}
            className="suggested-avatar"
            style={{ width: '64px', height: '64px' }}
          />
          <div style={{ display: 'flex', gap: '16px', fontSize: '13px' }}>
            <div>
              <strong>{postsDoUsuario.length}</strong>
              <div className="page-subtitle">posts</div>
            </div>
            <div>
              <strong>{perfil.seguidoresCount ?? 0}</strong>
              <div className="page-subtitle">seguidores</div>
            </div>
            <div>
              <strong>{perfil.seguindoCount ?? 0}</strong>
              <div className="page-subtitle">seguindo</div>
            </div>
          </div>
        </div>

        {perfil.localizacao && (
          <p className="page-subtitle" style={{ marginBottom: '4px' }}>
            📍 {perfil.localizacao}
          </p>
        )}

        {perfil.bio && (
          <p className="post-caption" style={{ marginBottom: '12px' }}>
            {perfil.bio}
          </p>
        )}

        {perfil.id !== usuarioAtual?.id && (
          <button
            type="button"
            className={`follow-btn ${estaSeguindo ? 'seguindo' : ''}`}
            style={{ width: '100%', padding: '10px', marginBottom: '16px' }}
            onClick={() => onAlternarSeguir(perfil.id)}
          >
            {estaSeguindo ? 'Seguindo ✓' : 'Seguir'}
          </button>
        )}

        {perfil.pets && perfil.pets.length > 0 && (
          <>
            <div className="section-header-row">
              <span className="section-title">Pets</span>
            </div>
            <div className="suggested-list" style={{ marginBottom: '16px' }}>
              {perfil.pets.map((pet) => (
                <div key={pet.id} className="suggested-card">
                  <div className="suggested-info">
                    <img
                      src={pet.foto || mascote}
                      alt={pet.nome}
                      className="suggested-avatar"
                    />
                    <div>
                      <div className="post-pet-name">{pet.nome}</div>
                      <div className="profile-handle" style={{ fontSize: '12px' }}>
                        {pet.especie || 'Pet'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="section-header-row">
          <span className="section-title">Publicações</span>
        </div>

        {postsDoUsuario.length === 0 ? (
          <p className="page-subtitle">Nenhuma publicação ainda.</p>
        ) : (
          <div className="posts-masonry">
            {postsDoUsuario.map((post) => (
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