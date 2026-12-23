import { Routes, Route } from 'react-router-dom';
import Home from '../pages/Home';
import Dashboard from '../pages/Dashboard';
import Settings from '../pages/Settings';
import Reports from '../pages/Reports';
import Transparency from '../pages/Transparency';
import Login from '../pages/Login';
import ClientDashboard from '../pages/ClientDashboard';
import { RequireWallet, RequireOwner } from '../components/RouteGuards';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/transparencia" element={<Transparency />} />
      <Route
        path="/dashboard"
        element={
          <RequireOwner>
            <Dashboard />
          </RequireOwner>
        }
      />
      <Route
        path="/dashboard/settings"
        element={
          <RequireOwner>
            <Settings />
          </RequireOwner>
        }
      />
      <Route
        path="/dashboard/reports"
        element={
          <RequireOwner>
            <Reports />
          </RequireOwner>
        }
      />
      <Route
        path="/client-dashboard"
        element={
          <RequireWallet>
            <ClientDashboard />
          </RequireWallet>
        }
      />
    </Routes>
  );
}
