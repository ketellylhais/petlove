import { useState } from 'react';
import BottomNav from '../components/BottomNav';
import './AppPages.css';

export default function Interacoes({
  atividades = [],
  seguindoIds = [],
  onAlternarSeguir,
  mudarTela,
}) {
  const [filtro, setFiltro] = useState('todas');
  const [lidasIds, setLidasIds] = useState([]);

  function marcarTodasComoLidas() {
    setLidasIds(atividades.map((item) => item.id));
  }

  const listaComStatus = atividades.map((item) => ({
    ...item,
    lida: item.lida || lidasIds.includes(item.id),
  }));

  const listaFiltrada = listaComStatus.filter((item) => {
    if (filtro === 'curtidas') return item.tipo === 'curtida';
    if (filtro === 'seguidores') return item.tipo === 'seguidor';
    return true;
  });

  return (
    <div className="app-shell">
      <div className="mobile-frame">
        <header className="page-header">
          <div>
            <p className="page-subtitle">Carinho da comunidade</p>
            <h1 className="page-title">Interações.</h1>
          </div>
          {atividades.length > 0 && (
            <button
              type="button"
              className="section-link"
              onClick={marcarTodasComoLidas}
            >
              Marcar lidas
            </button>
          )}
        </header>

        <div className="tabs-row">
          <button
            type="button"
            className={`tab-pill ${filtro === 'todas' ? 'ativo' : ''}`}
            onClick={() => setFiltro('todas')}
          >
            Todas
          </button>
          <button
            type="button"
            className={`tab-pill ${filtro === 'curtidas' ? 'ativo' : ''}`}
            onClick={() => setFiltro('curtidas')}
          >
            Curtidas
          </button>
          <button
            type="button"
            className={`tab-pill ${filtro === 'seguidores' ? 'ativo' : ''}`}
            onClick={() => setFiltro('seguidores')}
          >
            Seguidores
          </button>
        </div>

        {listaFiltrada.length === 0 ? (
          <p className="page-subtitle" style={{ textAlign: 'center', marginTop: '32px' }}>
            Nenhuma interação por aqui ainda. Quando curtirem, comentarem ou seguirem seus pets, aparecerá aqui!
          </p>
        ) : (
          <div className="interactions-list">
            {listaFiltrada.map((item) => {
              const seguindoDeVolta =
                item.usuarioId && seguindoIds.includes(item.usuarioId);
              return (
                <div
                  key={item.id}
                  className={`interaction-card ${!item.lida ? 'nao-lida' : ''}`}
                >
                  <img
                    src={item.avatar}
                    alt={item.nome}
                    className="suggested-avatar"
                  />

                  <div className="interaction-text">
                    <p>
                      <strong>{item.nome}</strong> {item.texto}
                    </p>
                    <span className="interaction-time">{item.tempo}</span>
                  </div>

                  {item.tipo === 'seguidor' ? (
                    <button
                      type="button"
                      className={`follow-btn ${seguindoDeVolta ? 'seguindo' : ''}`}
                      onClick={() => onAlternarSeguir(item.usuarioId)}
                    >
                      {seguindoDeVolta ? 'Seguindo' : 'Seguir'}
                    </button>
                  ) : (
                    <img
                      src={item.miniatura}
                      alt="Postagem"
                      className="interaction-thumb"
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        <BottomNav
          abaAtiva="interacoes"
          mudarAba={mudarTela}
          abrirCriar={() => mudarTela('criar')}
        />
      </div>
    </div>
  );
}