import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const walletIcon = (
  <svg
    className="w-4 h-4 mr-1 inline-block"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M17 9V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2m2-4h-6m6 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"
    />
  </svg>
);

const ConnectWallet = ({ buttonStyle = 'px-5 py-2' }) => {
  const navigate = useNavigate();
  const { isConnected, isOwner, account, loading, connectWallet, disconnectWallet, formatAddress } = useAuth();

  const baseClasses = `flex items-center gap-2 ${buttonStyle} rounded-full font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-magenta/40 hover:scale-105`;

  if (isConnected) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={`${baseClasses} bg-brand-paper-2 text-brand-ink border border-brand-ink/10 hover:shadow-md`}
          style={{ minWidth: 120 }}
          onClick={() => navigate(isOwner ? '/dashboard' : '/client-dashboard')}
          title="Ir para o seu painel"
        >
          {walletIcon}
          <span>{formatAddress(account)}</span>
        </button>
        <button
          type="button"
          onClick={disconnectWallet}
          className="text-xs text-brand-ink/60 hover:text-brand-ink underline"
        >
          Sair
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      className={`${baseClasses} bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white shadow-lg hover:shadow-xl`}
      onClick={connectWallet}
      disabled={loading}
      style={{ minWidth: 120 }}
    >
      {walletIcon}
      <span>{loading ? 'Conectando...' : 'Conectar'}</span>
    </button>
  );
};

export default ConnectWallet;
