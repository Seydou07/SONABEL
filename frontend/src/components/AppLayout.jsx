// components/AppLayout.jsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Box, CssBaseline, useTheme } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../theme';

import Header from './Header';
import Sidebar from './Sidebar';
import DashboardPage from '../pages/dashboard';
import AgentsPage from '../pages/agents';
import Projets from '../pages/projets';
import Materiels from '../pages/materiels';
import Affectations from '../pages/affectations';
import Magasins from '../pages/magasins';
import Marques from '../pages/marques';
import Pv from '../pages/pv';
import Historique from '../pages/historique';
import TypesPage from '../pages/materiels/types';
import UtilisateursPage from '../pages/utilisateurs';

// Largeurs du sidebar
const drawerWidth = 260;
const collapsedWidth = 70;

function AppLayout({ isAuthenticated, onLogout }) {
  const theme = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [pageTitle, setPageTitle] = useState('Tableau de bord');

  // Récupérer les infos de l'utilisateur connecté
  const getUserInfo = () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      return {
        role: user.role || 'user',
        service: user.service || ''
      };
    } catch {
      return { role: 'user', service: '' };
    }
  };

  const { role: userRole, service: userService } = getUserInfo();

  const currentDrawerWidth = sidebarCollapsed ? collapsedWidth : drawerWidth;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  // Mettre à jour le titre et la largeur du sidebar dans le CSS
  useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-width', `${currentDrawerWidth}px`);
    const path = location.pathname;
    switch (path) {
      case '/dashboard': setPageTitle('Tableau de bord'); break;
      case '/agents': setPageTitle('Agents'); break;
      case '/projets': setPageTitle('Projets'); break;
      case '/materiels': setPageTitle('Matériels'); break;
      case '/affectations': setPageTitle('Affectations'); break;
      case '/magasins': setPageTitle('Magasins'); break;
      case '/marques': setPageTitle('Marques'); break;
      case '/types': setPageTitle('Types de matériel'); break;
      case '/pv': setPageTitle('PV Réception'); break;
      case '/historique': setPageTitle('Historique'); break;
      case '/utilisateurs': setPageTitle('Utilisateurs'); break;
      default: setPageTitle('Tableau de bord'); break;
    }
  }, [location.pathname]);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex', height: '100vh' }}>
        <CssBaseline />

        {/* Le titre change selon la page */}
        <Header
          pageTitle={pageTitle}
          onSidebarToggle={handleSidebarToggle}
          onLogout={onLogout}
          drawerWidth={currentDrawerWidth}
        />

        <Sidebar
          drawerWidth={currentDrawerWidth}
          mobileOpen={mobileOpen}
          onClose={handleDrawerToggle}
          collapsed={sidebarCollapsed}
          onLogout={onLogout}
          userRole={userRole}
        />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            bgcolor: '#f8f8f8',
            overflowY: 'auto',
            mt: '64px',
          }}
        >
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/agents" element={<AgentsPage userRole={userRole} />} />
            <Route path="/projets" element={<Projets userRole={userRole} />} />
            <Route path="/materiels" element={<Materiels userRole={userRole} />} />
            <Route path="/affectations" element={<Affectations userRole={userRole} />} />
            <Route path="/magasins" element={<Magasins userRole={userRole} />} />
            <Route path="/marques" element={<Marques userRole={userRole} />} />
            <Route path="/types" element={<TypesPage userRole={userRole} />} />
            <Route path="/pv" element={<Pv userRole={userRole} />} />
            <Route path="/historique" element={<Historique />} />
            <Route path="/utilisateurs" element={<UtilisateursPage />} />
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default AppLayout;

