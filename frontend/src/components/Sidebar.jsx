// components/Sidebar.jsx
import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { NavLink } from 'react-router-dom';

// Icônes
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import WorkIcon from '@mui/icons-material/Work';
import BuildIcon from '@mui/icons-material/Build';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import StoreIcon from '@mui/icons-material/Store';
import CategoryIcon from '@mui/icons-material/Category';
import DescriptionIcon from '@mui/icons-material/Description';
import HistoryIcon from '@mui/icons-material/History';
import LogoutIcon from '@mui/icons-material/Logout';
import LabelIcon from '@mui/icons-material/Label';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

import sonabelLogo from '../assets/sonabel.png';

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { text: 'Agents', icon: <PeopleIcon />, path: '/agents' },
  { text: 'Projets', icon: <WorkIcon />, path: '/projets' },
  { text: 'Matériels', icon: <BuildIcon />, path: '/materiels' },
  { text: 'Affectations', icon: <SwapHorizIcon />, path: '/affectations' },
  { text: 'Magasins', icon: <StoreIcon />, path: '/magasins' },
  { text: 'Marques', icon: <CategoryIcon />, path: '/marques' },
  { text: 'Types', icon: <LabelIcon />, path: '/types' },
  { text: 'PV Réception', icon: <DescriptionIcon />, path: '/pv' },
  { text: 'Historique', icon: <HistoryIcon />, path: '/historique' },
  { text: 'Utilisateurs', icon: <AdminPanelSettingsIcon />, path: '/utilisateurs', adminOnly: true },
];

const Sidebar = ({ drawerWidth, mobileOpen, onClose, collapsed, onLogout, userRole }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const drawer = (
    <Box sx={{ overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Partie GAUCHE de la barre verte : logo + nom de l'app */}
      <Box sx={{
        bgcolor: '#006400',
        height: '64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'flex-start',
        px: collapsed ? 1 : 2,
        boxSizing: 'border-box'
      }}>
        <img
          src={sonabelLogo}
          alt="Logo SONABEL"
          style={{
            height: 32,
            marginRight: collapsed ? 0 : 10,
            display: 'block',
            flexShrink: 0
          }}
        />
        {!collapsed && (
          <Typography
            variant="body2"
            noWrap
            sx={{
              fontWeight: 600,
              color: 'white',
              fontSize: '0.9rem',
              letterSpacing: '0.5px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}
          >
            GESTION MATÉRIEL
          </Typography>
        )}
      </Box>

      {/* Menu de navigation */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', mt: 2 }}>
        <List>
          {menuItems
            .filter(item => !item.adminOnly || userRole === 'admin')
            .map((item) => (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={NavLink}
                  to={item.path}
                  onClick={isMobile ? onClose : undefined}
                  sx={{
                    mx: 1,
                    borderRadius: 1,
                    color: '#555',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    px: collapsed ? 1 : 2,
                    '&.active': {
                      bgcolor: '#e8f0fe',
                      color: '#006400',
                      '& .MuiListItemIcon-root': {
                        color: '#006400',
                      },
                    },
                    '&:hover': {
                      bgcolor: '#f0f0f0',
                    },
                  }}
                >
                  <ListItemIcon sx={{
                    color: '#777',
                    minWidth: collapsed ? 'auto' : 40,
                    mr: collapsed ? 0 : 1
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={item.text}
                      primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 500 }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            ))}
        </List>
      </Box>

      {/* Déconnexion en bas */}
      <Box sx={{ p: collapsed ? 1 : 2, borderTop: '1px solid #e0e0e0', mt: 'auto' }}>
        <List disablePadding>
          <ListItem disablePadding>
            <ListItemButton
              onClick={onLogout}
              sx={{
                borderRadius: 1,
                color: '#d32f2f',
                justifyContent: collapsed ? 'center' : 'flex-start',
                px: collapsed ? 1 : 2,
                py: 1.5,
                minHeight: collapsed ? 'auto' : 48,
                '&:hover': {
                  bgcolor: '#ffebee',
                  '& .MuiListItemIcon-root': {
                    color: '#d32f2f',
                  }
                },
                border: collapsed ? '1px solid #ffcdd2' : 'none',
                bgcolor: collapsed ? '#ffebee' : 'transparent'
              }}
            >
              <ListItemIcon sx={{
                color: '#d32f2f',
                minWidth: collapsed ? 'auto' : 40,
                mr: collapsed ? 0 : 1,
                fontSize: collapsed ? '1.2rem' : '1rem'
              }}>
                <LogoutIcon />
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary="Déconnexion"
                  primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }}
                />
              )}
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            bgcolor: '#f8f9fa',
            top: '64px',
            height: 'calc(100% - 64px)'
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            bgcolor: '#f8f9fa',
            borderRight: '1px solid #e0e0e0',
            boxShadow: 'none',
            top: 0,
            height: '100%',
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.enteringScreen,
            }),
            overflowX: 'hidden'
          },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  );
};

export default Sidebar;