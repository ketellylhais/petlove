import { useState } from 'react';
import './AppPages.css';

export default function Configuracoes({ usuario, voltar, sair, onExcluirConta }) {
  const [notifCurtidas, setNotifCurtidas] = useState(true);
  const [notifSeguidores, setNotifSeguidores] = useState(true);
  const [contaPrivada, setContaPrivada] = useState(false);
  const [alterandoSenha, setAlterandoSenha] = useState(false);
  const [novaSenha, setNovaSenha] = useState('');
  const [mensagemSalva, setMensagemSalva] = useState('');
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  function salvarSenha(e) {
    e.preventDefault();
    if (!novaSenha.trim()) return;
    setNovaSenha('');
    setAlterandoSenha(false);
    setMensagemSalva('Senha atualizada com sucesso!');
    setTimeout(() => setMensagemSalva(''), 3000);
  }

  async function confirmarExcluir() {
    setExcluindo(true);
    await onExcluirConta();
    setExcluindo(false);
  }

  return (
    <div className="app-shell">
      <div className="mobile-frame" style={{ paddingBottom: '32px' }}>
        <header className="page-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              className="icon-circle-btn"
              onClick={voltar}
              aria-label="Voltar"
            >
              ←
            </button>
            <h1 className="page-title">Configurações.</h1>
          </div>
        </header>

        {mensagemSalva && <div className="feedback-banner">{mensagemSalva}</div>}

        <div className="settings-group">
          <span className="settings-group-title">Conta</span>
          <div className="settings-card">
            <div className="settings-row">
              <div>
                <div className="settings-label">E-mail cadastrado</div>
                <div className="settings-desc">{usuario.email || 'tutor@petlove.com'}</div>
              </div>
            </div>

            <div className="settings-divider" />

            <div className="settings-row">
              <div>
                <div className="settings-label">Senha de acesso</div>
                <div className="settings-desc">••••••••</div>
              </div>
              <button
                type="button"
                className="section-link"
                onClick={() => setAlterandoSenha(!alterandoSenha)}
              >
                {alterandoSenha ? 'Cancelar' : 'Alterar'}
              </button>
            </div>

            {alterandoSenha && (
              <form onSubmit={salvarSenha} style={{ marginTop: '10px', display: 'flex', gap: '8px' }}>
                <input
                  type="password"
                  className="mini-input"
                  placeholder="Digite a nova senha"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  required
                />
                <button type="submit" className="follow-btn">
                  Salvar
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="settings-group">
          <span className="settings-group-title">Privacidade</span>
          <div className="settings-card">
            <div className="settings-row">
              <div>
                <div className="settings-label">Perfil privado</div>
                <div className="settings-desc">Apenas seguidores aprovados veem os posts</div>
              </div>
              <input
                type="checkbox"
                className="pet-switch"
                checked={contaPrivada}
                onChange={(e) => setContaPrivada(e.target.checked)}
              />
            </div>
          </div>
        </div>

        <div className="settings-group">
          <span className="settings-group-title">Notificações</span>
          <div className="settings-card">
            <div className="settings-row">
              <div>
                <div className="settings-label">Curtidas e comentários</div>
                <div className="settings-desc">Avisar quando interagirem com seus pets</div>
              </div>
              <input
                type="checkbox"
                className="pet-switch"
                checked={notifCurtidas}
                onChange={(e) => setNotifCurtidas(e.target.checked)}
              />
            </div>

            <div className="settings-divider" />

            <div className="settings-row">
              <div>
                <div className="settings-label">Novos seguidores</div>
                <div className="settings-desc">Avisar quando alguém seguir vocês</div>
              </div>
              <input
                type="checkbox"
                className="pet-switch"
                checked={notifSeguidores}
                onChange={(e) => setNotifSeguidores(e.target.checked)}
              />
            </div>
          </div>
        </div>

        <div className="settings-group" style={{ marginTop: '12px' }}>
          <button type="button" className="logout-btn" onClick={sair}>
            Sair da conta
          </button>

          {!confirmandoExclusao ? (
            <button
              type="button"
              className="delete-account-btn"
              onClick={() => setConfirmandoExclusao(true)}
            >
              Excluir minha conta
            </button>
          ) : (
            <div className="inline-box" style={{ marginTop: '10px', borderColor: '#b54747' }}>
              <p style={{ fontSize: '12.5px', color: '#b54747', fontWeight: 600 }}>
                Tem certeza? Seus pets, publicações e conta serão apagados permanentemente.
              </p>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="follow-btn seguindo"
                  style={{ flex: 1 }}
                  onClick={() => setConfirmandoExclusao(false)}
                  disabled={excluindo}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="delete-account-btn"
                  style={{ flex: 1, marginTop: 0 }}
                  onClick={confirmarExcluir}
                  disabled={excluindo}
                >
                  {excluindo ? 'Excluindo...' : 'Sim, excluir'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}