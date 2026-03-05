// components/Header.jsx
import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Box,
  Divider
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';

const Header = ({ pageTitle, onSidebarToggle, onLogout, drawerWidth }) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleMenuOpen = (event) => setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    if (onLogout) {
      onLogout();
    }
  };

  const user = JSON.parse(localStorage.getItem('user') || '{"username":"Admin"}');

  return (
    <AppBar
      position="fixed"
      sx={{
        left: { sm: drawerWidth },
        width: { sm: `calc(100% - ${drawerWidth}px)`, xs: '100%' },
        bgcolor: '#006400',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        zIndex: (theme) => theme.zIndex.drawer + 1,
        height: '64px'
      }}
    >
      <Toolbar sx={{ height: '64px', minHeight: '64px' }}>
        {/* UN SEUL BOUTON - le hamburger qui plie/déplie le sidebar */}
        <IconButton
          color="inherit"
          edge="start"
          onClick={onSidebarToggle}
          sx={{
            mr: 1,
            display: 'inline-flex' // Visible partout
          }}
        >
          <MenuIcon />
        </IconButton>

        {/* Titre de la page - RÉDUIT */}
        <Typography
          variant="h6"
          noWrap
          sx={{
            fontWeight: 600,
            color: 'white',
            fontSize: '1.1rem',
            letterSpacing: '0.5px'
          }}
        >
          {pageTitle || 'Tableau de bord'}
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        {/* Avatar et menu utilisateur */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ color: 'white', display: { xs: 'none', sm: 'block' } }}>
            {user.username}
          </Typography>
          <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
            <Avatar sx={{ bgcolor: '#FFD700', color: '#006400', width: 32, height: 32 }}>
              {user.username?.charAt(0).toUpperCase() || 'A'}
            </Avatar>
          </IconButton>
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              mt: 1.5,
              borderRadius: 2,
              minWidth: 180
            }
          }}
        >
          <MenuItem onClick={handleMenuClose}>
            <PersonIcon sx={{ mr: 1, fontSize: 20, color: '#666' }} />
            Profil
          </MenuItem>
          <MenuItem onClick={handleMenuClose}>
            <SettingsIcon sx={{ mr: 1, fontSize: 20, color: '#666' }} />
            Paramètres
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ color: '#d32f2f' }}>
            <LogoutIcon sx={{ mr: 1, fontSize: 20 }} />
            Déconnexion
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Header;