export default function BottomNav({ abaAtiva, mudarAba, abrirCriar }) {
    return (
        <nav className="bottom-nav">
            <button
                type="button"
                className={`nav-item ${abaAtiva === 'feed' ? 'ativo' : ''}`}
                onClick={() => mudarAba('feed')}
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                <span>Início</span>
            </button>

            <button
                type="button"
                className={`nav-item ${abaAtiva === 'explorar' ? 'ativo' : ''}`}
                onClick={() => mudarAba('explorar')}
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <span>Explorar</span>
            </button>

            <button
                type="button"
                className="nav-add-btn"
                onClick={abrirCriar}
                aria-label="Criar publicação"
            >
                +
            </button>

            <button
                type="button"
                className={`nav-item ${abaAtiva === 'interacoes' ? 'ativo' : ''}`}
                onClick={() => mudarAba('interacoes')}
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                <span>Interações</span>
            </button>

            <button
                type="button"
                className={`nav-item ${abaAtiva === 'perfil' ? 'ativo' : ''}`}
                onClick={() => mudarAba('perfil')}
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
                <span>Perfil</span>
            </button>
        </nav>
    );
}