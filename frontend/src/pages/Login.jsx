import { useState } from 'react';
import mascote from '../assets/mascote.png';
import './Auth.css';

export default function Login({ irParaCadastro }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    console.log('Dados de login:', { email, senha });
    // Aqui vamos conectar com a rota POST /api/login do backend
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
            <label htmlFor="login-senha" >Senha</label>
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
                {mostrarSenha ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <a href="#recuperar" className="forgot-password">
            Esqueci minha senha
          </a>

          <button type="submit" className="auth-button">
            Entrar <span>→</span>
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