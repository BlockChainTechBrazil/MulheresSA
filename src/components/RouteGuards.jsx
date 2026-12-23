import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function CenteredMessage({ title, message, children }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <h1 className="font-display text-xl font-bold text-brand-ink mb-2">{title}</h1>
        <p className="text-brand-ink/60 mb-6">{message}</p>
        {children}
      </div>
    </div>
  );
}

function ConnectionGate({ children }) {
  const { contractsConfigured, isConnected, isWrongNetwork, connectWallet, switchToSepolia, loading } = useAuth();

  if (!contractsConfigured) {
    return (
      <CenteredMessage
        title="Plataforma ainda não publicada"
        message="O contrato ainda não foi configurado nesta versão. Assim que ele for publicado numa rede de testes, esta área fica disponível."
      />
    );
  }

  if (!isConnected) {
    return (
      <CenteredMessage
        title="Conecte sua carteira"
        message="Esta área exige uma carteira Web3 conectada (MetaMask ou compatível)."
      >
        <button
          onClick={connectWallet}
          disabled={loading}
          className="w-full py-3 px-6 bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-60"
        >
          {loading ? 'Conectando...' : 'Conectar carteira'}
        </button>
      </CenteredMessage>
    );
  }

  if (isWrongNetwork) {
    return (
      <CenteredMessage
        title="Rede errada"
        message="Esta é uma versão de testes. Troque sua carteira para a rede Sepolia para continuar."
      >
        <button
          onClick={switchToSepolia}
          className="w-full py-3 px-6 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-xl transition-colors"
        >
          Trocar para Sepolia
        </button>
      </CenteredMessage>
    );
  }

  return children;
}

export function RequireWallet({ children }) {
  return <ConnectionGate>{children}</ConnectionGate>;
}

export function RequireOwner({ children }) {
  return (
    <ConnectionGate>
      <OwnerGate>{children}</OwnerGate>
    </ConnectionGate>
  );
}

function OwnerGate({ children }) {
  const { isOwner, formatAddress, account } = useAuth();

  if (!isOwner) {
    return (
      <CenteredMessage
        title="Acesso restrito"
        message={`A carteira conectada (${formatAddress(account)}) não é a administradora desta plataforma.`}
      >
        <Link
          to="/"
          className="inline-block w-full py-3 px-6 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-xl transition-colors"
        >
          Voltar para a página inicial
        </Link>
      </CenteredMessage>
    );
  }

  return children;
}
