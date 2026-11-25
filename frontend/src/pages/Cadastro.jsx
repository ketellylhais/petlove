import { useState } from 'react';
import mascote from '../assets/mascote.png';
import './Auth.css';

export default function Cadastro({ irParaLogin }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    console.log('Dados de cadastro:', { nome, email, senha });
    // Aqui vamos conectar com a rota POST /api/usuarios do backend
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Sejam Bem-Vindos!</h1>

        <img
          src={mascote}
          alt="Ilustração tutora abraçando gato"
          className="auth-illustration"
        />

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="cad-nome">Nome completo</label>
            <div className="input-wrapper">
              <input
                id="cad-nome"
                type="text"
                placeholder="Digite seu nome completo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="cad-email">E-mail</label>
            <div className="input-wrapper">
              <input
                id="cad-email"
                type="email"
                placeholder="Digite seu e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="cad-senha">Senha</label>
            <div className="input-wrapper">
              <input
                id="cad-senha"
                type={mostrarSenha ? 'text' : 'password'}
                placeholder="Crie uma senha"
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

          <button type="submit" className="auth-button">
            Criar conta <span>→</span>
          </button>
        </form>

        <p className="terms-text">
          Ao criar sua conta, você concorda com os nossos{' '}
          <strong>Termos de uso</strong> e a <strong>Política de privacidade</strong>.
        </p>

        <div className="auth-divider" />

        <p className="auth-footer">
          Já tem uma conta?{' '}
          <button type="button" className="auth-link-btn" onClick={irParaLogin}>
            Entrar
          </button>
        </p>
      </div>
    </div>
  );
}