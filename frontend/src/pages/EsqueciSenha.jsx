import { useState } from 'react';
import mascote from '../assets/mascote.png';
import { API_URL } from '../services/api';
import './Auth.css';

export default function EsqueciSenha({ voltarLogin }) {
  const [etapa, setEtapa] = useState(1);
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleSolicitarCodigo(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const resposta = await fetch(`${API_URL}/auth/solicitar-codigo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro || 'Erro ao solicitar código.');
      } else {
        setEtapa(2);
      }
    } catch {
      setErro('Erro ao conectar com o servidor.');
    } finally {
      setCarregando(false);
    }
  }

  async function handleRedefinirSenha(e) {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const resposta = await fetch(`${API_URL}/auth/redefinir-senha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, codigo, novaSenha }),
      });
      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro || 'Não foi possível redefinir a senha.');
      } else {
        setMensagem('Senha alterada com segurança! Você já pode entrar.');
        setCodigo('');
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

        <img src={mascote} alt="Mascote PetLove" className="auth-illustration" />

        {erro && (
          <p style={{ color: '#b54747', fontSize: '13px', textAlign: 'center', fontWeight: 600, marginBottom: '10px' }}>
            {erro}
          </p>
        )}
        {mensagem && (
          <p style={{ color: '#2b6e4e', fontSize: '13px', textAlign: 'center', fontWeight: 600, marginBottom: '10px' }}>
            {mensagem}
          </p>
        )}

        {etapa === 1 ? (
          <form className="auth-form" onSubmit={handleSolicitarCodigo}>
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

            <button type="submit" className="auth-button" disabled={carregando}>
              {carregando ? 'Enviando...' : 'Enviar código de verificação'} <span>→</span>
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleRedefinirSenha}>
            <div style={{ backgroundColor: '#dce9f0', color: '#2b4c5e', padding: '10px', borderRadius: '8px', fontSize: '12.5px', textAlign: 'center' }}>
              Enviamos um código de 6 dígitos para <strong>{email}</strong>. Verifique sua caixa de entrada!
            </div>

            <div className="input-group">
              <label htmlFor="rec-codigo">Código de 6 dígitos</label>
              <div className="input-wrapper">
                <input
                  id="rec-codigo"
                  type="text"
                  maxLength={6}
                  placeholder="Digite o código recebido"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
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
              {carregando ? 'Salvando...' : 'Confirmar nova senha'} <span>→</span>
            </button>
          </form>
        )}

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