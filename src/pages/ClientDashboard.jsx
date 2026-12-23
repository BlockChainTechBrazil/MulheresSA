import { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import { useProjects } from '../hooks/useProjects';
import { CATEGORY_NAMES, tierFromBalance } from '../abis';

export default function ClientDashboard() {
  const {
    projects,
    projectsLoading,
    account,
    minVoteBalance,
    donateToProject,
    vote,
    hasVoted,
    getVoteCount,
    getMusaBalance,
    refreshProjects,
  } = useProjects();

  const [musaBalance, setMusaBalance] = useState(0);
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const openModal = (title, message, type = 'info') => setModal({ isOpen: true, title, message, type });
  const closeModal = () => setModal((m) => ({ ...m, isOpen: false }));

  const refreshBalance = useCallback(async () => {
    if (!account) return;
    const balance = await getMusaBalance(account);
    setMusaBalance(balance);
  }, [account, getMusaBalance]);

  useEffect(() => {
    refreshBalance();
  }, [refreshBalance]);

  const tier = tierFromBalance(musaBalance);
  const canVote = musaBalance >= minVoteBalance;

  const handleDonate = async (projectId, amount) => {
    try {
      await donateToProject(projectId, amount);
      await Promise.all([refreshProjects(), refreshBalance()]);
      openModal('Apoio registrado!', `Obrigada por apoiar este projeto com ${amount} ETH. Você recebeu um NFT e tokens MUSA.`, 'success');
    } catch (err) {
      openModal('Não foi possível concluir o apoio', err?.reason || err?.message, 'error');
    }
  };

  const handleVote = async (projectId) => {
    try {
      await vote(projectId);
      openModal('Voto registrado!', 'Obrigada por votar neste projeto.', 'success');
    } catch (err) {
      openModal('Não foi possível votar', err?.reason || err?.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-brand-paper p-4">
      <Modal isOpen={modal.isOpen} onClose={closeModal} title={modal.title} message={modal.message} type={modal.type} />
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-brand-ink mb-2 text-center">Projetos para apoio</h1>
          <p className="text-gray-600 text-center">
            Conheça os projetos e escolha um ou mais para apoiar e receber o Fan Token MUSA.
          </p>
        </div>

        <div className="bg-gradient-to-r from-brand-magenta to-brand-magenta-dark rounded-lg shadow-lg p-6 mb-6 text-white flex flex-wrap justify-center items-center gap-6">
          <div className="text-center">
            <p className="text-sm text-white/80 mb-1">Seu saldo MUSA</p>
            <span className="text-3xl font-bold">{musaBalance}</span>
          </div>
          <div className="text-center">
            <p className="text-sm text-white/80 mb-1">Seu selo</p>
            <span className="text-lg font-semibold">{tier ? tier.label : 'Ainda sem selo'}</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-gray-800">Lista de projetos disponíveis</h2>

          {projectsLoading && <p className="text-center text-gray-500 py-6">Carregando projetos...</p>}
          {!projectsLoading && projects.length === 0 && (
            <p className="text-center text-gray-500 py-6">Nenhum projeto ativo no momento.</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <ClientProjectCard
                key={project.id}
                project={project}
                account={account}
                canVote={canVote}
                hasVoted={hasVoted}
                getVoteCount={getVoteCount}
                onDonate={handleDonate}
                onVote={handleVote}
              />
            ))}
          </div>
        </div>

        <p className="text-center text-sm font-semibold text-gray-700 mt-4">
          <strong>Obs:</strong> Com {minVoteBalance}+ Fan Tokens MUSA, você tem o direito de votar no melhor projeto da
          plataforma.
        </p>
      </div>
    </div>
  );
}

function ClientProjectCard({ project, account, canVote, hasVoted, getVoteCount, onDonate, onVote }) {
  const [amount, setAmount] = useState('0.01');
  const [donating, setDonating] = useState(false);
  const [voted, setVoted] = useState(false);
  const [votes, setVotes] = useState(0);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([hasVoted(project.id, account), getVoteCount(project.id)]).then(([didVote, count]) => {
      if (!active) return;
      setVoted(didVote);
      setVotes(count);
    });
    return () => {
      active = false;
    };
  }, [project.id, account, hasVoted, getVoteCount]);

  const submitDonation = async () => {
    const value = Number(amount);
    if (!value || value <= 0) return;
    setDonating(true);
    try {
      await onDonate(project.id, value);
    } finally {
      setDonating(false);
    }
  };

  const submitVote = async () => {
    setVoting(true);
    try {
      await onVote(project.id);
      setVoted(true);
      setVotes((v) => v + 1);
    } finally {
      setVoting(false);
    }
  };

  return (
    <div className="bg-gray-100 rounded-lg shadow p-4 border hover:shadow-md transition-shadow flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between mb-2 gap-2">
          <h3 className="text-lg font-bold text-gray-800 leading-tight">{project.name}</h3>
          <span className="flex-shrink-0 px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            {CATEGORY_NAMES[project.category]}
          </span>
        </div>
        <p className="text-sm text-gray-600 mb-4">{project.description}</p>
        <p className="text-xs text-gray-500 mb-4">{votes} voto(s) da comunidade</p>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <input
          type="number"
          min="0.0001"
          step="0.0001"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full text-sm px-2 py-1.5 border border-gray-300 rounded-lg"
          aria-label="Valor em ETH"
        />
        <button
          onClick={submitDonation}
          disabled={donating}
          className="shrink-0 py-1.5 px-3 rounded-lg font-semibold text-sm bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white hover:shadow-lg transition-all disabled:opacity-60"
        >
          {donating ? 'Enviando...' : 'Apoiar'}
        </button>
      </div>

      <button
        onClick={submitVote}
        disabled={!canVote || voted || voting}
        title={!canVote ? 'É preciso ter o mínimo de MUSA para votar' : undefined}
        className="w-full py-1.5 px-2 rounded-lg font-semibold text-sm bg-brand-ink text-white hover:bg-brand-magenta-dark disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {voted ? 'Você já votou' : voting ? 'Votando...' : 'Votar neste projeto'}
      </button>
    </div>
  );
}
