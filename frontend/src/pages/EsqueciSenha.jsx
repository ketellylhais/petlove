import { useState } from 'react';
import mascote from '../assets/mascote.png';
import { API_URL } from '../services/api';
import './Auth.css';

export default function EsqueciSenha({ voltarLogin }) {
  const [email, setEmail] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setMensagem('');
    setCarregando(true);

    try {
      const resposta = await fetch(`${API_URL}/auth/redefinir-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, novaSenha }),
      });

      const dados = await resposta.json();
      if (!resposta.ok) {
        setErro(dados.erro || 'Não foi possível redefinir a senha.');
      } else {
        setMensagem('Senha alterada! Já pode entrar com a nova senha.');
        setNovaSenha('');
      }
    } catch {
      setErro('Erro ao conectar com o servidor.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Recuperar acesso.</h1>

        <img
          src={mascote}
          alt="Mascote PetLove"
          className="auth-illustration"
        />

        <form className="auth-form" onSubmit={handleSubmit}>
          {erro && (
            <p style={{ color: '#b54747', fontSize: '13px', textAlign: 'center', fontWeight: 600 }}>
              {erro}
            </p>
          )}
          {mensagem && (
            <p style={{ color: '#2b6e4e', fontSize: '13px', textAlign: 'center', fontWeight: 600 }}>
              {mensagem}
            </p>
          )}

          <div className="input-group">
            <label htmlFor="rec-email">E-mail cadastrado</label>
            <div className="input-wrapper">
              <input
                id="rec-email"
                type="email"
                placeholder="Digite o e-mail da sua conta"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="rec-senha">Nova senha</label>
            <div className="input-wrapper">
              <input
                id="rec-senha"
                type="password"
                placeholder="Crie uma nova senha"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={carregando}>
            {carregando ? 'Salvando...' : 'Redefinir senha'} <span>→</span>
          </button>
        </form>

        <div className="auth-divider" />

        <p className="auth-footer">
          Lembrou sua senha?{' '}
          <button type="button" className="auth-link-btn" onClick={voltarLogin}>
            Voltar para o login
          </button>
        </p>
      </div>
    </div>
  );
}