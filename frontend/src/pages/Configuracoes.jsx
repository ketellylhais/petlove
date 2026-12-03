import { useState } from 'react';
import { API_URL } from '../services/api';
import './AppPages.css';

export default function Configuracoes({ usuario, voltar, sair, onExcluirConta }) {
  const [notifCurtidas, setNotifCurtidas] = useState(true);
  const [notifSeguidores, setNotifSeguidores] = useState(true);
  const [contaPrivada, setContaPrivada] = useState(false);
  const [alterandoSenha, setAlterandoSenha] = useState(false);
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [erroSenha, setErroSenha] = useState('');
  const [mensagemSalva, setMensagemSalva] = useState('');
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [excluindo, setExcluindo] = useState(false);

  async function salvarSenha(e) {
    e.preventDefault();
    setErroSenha('');

    try {
      const resposta = await fetch(`${API_URL}/auth/alterar-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuarioId: usuario.id,
          senhaAtual,
          novaSenha,
        }),
      });

      const dados = await resposta.json();
      if (!resposta.ok) {
        setErroSenha(dados.erro || 'Não foi possível alterar a senha.');
        return;
      }

      setSenhaAtual('');
      setNovaSenha('');
      setAlterandoSenha(false);
      setMensagemSalva('Senha atualizada com segurança!');
      setTimeout(() => setMensagemSalva(''), 3500);
    } catch {
      setErroSenha('Erro ao conectar com o servidor.');
    }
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
                <div className="settings-desc">{usuario.email}</div>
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
                onClick={() => {
                  setAlterandoSenha(!alterandoSenha);
                  setErroSenha('');
                }}
              >
                {alterandoSenha ? 'Cancelar' : 'Alterar'}
              </button>
            </div>

            {alterandoSenha && (
              <form onSubmit={salvarSenha} style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {erroSenha && (
                  <p style={{ color: '#b54747', fontSize: '12px', fontWeight: 600 }}>{erroSenha}</p>
                )}
                <input
                  type="password"
                  className="mini-input"
                  placeholder="Digite sua senha atual"
                  value={senhaAtual}
                  onChange={(e) => setSenhaAtual(e.target.value)}
                  required
                />
                <input
                  type="password"
                  className="mini-input"
                  placeholder="Digite a nova senha"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  required
                />
                <button type="submit" className="follow-btn">
                  Salvar nova senha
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