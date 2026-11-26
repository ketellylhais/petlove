import { useState, useRef } from 'react';
import mascote from '../assets/mascote.png';
import BottomNav from '../components/BottomNav';
import './AppPages.css';

export default function Perfil({
    usuario,
    onAtualizarUsuario,
    postagensUsuario,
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

    // Estados do formulário de edição de perfil
    const [nome, setNome] = useState(usuario.nome);
    const [arroba, setArroba] = useState(usuario.arroba);
    const [bio, setBio] = useState(usuario.bio || '');
    const [localizacao, setLocalizacao] = useState(usuario.localizacao || '');
    const [avatar, setAvatar] = useState(usuario.avatar || mascote);
    const avatarInputRef = useRef(null);

    // Estados do formulário de novo pet
    const [novoPetNome, setNovoPetNome] = useState('');
    const [novoPetFoto, setNovoPetFoto] = useState('');
    const petFotoInputRef = useRef(null);

    function handleTrocarAvatar(e) {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatar(reader.result);
            };
            reader.readAsDataURL(file);
        }
    }

    function salvarPerfil(e) {
        e.preventDefault();
        onAtualizarUsuario({
            ...usuario,
            nome,
            arroba: arroba.startsWith('@') ? arroba : `@${arroba}`,
            bio,
            localizacao,
            avatar,
        });
        setEditandoPerfil(false);
    }

    function handleFotoNovoPet(e) {
        const file = e.target.files?.[0];
        if (file) {
            setNovoPetFoto(URL.createObjectURL(file));
        }
    }

    function salvarNovoPet(e) {
        e.preventDefault();
        if (!novoPetNome.trim()) return;
        onAdicionarPet({
            id: Date.now(),
            nome: novoPetNome.trim(),
            foto: novoPetFoto || mascote,
        });
        setNovoPetNome('');
        setNovoPetFoto('');
    }

    const postsExibidos = petFiltrado
        ? postagensUsuario.filter(
            (p) => p.petNome.toLowerCase() === petFiltrado.toLowerCase()
        )
        : postagensUsuario;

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

                {/* Dados do Usuário */}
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
                        <div className="stat-value">0</div>
                        <div className="stat-label">seguidores</div>
                    </div>
                    <div>
                        <div className="stat-value">0</div>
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

                {/* Formulário inline de Edição de Perfil */}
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

                        <input
                            type="text"
                            className="mini-input"
                            placeholder="Seu nome"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            required
                        />
                        <input
                            type="text"
                            className="mini-input"
                            placeholder="@usuario"
                            value={arroba}
                            onChange={(e) => setArroba(e.target.value)}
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
                        <button type="submit" className="auth-button">
                            Salvar alterações
                        </button>
                    </form>
                )}

                {/* Seção Meus Pets (clique no pet para filtrar as fotos dele) */}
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
                                    onClick={() =>
                                        setPetFiltrado(ativo ? null : pet.nome)
                                    }
                                >
                                    <img src={pet.foto} alt={pet.nome} className="pet-chip-img" />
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

                {/* Formulário para adicionar novo pet */}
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
                                📷 {novoPetFoto ? 'Foto selecionada ✓' : 'Escolher foto do pet'}
                            </button>
                            <input
                                ref={petFotoInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFotoNovoPet}
                                style={{ display: 'none' }}
                            />
                        </div>
                        <button type="submit" className="auth-button">
                            Adicionar pet
                        </button>
                    </form>
                )}

                {/* Abas Publicações / Salvos */}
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
                        {petFiltrado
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