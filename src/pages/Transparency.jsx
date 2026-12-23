import { useProjects } from '../hooks/useProjects';
import { CATEGORY_NAMES } from '../abis';

export default function Transparency() {
  const { projects, stats, projectsLoading, contractsConfigured } = useProjects({ includeInactive: true });

  return (
    <div className="min-h-screen bg-brand-paper py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-ink mb-3">
            Prestação de contas
          </h1>
          <p className="text-brand-ink/70 max-w-2xl mx-auto">
            Todos os números abaixo vêm direto do contrato publicado na blockchain — ninguém no B2Black
            pode editá-los manualmente. É a mesma "rastreabilidade ponta a ponta" que prometemos no pitch.
          </p>
        </div>

        {!contractsConfigured ? (
          <p className="text-center text-brand-ink/60">A plataforma ainda não foi publicada em nenhuma rede.</p>
        ) : (
          <>
            <div className="grid sm:grid-cols-3 gap-4 mb-10">
              <div className="brand-card p-6 text-center">
                <p className="text-3xl font-bold text-brand-magenta">{Number(stats.totalRaised).toFixed(4)}</p>
                <p className="text-sm text-brand-ink/60">ETH arrecadados (líquido, para os projetos)</p>
              </div>
              <div className="brand-card p-6 text-center">
                <p className="text-3xl font-bold text-brand-gold">{Number(stats.totalFeesCollected).toFixed(4)}</p>
                <p className="text-sm text-brand-ink/60">ETH em taxa de plataforma retida</p>
              </div>
              <div className="brand-card p-6 text-center">
                <p className="text-3xl font-bold text-brand-ink">{stats.totalProjects}</p>
                <p className="text-sm text-brand-ink/60">projetos cadastrados</p>
              </div>
            </div>

            {projectsLoading && <p className="text-center text-brand-ink/50 py-6">Carregando projetos...</p>}

            <div className="overflow-x-auto bg-white rounded-lg shadow-md">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-brand-ink/50 border-b border-brand-ink/10">
                    <th className="py-3 px-4">Projeto</th>
                    <th className="py-3 px-4">Categoria</th>
                    <th className="py-3 px-4">Arrecadado</th>
                    <th className="py-3 px-4">Meta</th>
                    <th className="py-3 px-4">Apoiadores</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project.id} className="border-b border-brand-ink/5 last:border-0">
                      <td className="py-3 px-4 font-medium text-brand-ink">{project.name}</td>
                      <td className="py-3 px-4 text-brand-ink/60">{CATEGORY_NAMES[project.category]}</td>
                      <td className="py-3 px-4">{project.raised} ETH</td>
                      <td className="py-3 px-4">{project.target} ETH</td>
                      <td className="py-3 px-4">{project.donors}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            project.active ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {project.active ? 'Ativo' : 'Pausado'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
