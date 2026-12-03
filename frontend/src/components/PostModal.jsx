import { useState } from 'react';

export default function PostModal({
  post,
  usuarioAtual,
  onFechar,
  onCurtir,
  onSalvar,
  onComentar,
  onApagarComentario,
}) {
  const [textoComentario, setTextoComentario] = useState('');
  const [coracaoAnimado, setCoracaoAnimado] = useState(false);

  if (!post) return null;

  const jaCurtiu = post.curtidasUsuarios?.includes(usuarioAtual?.id) || post.curtido;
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

  return (
    <div className="modal-backdrop" onClick={onFechar}>
      <div className="modal-post-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-post-top">
          <div>
            <strong className="modal-pet-title">{post.petNome}</strong>
            {post.autorNome && (
              <span className="modal-author-sub"> • por {post.autorNome}</span>
            )}
          </div>
          <button type="button" className="icon-circle-btn" onClick={onFechar}>
            ✕
          </button>
        </div>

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
              <p className="page-subtitle">Nenhum comentário ainda. Seja o primeiro!</p>
            ) : (
              post.comentarios.map((c) => {
                const podeApagar =
                  c.usuarioId === usuarioAtual?.id || post.usuarioId === usuarioAtual?.id;
                return (
                  <div
                    key={c.id}
                    className="comment-item"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}
                  >
                    <div>
                      <strong>{c.autor}:</strong> <span>{c.texto}</span>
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