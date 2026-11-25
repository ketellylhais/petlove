import { useState } from 'react';
import Login from './pages/Login.jsx';
import Cadastro from './pages/Cadastro.jsx';

export default function App() {
  const [telaAtual, setTelaAtual] = useState('login');

  return telaAtual === 'login' ? (
    <Login irParaCadastro={() => setTelaAtual('cadastro')} />
  ) : (
    <Cadastro irParaLogin={() => setTelaAtual('login')} />
  );
}
