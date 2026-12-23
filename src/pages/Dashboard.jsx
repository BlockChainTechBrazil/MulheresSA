import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Modal from '../components/Modal';
import AdminNav from '../components/AdminNav';
import { useProjects } from '../hooks/useProjects';
import { CATEGORY_NAMES } from '../abis';

const emptyForm = { name: '', description: '', category: 0, target: '0.1', deadline: '' };

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { projects, stats, projectsLoading, setProjectActive, createProject, refreshProjects } =
    useProjects({ includeInactive: true });

  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const openModal = (title, message, type = 'info') => setModal({ isOpen: true, title, message, type });
  const closeModal = () => setModal((m) => ({ ...m, isOpen: false }));

  const [showForm, setShowForm] = useState(searchParams.get('new') === '1');
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const closeForm = () => {
    setShowForm(false);
    if (searchParams.get('new')) {
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.deadline) return;

    setSubmitting(true);
    try {
      await createProject({
        name: form.name,
        description: form.description,
        category: Number(form.category),
        target: form.target,
        deadline: form.deadline,
      });
      setForm(emptyForm);
      closeForm();
      await refreshProjects();
      openModal('Projeto criado', 'O novo projeto já está disponível para apoio.', 'success');
    } catch (err) {
      openModal('Não foi possível criar o projeto', err?.reason || err?.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (project) => {
    setTogglingId(project.id);
    try {
      await setProjectActive(project.id, !project.active);
      await refreshProjects();
    } catch (err) {
      openModal('Não foi possível atualizar o projeto', err?.reason || err?.message, 'error');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-brand-paper p-4">
      <Modal isOpen={modal.isOpen} onClose={closeModal} title={modal.title} message={modal.message} type={modal.type} />
      <div className="max-w-7xl mx-auto">
        <AdminNav />
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="font-display text-3xl font-bold text-brand-ink mb-2 text-center">Dashboard B2Black</h1>
          <p className="text-gray-600 text-center">
            Painel administrativo: todos os projetos, incluindo os pausados, e o total já retido em taxas.
          </p>
        </div>

        <div className="bg-gradient-to-r from-brand-ink to-brand-magenta-dark rounded-lg shadow-lg p-6 mb-6 text-white">
          <div className="flex flex-wrap justify-center items-center gap-6">
            <div className="flex-1 text-center">
              <p className="text-sm text-gray-300 mb-1">Total arrecadado (líquido)</p>
              <span className="text-3xl font-bold">{Number(stats.totalRaised).toFixed(4)} ETH</span>
            </div>
            <div className="flex-1 text-center">
              <p className="text-sm text-gray-300 mb-1">Taxas retidas no cofre</p>
              <span className="text-3xl font-bold">{Number(stats.totalFeesCollected).toFixed(4)} ETH</span>
            </div>
            <div className="flex-1 text-center">
              <p className="text-sm text-gray-300 mb-1">Projetos</p>
              <span className="text-3xl font-bold">{stats.totalProjects}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Projetos</h2>
            <button
              onClick={() => setShowForm((s) => !s)}
              className="py-2 px-4 rounded-lg font-semibold text-sm bg-gradient-to-r from-brand-magenta to-brand-magenta-dark hover:shadow-lg transition-all text-white"
            >
              {showForm ? 'Cancelar' : '+ Novo projeto'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleCreate} className="bg-brand-paper-2 border border-brand-ink/10 rounded-lg p-4 mb-6 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Nome do projeto"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="sm:col-span-2 px-3 py-2 border border-gray-300 rounded-lg"
                required
              />
              <textarea
                placeholder="Descrição"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="sm:col-span-2 px-3 py-2 border border-gray-300 rounded-lg"
                rows={2}
              />
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              >
                {Object.entries(CATEGORY_NAMES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="0.0001"
                step="0.0001"
                placeholder="Meta (ETH)"
                value={form.target}
                onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg"
                required
              />
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
                className="px-3 py-2 border border-gray-300 rounded-lg sm:col-span-2"
                required
              />
              <button
                type="submit"
                disabled={submitting}
                className="sm:col-span-2 py-2 px-4 rounded-lg font-semibold bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white hover:shadow-lg transition-all disabled:opacity-60"
              >
                {submitting ? 'Criando...' : 'Criar projeto'}
              </button>
            </form>
          )}

          {projectsLoading && <p className="text-center text-gray-500 py-6">Carregando projetos...</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <div key={project.id} className="bg-gray-100 rounded-lg shadow p-4 border hover:shadow-md transition-shadow">
                <div className="mb-3">
                  <div className="flex items-start justify-between mb-2 gap-2">
                    <h3 className="text-lg font-bold text-gray-800 leading-tight">{project.name}</h3>
                    <span
                      className={`flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
                        project.active ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {project.active ? 'Ativo' : 'Pausado'}
                    </span>
                  </div>
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full mb-2">
                    {CATEGORY_NAMES[project.category]}
                  </span>
                </div>

                <p className="text-sm text-gray-600 mb-4">{project.description}</p>

                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Arrecadado: {Number(project.raised).toFixed(4)} ETH</span>
                    <span>Meta: {Number(project.target).toFixed(4)} ETH</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, (Number(project.raised) / Number(project.target)) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                <button
                  onClick={() => toggleActive(project)}
                  disabled={togglingId === project.id}
                  className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors disabled:opacity-60 ${
                    project.active
                      ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {togglingId === project.id ? 'Atualizando...' : project.active ? 'Pausar projeto' : 'Reativar projeto'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
