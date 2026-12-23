import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { MUSA_TIERS, tierFromBalance } from '../abis';

const tierColors = {
  aliado: 'from-blue-400 to-blue-600',
  guardiao: 'from-gray-400 to-gray-600',
  articulador: 'from-brand-gold to-brand-gold-light',
  lider: 'from-brand-magenta to-brand-magenta-dark',
};

const narrativeCards = [
  { title: 'Poder de Governança', text: 'Voto direto na direção da plataforma e destaque de projetos favoritos.' },
  { title: 'Benefícios e Status', text: 'Progressão de selo, acesso a conteúdo exclusivo e descontos com parceiros.' },
  { title: 'NFTs e Gamificação', text: 'Certificados de impacto e recompensas por liderança no ecossistema.' },
];

const FanTokenSection = () => {
  const { isConnected, isWrongNetwork, account, getMusaBalance, connectWallet, minVoteBalance } = useAuth();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadBalance = useCallback(async () => {
    if (!isConnected || !account) return;
    setLoading(true);
    try {
      const value = await getMusaBalance(account);
      setBalance(value);
    } finally {
      setLoading(false);
    }
  }, [isConnected, account, getMusaBalance]);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);

  const currentTier = tierFromBalance(balance);
  const currentIndex = currentTier ? MUSA_TIERS.findIndex((t) => t.id === currentTier.id) : -1;
  const nextTier = MUSA_TIERS[currentIndex + 1];

  return (
    <section className="bg-brand-paper py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-4">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-ink mb-3">
            MUSA: de passividade financeira a participação ativa
          </h2>
          <p className="text-brand-ink/70 max-w-2xl mx-auto">
            Quanto mais você investe em mulheres, mais MUSA acumula. Quanto mais MUSA, mais voz você tem.
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 my-10">
          {narrativeCards.map((card) => (
            <div key={card.title} className="brand-card p-5">
              <h3 className="font-display font-bold text-brand-ink text-sm mb-1">{card.title}</h3>
              <p className="text-brand-ink/60 text-sm">{card.text}</p>
            </div>
          ))}
        </div>

        {!isConnected ? (
          <div className="bg-white border border-brand-gold/30 rounded-xl p-6 max-w-md mx-auto text-center">
            <p className="text-brand-ink/80 mb-3">🎫 Conecte sua carteira para ver seu saldo real de MUSA</p>
            <button
              onClick={connectWallet}
              className="px-5 py-2 rounded-full font-semibold text-white bg-gradient-to-r from-brand-magenta to-brand-magenta-dark hover:shadow-lg transition-all"
            >
              Conectar carteira
            </button>
          </div>
        ) : isWrongNetwork ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center max-w-md mx-auto">
            <p className="text-yellow-800">Troque sua carteira para a rede Sepolia para ver seu saldo real.</p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-brand-magenta">{loading ? '...' : balance}</div>
                  <div className="text-brand-ink/60">MUSA acumulado</div>
                </div>
                <div className="text-center">
                  <div className={`text-2xl font-bold bg-gradient-to-r ${currentTier ? tierColors[currentTier.id] : 'from-gray-300 to-gray-400'} bg-clip-text text-transparent`}>
                    {currentTier ? currentTier.label : 'Ainda sem selo'}
                  </div>
                  <div className="text-brand-ink/60">Selo atual</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-brand-ink">{minVoteBalance}+</div>
                  <div className="text-brand-ink/60">MUSA para poder votar em projetos</div>
                </div>
              </div>

              {nextTier && (
                <p className="text-center text-sm text-brand-ink/50 mt-6">
                  Faltam {nextTier.min - balance} MUSA para chegar em "{nextTier.label}".
                </p>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="font-display text-xl font-bold text-brand-ink mb-6 text-center">Selos do MUSA</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {MUSA_TIERS.map((tier, index) => {
                  const isCurrent = currentTier?.id === tier.id;
                  return (
                    <div
                      key={tier.id}
                      className={`relative p-6 rounded-lg border-2 transition-all duration-300 ${
                        isCurrent ? 'border-brand-magenta bg-brand-paper-2 scale-105' : 'border-gray-200 hover:border-brand-gold/40'
                      }`}
                    >
                      {isCurrent && (
                        <div className="absolute -top-2 -right-2 bg-brand-magenta text-white text-xs px-2 py-1 rounded-full">
                          Atual
                        </div>
                      )}
                      <div className="text-center">
                        <div className={`text-xl font-bold bg-gradient-to-r ${tierColors[tier.id]} bg-clip-text text-transparent`}>
                          {tier.label}
                        </div>
                        <div className="text-sm text-brand-ink/60 mt-2">
                          {tier.max === Infinity ? `${tier.min}+ MUSA` : `${tier.min}–${tier.max} MUSA`}
                        </div>
                        {index === 2 && <div className="text-xs text-brand-ink/50 mt-2">Direito a voto</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default FanTokenSection;
