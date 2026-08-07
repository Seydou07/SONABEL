import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

// Pages
import Dashboard from '../pages/dashboard';
import AgentsPage from '../pages/agents';
import ProjetsPage from '../pages/projets';
import MaterielsPage from '../pages/materiels';
import AffectationsPage from '../pages/affectations';
import MagasinsPage from '../pages/magasins';
import MarquesPage from '../pages/marques';
import UnitesPage from '../pages/unites';
import PVPage from '../pages/pv';
import HistoriquePage from '../pages/historique';
import UtilisateursPage from '../pages/utilisateurs';

const AppLayout = ({ isAuthenticated, onLogout }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Propager la largeur du sidebar au root pour que les portails (modals) y aient accès
  React.useEffect(() => {
    const updateSidebarWidth = () => {
      const width = window.innerWidth < 1024 ? '0px' : (collapsed ? '80px' : '288px');
      document.documentElement.style.setProperty('--sidebar-width', width);
    };
    
    updateSidebarWidth();
    window.addEventListener('resize', updateSidebarWidth);
    return () => window.removeEventListener('resize', updateSidebarWidth);
  }, [collapsed]);

  // Map path to title
  const getPageTitle = (path) => {
    if (path.includes('/dashboard')) return 'Tableau de bord';
    if (path.includes('/agents')) return 'Gestion des Agents';
    if (path.includes('/projets')) return 'Gestion des Projets';
    if (path.includes('/materiels')) return 'Gestion du Matériel';
    if (path.includes('/affectations')) return 'Affectations';
    if (path.includes('/magasins')) return 'Gestion des Magasins';
    if (path.includes('/marques')) return 'Gestion des Marques';
    if (path.includes('/types')) return 'Types de matériel';
    if (path.includes('/unites')) return 'Gestion des Unités';
    if (path.includes('/pv')) return 'Procès-Verbaux';
    if (path.includes('/historique')) return 'Historique';
    if (path.includes('/utilisateurs')) return 'Utilisateurs & Sécurité';
    return 'Application';
  };

  const userString = localStorage.getItem('user');
  const user = userString ? JSON.parse(userString) : { role: 'user' };

  return (
    <div 
      className="flex h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 overflow-hidden"
      style={{ '--sidebar-width': collapsed ? '80px' : '288px' }}
    >
      <Sidebar 
        collapsed={collapsed} 
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onLogout={onLogout}
        userRole={user.role}
      />

      <div className={`flex-1 flex flex-col min-w-0 h-full overflow-hidden transition-all duration-300 ${collapsed ? 'lg:ml-20' : 'lg:ml-72'}`}>
        <Header 
          pageTitle={getPageTitle(location.pathname)}
          onSidebarToggle={() => {
            if (window.innerWidth < 1024) {
              setMobileOpen(!mobileOpen);
            } else {
              setCollapsed(!collapsed);
            }
          }}
          onLogout={onLogout}
          collapsed={collapsed}
        />

        <main className="flex-1 p-1 md:p-2 overflow-y-auto overflow-x-hidden no-scrollbar">
          <div className="h-full w-full">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/agents" element={<AgentsPage userRole={user.role} />} />
              <Route path="/projets" element={<ProjetsPage userRole={user.role} />} />
              <Route path="/materiels" element={<MaterielsPage userRole={user.role} />} />
              <Route path="/affectations" element={<AffectationsPage userRole={user.role} />} />
              <Route path="/magasins" element={<MagasinsPage userRole={user.role} />} />
              <Route path="/marques" element={<MarquesPage />} />
              <Route path="/unites" element={<UnitesPage userRole={user.role} />} />
              <Route path="/pv" element={<PVPage user={user} />} />
              <Route path="/historique" element={<HistoriquePage />} />
              <Route path="/utilisateurs" element={<UtilisateursPage />} />
              <Route path="*" element={<div className="flex items-center justify-center h-full text-slate-400 font-bold uppercase tracking-widest">Page en cours de développement</div>} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
