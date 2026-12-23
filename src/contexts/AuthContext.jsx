import { AuthContext } from './AuthContextDefinition.js';
import { useWeb3Contracts } from '../hooks/useContracts';

// Fonte única de conexão com a carteira/contratos: tudo que useWeb3Contracts()
// expõe (account, isConnected, isOwner, contracts, funções de leitura/escrita)
// fica disponível em qualquer componente via useAuth(), sem cada um abrir sua
// própria instância desconectada do resto do app.
export const AuthProvider = ({ children }) => {
  const web3 = useWeb3Contracts();

  return <AuthContext.Provider value={web3}>{children}</AuthContext.Provider>;
};
