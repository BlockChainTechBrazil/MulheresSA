import { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import AdminNav from '../components/AdminNav';
import { useAuth } from '../hooks/useAuth';

const fieldDefs = [
  {
    key: 'feeBps',
    label: 'Taxa da plataforma',
    hint: 'Em pontos-base (100 = 1%). Teto de 2000 (20%).',
    format: (v) => `${(Number(v) / 100).toFixed(2)}%`,
  },
  {
    key: 'minDonation',
    label: 'Apoio mínimo',
    hint: 'Valor mínimo aceito por apoio, em ETH.',
    format: (v) => `${v} ETH`,
  },
  {
    key: 'tokensDivisor',
    label: 'Conversão para MUSA',
    hint: 'Quantos ETH equivalem a 1 MUSA (ex: 0.001 = 1 MUSA a cada 0.001 ETH doado).',
    format: (v) => `${v} ETH por 1 MUSA`,
  },
  {
    key: 'minVoteBalance',
    label: 'Saldo mínimo para votar',
    hint: 'Quantidade de MUSA necessária para votar em um projeto.',
    format: (v) => `${v} MUSA`,
  },
];

export default function Settings() {
  const {
    contractsConfigured,
    getSettings,
    updateFeeBps,
    updateTreasury,
    updateMinDonation,
    updateTokensDivisor,
    updateMinVoteBalance,
    pausePlatform,
    unpausePlatform,
  } = useAuth();

  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [savingKey, setSavingKey] = useState(null);
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const openModal = (title, message, type = 'info') => setModal({ isOpen: true, title, message, type });
  const closeModal = () => setModal((m) => ({ ...m, isOpen: false }));

  const load = useCallback(async () => {
    if (!contractsConfigured) return;
    setLoading(true);
    try {
      const data = await getSettings();
      setSettings(data);
      setDrafts({
        feeBps: String(data.feeBps),
        minDonation: data.minDonation,
        tokensDivisor: data.tokensDivisor,
        minVoteBalance: String(data.minVoteBalance),
        treasury: data.treasury,
      });
    } catch (err) {
      openModal('Não foi possível carregar as configurações', err?.reason || err?.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [contractsConfigured, getSettings]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (key) => {
    setSavingKey(key);
    try {
      if (key === 'feeBps') await updateFeeBps(Number(drafts.feeBps));
      if (key === 'minDonation') await updateMinDonation(drafts.minDonation);
      if (key === 'tokensDivisor') await updateTokensDivisor(drafts.tokensDivisor);
      if (key === 'minVoteBalance') await updateMinVoteBalance(Number(drafts.minVoteBalance));
      if (key === 'treasury') await updateTreasury(drafts.treasury);
      await load();
      openModal('Configuração atualizada', 'O valor já está valendo para as próximas transações.', 'success');
    } catch (err) {
      openModal('Não foi possível salvar', err?.reason || err?.message, 'error');
    } finally {
      setSavingKey(null);
    }
  };

  const togglePause = async () => {
    setSavingKey('pause');
    try {
      if (settings.paused) {
        await unpausePlatform();
        openModal('Plataforma reativada', 'Apoios e criação de projetos voltaram a funcionar.', 'success');
      } else {
        await pausePlatform();
        openModal('Plataforma pausada', 'Nenhum apoio ou projeto novo pode ser criado até você reativar.', 'warning');
      }
      await load();
    } catch (err) {
      openModal('Não foi possível alterar a pausa', err?.reason || err?.message, 'error');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="min-h-screen bg-brand-paper p-4">
      <Modal isOpen={modal.isOpen} onClose={closeModal} title={modal.title} message={modal.message} type={modal.type} />
      <div className="max-w-3xl mx-auto">
        <AdminNav />

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="font-display text-2xl font-bold text-brand-ink mb-1">Configurações do contrato</h1>
          <p className="text-brand-ink/60 text-sm">
            Essas alterações valem para todas as próximas transações. A carteira conectada precisa ser a
            administradora ({'owner()'}) do contrato.
          </p>
        </div>

        {loading && !settings && <p className="text-center text-brand-ink/50 py-6">Carregando configurações...</p>}

        {settings && (
          <>
            <div className={`rounded-lg p-6 mb-6 border-2 ${settings.paused ? 'bg-red-50 border-red-200' : 'bg-white border-green-200'}`}>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="font-display font-bold text-brand-ink">Pausa de emergência</h2>
                  <p className="text-sm text-brand-ink/60">
                    Status atual: <strong>{settings.paused ? 'Pausado' : 'Em funcionamento'}</strong>. Enquanto pausado,
                    ninguém consegue apoiar projetos ou criar novos projetos.
                  </p>
                </div>
                <button
                  onClick={togglePause}
                  disabled={savingKey === 'pause'}
                  className={`px-5 py-2 rounded-full font-semibold text-white transition-all disabled:opacity-60 ${
                    settings.paused ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {savingKey === 'pause' ? 'Aplicando...' : settings.paused ? 'Reativar plataforma' : 'Pausar plataforma'}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="font-display font-bold text-brand-ink mb-1">Endereço do cofre (treasury)</h2>
              <p className="text-sm text-brand-ink/60 mb-3">Para onde vai a taxa retida em cada apoio.</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={drafts.treasury ?? ''}
                  onChange={(e) => setDrafts((d) => ({ ...d, treasury: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                />
                <button
                  onClick={() => save('treasury')}
                  disabled={savingKey === 'treasury'}
                  className="shrink-0 px-4 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-brand-magenta to-brand-magenta-dark hover:shadow-lg transition-all disabled:opacity-60"
                >
                  {savingKey === 'treasury' ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 grid gap-6">
              {fieldDefs.map((field) => (
                <div key={field.key} className="border-b border-brand-ink/10 pb-6 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-display font-bold text-brand-ink">{field.label}</h3>
                    <span className="text-xs text-brand-ink/50">Atual: {field.format(settings[field.key])}</span>
                  </div>
                  <p className="text-sm text-brand-ink/60 mb-3">{field.hint}</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={drafts[field.key] ?? ''}
                      onChange={(e) => setDrafts((d) => ({ ...d, [field.key]: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <button
                      onClick={() => save(field.key)}
                      disabled={savingKey === field.key}
                      className="shrink-0 px-4 py-2 rounded-lg font-semibold text-brand-ink border-2 border-brand-gold hover:bg-brand-paper-2 transition-all disabled:opacity-60"
                    >
                      {savingKey === field.key ? 'Salvando...' : 'Salvar'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
