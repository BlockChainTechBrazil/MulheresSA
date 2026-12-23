import { useState } from 'react';
import AdminNav from '../components/AdminNav';
import Modal from '../components/Modal';
import { useProjects } from '../hooks/useProjects';
import { CATEGORY_NAMES } from '../abis';

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const { projects, projectsLoading, getDonations } = useProjects({ includeInactive: true });
  const [openId, setOpenId] = useState(null);
  const [donationsByProject, setDonationsByProject] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
  const closeModal = () => setModal((m) => ({ ...m, isOpen: false }));

  const toggle = async (project) => {
    if (openId === project.id) {
      setOpenId(null);
      return;
    }
    setOpenId(project.id);
    if (donationsByProject[project.id]) return;

    setLoadingId(project.id);
    try {
      const donations = await getDonations(project.id);
      setDonationsByProject((prev) => ({ ...prev, [project.id]: donations }));
    } catch (err) {
      setModal({
        isOpen: true,
        title: 'Não foi possível carregar as doações',
        message: err?.reason || err?.message,
        type: 'error',
      });
    } finally {
      setLoadingId(null);
    }
  };

  const exportProject = async (project) => {
    let donations = donationsByProject[project.id];
    if (!donations) {
      donations = await getDonations(project.id);
      setDonationsByProject((prev) => ({ ...prev, [project.id]: donations }));
    }
    const rows = [
      ['Doador', 'Valor (ETH)', 'Data', 'NFT #'],
      ...donations.map((d) => [d.donor, d.amount, d.time.toLocaleString('pt-BR'), d.nftId]),
    ];
    downloadCsv(`b2black-${project.name.replace(/\s+/g, '-').toLowerCase()}-doacoes.csv`, rows);
  };

  const exportAll = () => {
    const rows = [
      ['Projeto', 'Categoria', 'Arrecadado líquido (ETH)', 'Meta (ETH)', 'Apoiadores', 'Status'],
      ...projects.map((p) => [
        p.name,
        CATEGORY_NAMES[p.category],
        p.raised,
        p.target,
        p.donors,
        p.active ? 'Ativo' : 'Pausado',
      ]),
    ];
    downloadCsv('b2black-prestacao-de-contas.csv', rows);
  };

  return (
    <div className="min-h-screen bg-brand-paper p-4">
      <Modal isOpen={modal.isOpen} onClose={closeModal} title={modal.title} message={modal.message} type={modal.type} />
      <div className="max-w-5xl mx-auto">
        <AdminNav />

        <div className="bg-white rounded-lg shadow-md p-6 mb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-brand-ink mb-1">Relatórios e prestação de contas</h1>
            <p className="text-brand-ink/60 text-sm">
              Histórico de apoios por projeto, direto do contrato — nada é armazenado fora da blockchain.
            </p>
          </div>
          <button
            onClick={exportAll}
            className="px-4 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-brand-magenta to-brand-magenta-dark hover:shadow-lg transition-all"
          >
            Exportar resumo (CSV)
          </button>
        </div>

        {projectsLoading && <p className="text-center text-brand-ink/50 py-6">Carregando projetos...</p>}

        <div className="space-y-3">
          {projects.map((project) => (
            <div key={project.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <button
                onClick={() => toggle(project)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-brand-paper-2 transition-colors"
              >
                <div>
                  <p className="font-semibold text-brand-ink">{project.name}</p>
                  <p className="text-xs text-brand-ink/50">
                    {CATEGORY_NAMES[project.category]} · {project.raised} ETH arrecadados · {project.donors} apoiadores
                  </p>
                </div>
                <span className="text-brand-magenta text-sm font-semibold">
                  {openId === project.id ? 'Fechar' : 'Ver doações'}
                </span>
              </button>

              {openId === project.id && (
                <div className="border-t border-brand-ink/10 p-4">
                  {loadingId === project.id && <p className="text-sm text-brand-ink/50">Carregando doações...</p>}

                  {donationsByProject[project.id] && (
                    <>
                      {donationsByProject[project.id].length === 0 ? (
                        <p className="text-sm text-brand-ink/50">Nenhuma doação registrada ainda.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="text-left text-brand-ink/50 border-b border-brand-ink/10">
                                <th className="py-2 pr-4">Doador</th>
                                <th className="py-2 pr-4">Valor</th>
                                <th className="py-2 pr-4">Data</th>
                                <th className="py-2">NFT</th>
                              </tr>
                            </thead>
                            <tbody>
                              {donationsByProject[project.id].map((d, i) => (
                                <tr key={i} className="border-b border-brand-ink/5 last:border-0">
                                  <td className="py-2 pr-4 font-mono text-xs">{d.donor}</td>
                                  <td className="py-2 pr-4">{d.amount} ETH</td>
                                  <td className="py-2 pr-4">{d.time.toLocaleString('pt-BR')}</td>
                                  <td className="py-2">#{d.nftId}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                      <button
                        onClick={() => exportProject(project)}
                        className="mt-4 text-sm font-semibold text-brand-magenta hover:underline"
                      >
                        Exportar doações deste projeto (CSV)
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
