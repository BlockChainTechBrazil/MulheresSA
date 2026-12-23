import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';

/**
 * Lê a lista de projetos reais do contrato (substitui os arrays estáticos que
 * existiam em ProjectsSection/Dashboard/ClientDashboard). Por padrão só
 * devolve projetos ativos e dentro do prazo (visão pública); passe
 * `includeInactive: true` para a visão administrativa, que também precisa
 * enxergar projetos pausados/expirados.
 */
export function useProjects({ includeInactive = false } = {}) {
  const auth = useAuth();
  const { contracts, getPlatformStats, getProject } = auth;

  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({ totalProjects: 0, totalRaised: '0', totalFeesCollected: '0' });
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState('');

  const refreshProjects = useCallback(async () => {
    if (!contracts.b2black) return;

    setProjectsLoading(true);
    setProjectsError('');
    try {
      const platformStats = await getPlatformStats();
      setStats(platformStats);

      const list = [];
      for (let i = 1; i <= platformStats.totalProjects; i++) {
        try {
          const project = await getProject(i);
          list.push({ id: i, ...project });
        } catch (err) {
          console.error(`Erro ao carregar o projeto ${i}:`, err);
        }
      }

      const now = new Date();
      const visible = includeInactive ? list : list.filter((p) => p.active && p.deadline > now);

      setProjects(visible.slice().reverse());
    } catch (err) {
      console.error('Erro ao carregar projetos:', err);
      setProjectsError(err.message || 'Erro ao carregar projetos');
    } finally {
      setProjectsLoading(false);
    }
  }, [contracts.b2black, getPlatformStats, getProject, includeInactive]);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  return { ...auth, projects, stats, projectsLoading, projectsError, refreshProjects };
}
