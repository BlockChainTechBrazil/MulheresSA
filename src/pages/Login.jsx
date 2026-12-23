import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const navigate = useNavigate();
  const {
    contractsConfigured,
    isConnected,
    isWrongNetwork,
    isOwner,
    loading,
    connectWallet,
    switchToSepolia,
    formatAddress,
    account,
  } = useAuth();

  useEffect(() => {
    if (isConnected && !isWrongNetwork) {
      navigate(isOwner ? '/dashboard' : '/client-dashboard', { replace: true });
    }
  }, [isConnected, isWrongNetwork, isOwner, navigate]);

  return (
    <div className="min-h-screen bg-grid-paper flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <h1 className="font-display text-3xl font-extrabold text-brand-ink mb-2">
          B2<span className="text-brand-magenta">BLACK</span>
        </h1>
        <p className="text-brand-ink/60 mb-8">
          Conecte sua carteira para acessar a plataforma. Você entra automaticamente na área
          administrativa ou na área de apoiadora, dependendo da carteira usada.
        </p>

        {!contractsConfigured && (
          <p className="text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
            O contrato ainda não foi publicado nesta versão.
          </p>
        )}

        {isConnected && isWrongNetwork ? (
          <button
            onClick={switchToSepolia}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200"
          >
            Trocar para a rede Sepolia
          </button>
        ) : (
          <button
            onClick={connectWallet}
            disabled={loading || !contractsConfigured}
            className="w-full bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white font-semibold py-4 px-6 rounded-lg hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Conectando...' : 'Conectar carteira'}
          </button>
        )}

        {isConnected && (
          <p className="text-xs text-gray-500 mt-4">Conectada: {formatAddress(account)}</p>
        )}

        <div className="mt-8">
          <button onClick={() => navigate('/')} className="text-gray-500 hover:text-gray-700 text-sm">
            ← Voltar para a página inicial
          </button>
        </div>
      </div>
    </div>
  );
}
