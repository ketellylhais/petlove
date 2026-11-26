import { useState } from 'react';
import mascote from '../assets/mascote.png';
import { API_URL } from '../services/api';
import './Auth.css';

export default function Login({ irParaCadastro, onLoginSucesso, irParaEsqueciSenha }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const resposta = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro || 'Não foi possível entrar.');
        setCarregando(false);
        return;
      }

      onLoginSucesso(dados.usuario, dados.token);
    } catch {
      setErro('Erro ao conectar com o servidor. Verifique se o back-end está rodando.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">
          Que bom ter
          <br />
          vocês de volta.
        </h1>

        <img
          src={mascote}
          alt="Ilustração tutora abraçando gato"
          className="auth-illustration"
        />

        <form className="auth-form" onSubmit={handleSubmit}>
          {erro && (
            <p style={{ color: '#b54747', fontSize: '13px', textAlign: 'center', fontWeight: 600 }}>
              {erro}
            </p>
          )}

          <div className="input-group">
            <label htmlFor="login-email">E-mail</label>
            <div className="input-wrapper">
              <input
                id="login-email"
                type="email"
                placeholder="Digite seu e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="login-senha">Senha</label>
            <div className="input-wrapper">
              <input
                id="login-senha"
                type={mostrarSenha ? 'text' : 'password'}
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                aria-label="Mostrar ou ocultar senha"
              >
                {mostrarSenha ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </div>

         <button type="button" className="auth-link-btn" style={{ alignSelf: 'flex-end' }} onClick={irParaEsqueciSenha}>Esqueci minha senha</button>

          <button type="submit" className="auth-button" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'} <span>→</span>
          </button>
        </form>

        <div className="auth-divider" />

        <p className="auth-footer">
          Ainda não tem uma conta?{' '}
          <button type="button" className="auth-link-btn" onClick={irParaCadastro}>
            Criar conta
          </button>
        </p>
      </div>
    </div>
  );
}