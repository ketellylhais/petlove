import { useState } from 'react';

export default function PostModal({
  post,
  usuarioAtual,
  onFechar,
  onCurtir,
  onSalvar,
  onExcluirPost,
  onComentar,
  onApagarComentario,
  onAbrirPerfil,
}) {
  const [textoComentario, setTextoComentario] = useState('');
  const [coracaoAnimado, setCoracaoAnimado] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  if (!post) return null;

  const ehDono =
    usuarioAtual?.id != null &&
    Number(post.usuarioId) === Number(usuarioAtual.id);

  const jaCurtiu =
    post.curtidasUsuarios?.includes(usuarioAtual?.id) || post.curtido;
  const jaSalvou = post.salvosUsuarios?.includes(usuarioAtual?.id);

  function handleDuploClique() {
    setCoracaoAnimado(true);
    setTimeout(() => setCoracaoAnimado(false), 650);
    if (!jaCurtiu) {
      onCurtir(post.id, true);
    }
  }

  function handleEnviarComentario(e) {
    e.preventDefault();
    if (!textoComentario.trim()) return;
    onComentar(post.id, textoComentario);
    setTextoComentario('');
  }

  function handleFechar() {
    setConfirmandoExclusao(false);
    onFechar();
  }

  return (
    <div className="modal-backdrop" onClick={handleFechar}>
      <div className="modal-post-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-post-top">
          <div>
            <strong className="modal-pet-title">{post.petNome}</strong>
            {post.autorNome && (
              <span
                className="modal-author-sub"
                onClick={() => onAbrirPerfil && onAbrirPerfil(post.usuarioId)}
                style={{
                  cursor: onAbrirPerfil ? 'pointer' : 'default',
                  textDecoration: onAbrirPerfil ? 'underline' : 'none',
                }}
              >
                {' '}
                • por {post.autorNome}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {ehDono && !confirmandoExclusao && (
              <button
                type="button"
                onClick={() => setConfirmandoExclusao(true)}
                style={{
                  background: '#fdf6f6',
                  border: '1px solid #e2b8b8',
                  borderRadius: '8px',
                  color: '#b54747',
                  fontSize: '12px',
                  fontWeight: 600,
                  padding: '4px 10px',
                  cursor: 'pointer',
                }}
              >
                Excluir
              </button>
            )}
            <button
              type="button"
              className="icon-circle-btn"
              onClick={handleFechar}
            >
              ✕
            </button>
          </div>
        </div>

        {ehDono && confirmandoExclusao && (
          <div
            style={{
              backgroundColor: '#fdf6f6',
              borderTop: '1px solid #e2b8b8',
              borderBottom: '1px solid #e2b8b8',
              padding: '10px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: '12px', color: '#b54747', fontWeight: 600 }}>
              Apagar esta publicação?
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setConfirmandoExclusao(false)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#e6e2d8',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmandoExclusao(false);
                  onExcluirPost(post.id);
                }}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#b54747',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Confirmar
              </button>
            </div>
          </div>
        )}

        <div className="modal-img-wrapper" onDoubleClick={handleDuploClique}>
          <img src={post.imagem} alt={post.petNome} className="modal-full-img" />
          {coracaoAnimado && <span className="double-tap-heart">♥</span>}
        </div>

        <div className="modal-body">
          <div className="modal-actions-row">
            <button
              type="button"
              className={`like-btn modal-like-btn ${jaCurtiu ? 'curtido' : ''}`}
              onClick={() => onCurtir(post.id, false)}
            >
              <span>{jaCurtiu ? '♥' : '♡'}</span>
              <span>
                {post.curtidas} {post.curtidas === 1 ? 'curtida' : 'curtidas'}
              </span>
            </button>

            <button
              type="button"
              className="section-link"
              style={{ fontWeight: 700, color: jaSalvou ? '#4f6d7f' : '#7d796f' }}
              onClick={() => onSalvar(post.id)}
            >
              {jaSalvou ? '🔖 Salvo' : '🔖 Salvar'}
            </button>
          </div>

          {post.legenda && (
            <p className="modal-caption">
              <strong>{post.petNome}</strong> {post.legenda}
            </p>
          )}

          <div className="modal-comments-list">
            {!post.comentarios || post.comentarios.length === 0 ? (
              <p className="page-subtitle">
                Nenhum comentário ainda. Seja o primeiro!
              </p>
            ) : (
              post.comentarios.map((c) => {
                const podeApagar =
                  Number(c.usuarioId) === Number(usuarioAtual?.id) ||
                  Number(post.usuarioId) === Number(usuarioAtual?.id);
                return (
                  <div
                    key={c.id}
                    className="comment-item"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <div>
                      <strong
                        onClick={() =>
                          onAbrirPerfil && onAbrirPerfil(c.usuarioId)
                        }
                        style={{
                          cursor: onAbrirPerfil ? 'pointer' : 'default',
                        }}
                      >
                        {c.autor}:
                      </strong>{' '}
                      <span>{c.texto}</span>
                    </div>
                    {podeApagar && (
                      <button
                        type="button"
                        onClick={() => onApagarComentario(post.id, c.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#b54747',
                          fontSize: '12px',
                          cursor: 'pointer',
                          padding: '2px 4px',
                        }}
                        title="Apagar comentário"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <form className="comment-form" onSubmit={handleEnviarComentario}>
            <input
              type="text"
              placeholder="Escreva um comentário carinhoso..."
              value={textoComentario}
              onChange={(e) => setTextoComentario(e.target.value)}
            />
            <button type="submit">Enviar</button>
          </form>
        </div>
      </div>
    </div>
  );
}