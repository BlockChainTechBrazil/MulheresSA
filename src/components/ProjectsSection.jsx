import { useState } from 'react';
import { useProjects } from '../hooks/useProjects';
import { CATEGORY_NAMES } from '../abis';
import Modal from './Modal';

const ProjectsSection = () => {
  const {
    projects,
    projectsLoading,
    contractsConfigured,
    isConnected,
    isWrongNetwork,
    connectWallet,
    switchToSepolia,
    donateToProject,
    refreshProjects,
  } = useProjects();

  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const closeModal = () => setModal((m) => ({ ...m, isOpen: false }));

  const handleDonate = async (projectId, amount) => {
    try {
      await donateToProject(projectId, amount);
      await refreshProjects();
      setModal({
        isOpen: true,
        title: 'Apoio registrado!',
        message: `Obrigado por apoiar este projeto com ${amount} ETH. Você recebeu um NFT de comprovante e tokens MUSA.`,
        type: 'success',
      });
    } catch (error) {
      setModal({
        isOpen: true,
        title: 'Não foi possível concluir o apoio',
        message: error?.reason || error?.message || 'Tente novamente em instantes.',
        type: 'error',
      });
    }
  };

  if (!contractsConfigured) {
    return (
      <div className="bg-brand-paper py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-brand-ink mb-4">Projetos</h2>
          <p className="text-lg text-gray-600">
            A plataforma ainda não foi publicada em nenhuma rede. Assim que o contrato for implantado,
            os projetos aparecem aqui automaticamente.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand-paper py-16">
      <Modal isOpen={modal.isOpen} onClose={closeModal} title={modal.title} message={modal.message} type={modal.type} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-brand-ink mb-4">Projetos</h2>
          <p className="text-xl text-gray-600 mb-8">Apoie e ganhe Fan Tokens MUSA</p>
        </div>

        {!isConnected && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-md mx-auto mb-10 text-center">
            <p className="text-blue-800 mb-3">🔗 Conecte sua carteira para apoiar os projetos abaixo</p>
            <button
              onClick={connectWallet}
              className="px-5 py-2 bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Conectar carteira
            </button>
          </div>
        )}

        {isConnected && isWrongNetwork && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 max-w-md mx-auto mb-10 text-center">
            <p className="text-yellow-800 mb-3">Sua carteira está em outra rede. Este é um ambiente de testes na Sepolia.</p>
            <button
              onClick={switchToSepolia}
              className="px-5 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-semibold transition-colors"
            >
              Trocar para Sepolia
            </button>
          </div>
        )}

        {projectsLoading && <p className="text-center text-gray-500 mb-8">Carregando projetos...</p>}

        {!projectsLoading && projects.length === 0 && (
          <p className="text-center text-gray-500 mb-8">Nenhum projeto ativo no momento.</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              canDonate={isConnected && !isWrongNetwork}
              onDonate={handleDonate}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const ProjectCard = ({ project, canDonate, onDonate }) => {
  const [showForm, setShowForm] = useState(false);
  const [amount, setAmount] = useState('0.01');
  const [submitting, setSubmitting] = useState(false);

  const daysLeft = Math.max(0, Math.ceil((new Date(project.deadline) - new Date()) / (1000 * 60 * 60 * 24)));
  const progress = (parseFloat(project.raised) / parseFloat(project.target)) * 100;

  const categoryColors = {
    0: 'bg-purple-100 text-purple-800',
    1: 'bg-blue-100 text-blue-800',
    2: 'bg-pink-100 text-pink-800',
    3: 'bg-red-100 text-red-800',
    4: 'bg-green-100 text-green-800',
    5: 'bg-yellow-100 text-yellow-800',
  };

  const submit = async () => {
    const value = Number(amount);
    if (!value || value <= 0) return;
    setSubmitting(true);
    try {
      await onDonate(project.id, value);
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col justify-between" style={{ minHeight: '260px' }}>
      <div className="p-3">
        <div className="flex items-center justify-between mb-1">
          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${categoryColors[project.category] || 'bg-gray-100 text-gray-800'}`}>
            {CATEGORY_NAMES[project.category]}
          </span>
          <span className={`text-xs font-medium ${daysLeft > 7 ? 'text-green-600' : daysLeft > 0 ? 'text-orange-600' : 'text-red-600'}`}>
            {daysLeft > 0 ? `${daysLeft} dias restantes` : 'Expirado'}
          </span>
        </div>

        <h3 className="text-base font-bold text-brand-ink mb-1">{project.name}</h3>
        <p className="text-gray-600 text-xs mb-2 line-clamp-2" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {project.description}
        </p>

        <div className="mb-2">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>{parseFloat(project.raised).toFixed(4)} ETH</span>
            <span>{parseFloat(project.target).toFixed(4)} ETH</span>
          </div>
          <div className="bg-gray-200 rounded-full h-1.5">
            <div
              className="bg-gradient-to-r from-brand-magenta to-brand-gold h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(progress, 100)}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>{progress.toFixed(1)}% da meta</span>
            <span>{project.donors} apoiadores</span>
          </div>
        </div>
      </div>

      <div className="px-3 pb-3">
        {showForm ? (
          <div className="flex items-center gap-2">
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
              onClick={submit}
              disabled={submitting}
              className="shrink-0 py-1.5 px-3 rounded-lg font-semibold text-sm bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white hover:shadow-lg transition-all disabled:opacity-60"
            >
              {submitting ? 'Enviando...' : 'Confirmar'}
            </button>
          </div>
        ) : (
          <button
            className="w-full py-1.5 px-2 rounded-lg font-semibold text-sm bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!canDonate}
            title={!canDonate ? 'Conecte sua carteira na rede Sepolia para apoiar' : undefined}
            onClick={() => setShowForm(true)}
          >
            Apoiar Agora
          </button>
        )}
      </div>
    </div>
  );
};

export default ProjectsSection;
