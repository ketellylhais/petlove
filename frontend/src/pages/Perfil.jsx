import { useState, useRef } from 'react';
import mascote from '../assets/mascote.png';
import { API_URL } from '../services/api';
import BottomNav from '../components/BottomNav';
import './AppPages.css';

export default function Perfil({
  usuario,
  onAtualizarUsuario,
  postagensUsuario,
  postagensSalvas = [],
  seguidoresCount = 0,
  seguindoCount = 0,
  meusPets,
  onAdicionarPet,
  onRemoverPet,
  onAbrirPost,
  onCurtir,
  mudarTela,
}) {
  const [abaPerfil, setAbaPerfil] = useState('publicacoes');
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [gerenciandoPets, setGerenciandoPets] = useState(false);
  const [petFiltrado, setPetFiltrado] = useState(null);

  const [nome, setNome] = useState(usuario.nome);
  const [bio, setBio] = useState(usuario.bio || '');
  const [localizacao, setLocalizacao] = useState(usuario.localizacao || '');
  const [avatarPreview, setAvatarPreview] = useState(usuario.avatar || mascote);
  const [avatarArquivo, setAvatarArquivo] = useState(null);
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const avatarInputRef = useRef(null);

  const [novoPetNome, setNovoPetNome] = useState('');
  const [novoPetArquivo, setNovoPetArquivo] = useState(null);
  const petFotoInputRef = useRef(null);

  function handleTrocarAvatar(e) {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarArquivo(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  }

  async function salvarPerfil(e) {
    e.preventDefault();
    setSalvandoPerfil(true);

    try {
      const formData = new FormData();
      formData.append('nome', nome);
      formData.append('bio', bio);
      formData.append('localizacao', localizacao);
      if (avatarArquivo) {
        formData.append('avatar', avatarArquivo);
      }

      const resposta = await fetch(`${API_URL}/auth/usuario/${usuario.id}`, {
        method: 'PUT',
        body: formData,
      });

      if (resposta.ok) {
        const { usuario: atualizado } = await resposta.json();
        onAtualizarUsuario(atualizado);
        setEditandoPerfil(false);
      }
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
    } finally {
      setSalvandoPerfil(false);
    }
  }

  async function salvarNovoPet(e) {
    e.preventDefault();
    if (!novoPetNome.trim()) return;

    await onAdicionarPet({
      nome: novoPetNome.trim(),
      arquivo: novoPetArquivo,
    });
    setNovoPetNome('');
    setNovoPetArquivo(null);
  }

  const basePosts = abaPerfil === 'salvos' ? postagensSalvas : postagensUsuario;
  const postsExibidos =
    abaPerfil === 'publicacoes' && petFiltrado
      ? basePosts.filter((p) => p.petNome.toLowerCase() === petFiltrado.toLowerCase())
      : basePosts;

  return (
    <div className="app-shell">
      <div className="mobile-frame">
        <header className="page-header">
          <h1 className="page-title">Meu perfil.</h1>
          <button
            type="button"
            className="icon-circle-btn settings-gear-btn"
            onClick={() => mudarTela('configuracoes')}
            title="Configurações"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </header>

        <div className="profile-user-row">
          <img
            src={usuario.avatar || mascote}
            alt={usuario.nome}
            className="profile-avatar"
            onError={(e) => {
              e.currentTarget.src = mascote;
            }}
          />
          <div>
            <h2 className="profile-name">{usuario.nome}</h2>
            <p className="profile-handle">{usuario.arroba}</p>
          </div>
        </div>

        <p className="profile-bio">
          {usuario.bio || 'Adicione uma bio contando sobre você e seus pets.'}
        </p>
        {usuario.localizacao && (
          <p className="profile-location">📍 {usuario.localizacao}</p>
        )}

        <div className="stats-row">
          <div>
            <div className="stat-value">{postagensUsuario.length}</div>
            <div className="stat-label">publicações</div>
          </div>
          <div>
            <div className="stat-value">{seguidoresCount}</div>
            <div className="stat-label">seguidores</div>
          </div>
          <div>
            <div className="stat-value">{seguindoCount}</div>
            <div className="stat-label">seguindo</div>
          </div>
        </div>

        <button
          type="button"
          className="edit-profile-btn"
          onClick={() => setEditandoPerfil(!editandoPerfil)}
        >
          ✎ {editandoPerfil ? 'Cancelar edição' : 'Editar perfil'}
        </button>

        {editandoPerfil && (
          <form className="inline-box" onSubmit={salvarPerfil}>
            <div className="inline-box-header">
              <strong>Editar informações</strong>
              <button
                type="button"
                className="section-link"
                onClick={() => avatarInputRef.current?.click()}
              >
                Trocar foto
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleTrocarAvatar}
                style={{ display: 'none' }}
              />
            </div>

            {avatarArquivo && (
              <img
                src={avatarPreview}
                alt="Prévia avatar"
                style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover' }}
              />
            )}

            <input
              type="text"
              className="mini-input"
              placeholder="Seu nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
            <textarea
              className="mini-input"
              rows={2}
              placeholder="Sua bio..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
            <input
              type="text"
              className="mini-input"
              placeholder="Cidade, Estado"
              value={localizacao}
              onChange={(e) => setLocalizacao(e.target.value)}
            />
            <button type="submit" className="auth-button" disabled={salvandoPerfil}>
              {salvandoPerfil ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </form>
        )}

        <div className="section-header-row">
          <span className="section-title">
            Meus pets {petFiltrado ? `(mostrando ${petFiltrado})` : ''}
          </span>
          <button
            type="button"
            className="section-link"
            onClick={() => setGerenciandoPets(!gerenciandoPets)}
          >
            {gerenciandoPets ? 'Concluir' : '+ Gerenciar'}
          </button>
        </div>

        <div className="pets-chips-row">
          {meusPets.length === 0 ? (
            <p className="page-subtitle">Nenhum pet cadastrado ainda.</p>
          ) : (
            meusPets.map((pet) => {
              const ativo = petFiltrado === pet.nome;
              return (
                <div
                  key={pet.id}
                  className={`pet-chip ${ativo ? 'selecionado' : ''}`}
                  onClick={() => setPetFiltrado(ativo ? null : pet.nome)}
                >
                  <img
                    src={pet.foto || mascote}
                    alt={pet.nome}
                    className="pet-chip-img"
                  />
                  <span>{pet.nome}</span>
                  {gerenciandoPets && (
                    <button
                      type="button"
                      className="remove-pet-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (ativo) setPetFiltrado(null);
                        onRemoverPet(pet.id);
                      }}
                      title="Remover pet"
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        {gerenciandoPets && (
          <form className="inline-box" onSubmit={salvarNovoPet}>
            <strong>Adicionar novo pet</strong>
            <input
              type="text"
              className="mini-input"
              placeholder="Nome do pet"
              value={novoPetNome}
              onChange={(e) => setNovoPetNome(e.target.value)}
              required
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="pet-chip"
                onClick={() => petFotoInputRef.current?.click()}
              >
                📷 {novoPetArquivo ? 'Foto selecionada ✓' : 'Escolher foto do pet'}
              </button>
              <input
                ref={petFotoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => setNovoPetArquivo(e.target.files?.[0] || null)}
                style={{ display: 'none' }}
              />
            </div>
            <button type="submit" className="auth-button">
              Adicionar pet
            </button>
          </form>
        )}

        <div className="tabs-row">
          <button
            type="button"
            className={`tab-pill ${abaPerfil === 'publicacoes' ? 'ativo' : ''}`}
            onClick={() => setAbaPerfil('publicacoes')}
          >
            Publicações
          </button>
          <button
            type="button"
            className={`tab-pill ${abaPerfil === 'salvos' ? 'ativo' : ''}`}
            onClick={() => setAbaPerfil('salvos')}
          >
            Salvos
          </button>
        </div>

        {postsExibidos.length === 0 ? (
          <p className="page-subtitle" style={{ textAlign: 'center', marginTop: '20px' }}>
            {abaPerfil === 'salvos'
              ? 'Você ainda não salvou nenhuma publicação.'
              : petFiltrado
              ? `Nenhuma foto encontrada para ${petFiltrado}.`
              : 'Você ainda não publicou nenhuma foto. Clique no + abaixo para postar!'}
          </p>
        ) : (
          <div className="posts-masonry">
            {postsExibidos.map((post) => {
              const jaCurtiu =
                post.curtidasUsuarios?.includes(usuario?.id) || post.curtido;

              return (
                <article key={post.id} className="post-card">
                  <img
                    src={post.imagem}
                    alt={post.petNome}
                    className="post-image"
                    style={{ height: '185px', cursor: 'pointer' }}
                    onClick={() => onAbrirPost(post)}
                    onDoubleClick={() => onCurtir(post.id, true)}
                  />
                  <div className="post-header-row">
                    <span className="post-pet-name">{post.petNome}</span>
                    <button
                      type="button"
                      className={`like-btn ${jaCurtiu ? 'curtido' : ''}`}
                      onClick={() => onCurtir(post.id, false)}
                    >
                      <span>{jaCurtiu ? '♥' : '♡'}</span>
                      <span>{post.curtidas}</span>
                    </button>
                  </div>
                  <p className="post-caption">{post.legenda}</p>
                </article>
              );
            })}
          </div>
        )}

        <BottomNav
          abaAtiva="perfil"
          mudarAba={mudarTela}
          abrirCriar={() => mudarTela('criar')}
        />
      </div>
    </div>
  );
}