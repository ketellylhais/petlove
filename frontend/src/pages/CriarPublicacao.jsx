import { useState, useRef } from 'react';
import mascote from '../assets/mascote.png';
import './AppPages.css';

export default function CriarPublicacao({ meusPets, onPublicar, voltar }) {
  const [petSelecionado, setPetSelecionado] = useState(meusPets[0]?.nome || '');
  const [modoNovoPet, setModoNovoPet] = useState(meusPets.length === 0);
  const [legenda, setLegenda] = useState('');
  const [previewUrl, setPreviewUrl] = useState(mascote);
  const [arquivoFoto, setArquivoFoto] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const inputArquivoRef = useRef(null);

  function handleTrocarFoto(e) {
    const arquivo = e.target.files?.[0];
    if (arquivo) {
      setArquivoFoto(arquivo);
      setPreviewUrl(URL.createObjectURL(arquivo));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!arquivoFoto) {
      alert('Clique em "Escolher foto" para selecionar uma foto do seu pet!');
      return;
    }

    setEnviando(true);
    await onPublicar({
      petNome: petSelecionado.trim() || 'Meu Pet',
      legenda,
      arquivo: arquivoFoto,
    });
    setEnviando(false);
  }

  return (
    <div className="app-shell">
      <div className="mobile-frame" style={{ paddingBottom: '24px' }}>
        <header className="page-header">
          <h1 className="page-title">Criar publicação.</h1>
          <button
            type="button"
            className="icon-circle-btn"
            onClick={voltar}
            aria-label="Fechar"
          >
            ✕
          </button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="preview-box">
            <img src={previewUrl} alt="Pré-visualização do pet" />
            <input
              ref={inputArquivoRef}
              type="file"
              accept="image/*"
              onChange={handleTrocarFoto}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="change-photo-btn"
              onClick={() => inputArquivoRef.current?.click()}
            >
              🖼 {arquivoFoto ? 'Trocar foto' : 'Escolher foto'}
            </button>
          </div>

          <div className="section-header-row">
            <span className="section-title">Quem está na foto?</span>
            {meusPets.length > 0 && modoNovoPet && (
              <button
                type="button"
                className="section-link"
                onClick={() => {
                  setModoNovoPet(false);
                  setPetSelecionado(meusPets[0].nome);
                }}
              >
                Escolher cadastrado
              </button>
            )}
          </div>

          {!modoNovoPet && meusPets.length > 0 ? (
            <div className="pets-chips-row">
              {meusPets.map((pet) => {
                const ativo = petSelecionado === pet.nome;
                return (
                  <button
                    key={pet.id}
                    type="button"
                    className={`pet-chip ${ativo ? 'selecionado' : ''}`}
                    onClick={() => setPetSelecionado(pet.nome)}
                  >
                    <img src={pet.foto} alt={pet.nome} className="pet-chip-img" />
                    <span>
                      {pet.nome} {ativo ? '✓' : ''}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                className="pet-chip"
                onClick={() => {
                  setModoNovoPet(true);
                  setPetSelecionado('');
                }}
              >
                <span>+ Outro pet</span>
              </button>
            </div>
          ) : (
            <div style={{ marginBottom: '14px' }}>
              <input
                type="text"
                className="mini-input"
                placeholder="Digite o nome do pet (ex: Bento)"
                value={petSelecionado}
                onChange={(e) => setPetSelecionado(e.target.value)}
                required
              />
            </div>
          )}

          <div className="section-header-row">
            <span className="section-title">Legenda</span>
          </div>

          <div className="caption-box">
            <textarea
              className="caption-textarea"
              maxLength={500}
              placeholder="Conte o que seu pet está aprontando..."
              value={legenda}
              onChange={(e) => setLegenda(e.target.value)}
            />
            <span className="char-counter">{legenda.length}/500</span>
          </div>

          <p className="visibility-note">🌐 Esse momento será visível para todos.</p>

          <button type="submit" className="auth-button" disabled={enviando}>
            {enviando ? 'Publicando...' : 'Publicar'}
          </button>
        </form>
      </div>
    </div>
  );
}