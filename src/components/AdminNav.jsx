import { NavLink } from 'react-router-dom';

const tabs = [
  { to: '/dashboard', label: 'Projetos', end: true },
  { to: '/dashboard/settings', label: 'Configurações' },
  { to: '/dashboard/reports', label: 'Relatórios' },
];

const AdminNav = () => (
  <div className="flex gap-2 mb-6 overflow-x-auto">
    {tabs.map((tab) => (
      <NavLink
        key={tab.to}
        to={tab.to}
        end={tab.end}
        className={({ isActive }) =>
          `px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
            isActive
              ? 'bg-gradient-to-r from-brand-magenta to-brand-magenta-dark text-white'
              : 'bg-white text-brand-ink border border-brand-ink/10 hover:border-brand-magenta/40'
          }`
        }
      >
        {tab.label}
      </NavLink>
    ))}
  </div>
);

export default AdminNav;
