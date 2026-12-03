# 🐾 PetLove — Rede Social para Tutores e Pets

O **PetLove** é uma aplicação web full-stack desenvolvida para que tutores compartilhem momentos do dia a dia de seus animais de estimação, descubram novos perfis na comunidade e interajam por meio de curtidas, comentários e conexões.

---

## ✨ Funcionalidades

- **Autenticação e Segurança:** Cadastro e login de usuários com senhas criptografadas (`bcryptjs`), autenticação via JWT e alteração segura de senha nas configurações (mediante confirmação da senha atual).
- **Feed Social Interativo:** Visualização de publicações da comunidade, opção de curtir fotos (inclusive com duplo clique), salvar postagens favoritas e comentar em tempo real.
- **Gestão de Publicações:** Criação de novas postagens com upload de imagens e legenda associadas a um pet, além de exclusão segura de publicações próprias (removendo tanto o registro no banco quanto o arquivo de mídia no servidor).
- **Perfil do Tutor e Pets:** Edição de informações do perfil (nome, bio, localização e foto de avatar), cadastro e gerenciamento de múltiplos pets por usuário e galeria com publicações próprias e salvas.
- **Explorar e Perfis Públicos:** Busca dinâmica por usuários, `@arroba`, pets ou legendas, visualização de perfis públicos de outros tutores e sistema de seguir/deixar de seguir.
- **Notificações:** Central de atividades notificando novos seguidores, curtidas e comentários recebidos.

---

## 🛠️ Tecnologias Utilizadas

### Front-end
- **React** (Vite)
- **CSS3** (layout responsivo em formato mobile-first)
- **Fetch API** para comunicação REST com o back-end

### Back-end
- **Node.js** & **Express**
- **Prisma ORM (v7)** com adaptador `@prisma/adapter-better-sqlite3`
- **SQLite** (`dev.db`) para persistência relacional
- **Multer** para upload e armazenamento local de imagens (`/uploads`)
- **Bcryptjs** & **JSON Web Token (JWT)** para autenticação

---

## 📁 Estrutura de Pastas

```text
petlove/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma       # Modelagem das entidades (Usuario, Pet, Postagem, etc.)
│   ├── src/
│   │   ├── lib/
│   │   │   └── prisma.js       # Configuração do PrismaClient com SQLite
│   │   └── routes/
│   │       ├── authRoutes.js   # Rotas de autenticação, perfil, pets, seguidores e notificações
│   │       └── postRoutes.js   # Rotas de feed, upload, exclusão, curtidas, salvos e comentários
│   ├── uploads/                # Armazenamento local das imagens enviadas
│   ├── prisma7.config.ts       # Configuração do Prisma 7
│   ├── server.js               # Ponto de entrada da API Express
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── assets/             # Imagens e ícones estáticos
    │   ├── components/         # BottomNav, PostModal, etc.
    │   ├── pages/              # Login, Cadastro, Feed, Explorar, Perfil, PerfilPublico, etc.
    │   ├── services/           # Configuração da URL base da API
    │   └── App.jsx             # Gerenciamento de estado global e navegação
    └── package.json
```

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos
- **Node.js** (v18 ou superior) instalado
- **npm** ou **yarn**

### 1. Clonar o repositório
```bash
git clone https://github.com/seu-usuario/petlove.git
cd petlove
```

### 2. Configurar e iniciar o Back-end
```bash
cd backend
npm install
```

Crie um arquivo `.env` na pasta `backend` com as seguintes variáveis:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="sua_chave_secreta_aqui"
```

Sincronize o banco de dados SQLite, gere o Prisma Client e inicie o servidor:
```bash
npx prisma db push --config=./prisma7.config.ts
npx prisma generate --config=./prisma7.config.ts
node server.js
```
O back-end estará rodando em `http://localhost:3001`.

### 3. Configurar e iniciar o Front-end
Em um novo terminal, acesse a pasta `frontend`:
```bash
cd frontend
npm install
npm run dev
```
A aplicação estará disponível em `http://localhost:5173`.

---

## 🗄️ Modelagem do Banco de Dados

O banco relacional conta com 8 entidades principais gerenciadas pelo Prisma:
- **Usuario:** dados de acesso, perfil, avatar, bio e localização.
- **Pet:** animais vinculados a cada tutor.
- **Postagem:** fotos, legendas e vínculo com o pet/autor.
- **Curtida** & **Salvo:** interações de engajamento nas postagens.
- **Comentario:** comentários realizados pelos usuários nas fotos.
- **Seguidor:** relacionamento de seguidor/seguido entre tutores.
- **Notificacao:** histórico de alertas de interação entre usuários.