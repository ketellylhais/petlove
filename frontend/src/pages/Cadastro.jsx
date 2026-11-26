import { useState } from 'react';
import mascote from '../assets/mascote.png';
import { API_URL } from '../services/api';
import './Auth.css';

export default function Cadastro({ irParaLogin, onCadastroSucesso }) {
  const [nome, setNome] = useState('');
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
      const resposta = await fetch(`${API_URL}/auth/cadastro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, email, senha }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro || 'Erro ao criar conta.');
        setCarregando(false);
        return;
      }

      onCadastroSucesso(dados.usuario, dados.token);
    } catch {
      setErro('Erro ao conectar com o servidor. Verifique se o back-end está rodando.');
    } finally {
      setCarregando(false);
    }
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
          {erro && (
            <p style={{ color: '#b54747', fontSize: '13px', textAlign: 'center', fontWeight: 600 }}>
              {erro}
            </p>
          )}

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
                {mostrarSenha ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={carregando}>
            {carregando ? 'Criando conta...' : 'Criar conta'} <span>→</span>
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