// src/components/Layout.js
import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useOrg } from '../context/OrgContext';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  CssBaseline,
  Button
} from '@mui/material';

// Iconos
import DashboardIcon from '@mui/icons-material/Dashboard';
import BarChartIcon from '@mui/icons-material/BarChart';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import MenuBookIcon from '@mui/icons-material/MenuBook';

// Componente de notificaciones
import NotificationCenter from './NotificationCenter';

const drawerWidth = 240;

const Layout = ({ children }) => {
  const { currentUser, logout, userRole } = useAuth();
  const { orgData } = useOrg();
  const navigate = useNavigate();

  // Actualizar favicon dinámicamente
  useEffect(() => {
    if (orgData?.branding?.faviconUrl) {
      const link = document.querySelector("link[rel*='icon']") || document.createElement('link');
      link.type = 'image/x-icon';
      link.rel = 'shortcut icon';
      link.href = orgData.branding.faviconUrl;
      document.getElementsByTagName('head')[0].appendChild(link);
    }
  }, [orgData?.branding?.faviconUrl]);

  // Actualizar título de la página
  useEffect(() => {
    if (orgData?.branding?.appName) {
      document.title = orgData.branding.appName;
    } else if (orgData?.name) {
      document.title = orgData.name;
    }
  }, [orgData?.branding?.appName, orgData?.name]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Error al cerrar sesión", error);
    }
  };

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Reportes', icon: <BarChartIcon />, path: '/reports' },
    { text: 'Base de Conocimientos', icon: <MenuBookIcon />, path: '/kb' },
    { text: 'Mi Perfil', icon: <PersonIcon />, path: '/profile' },
    { text: 'Configuración', icon: <SettingsIcon />, path: '/settings' },
  ];

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />

      {/* BARRA SUPERIOR */}
      <AppBar
        position="fixed"
        sx={{
          width: `calc(100% - ${drawerWidth}px)`,
          ml: `${drawerWidth}px`,
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar>
          <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: 2 }}>
            {orgData?.branding?.logoUrl ? (
              <img
                src={orgData.branding.logoUrl}
                alt="Logo"
                style={{
                  height: '40px',
                  width: '40px',
                  objectFit: 'cover',
                  borderRadius: '50%',
                  padding: '2px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }}
              />
            ) : (
              <Typography variant="h6" noWrap component="div">
                {orgData?.branding?.appName || orgData?.name || 'HelpDesk'}
              </Typography>
            )}
          </Box>
          <Typography variant="body2" sx={{ mr: 2 }}>
            {currentUser.email} ({userRole})
          </Typography>
          <NotificationCenter />
          <Button color="inherit" onClick={handleLogout}>
            Cerrar Sesión
          </Button>
        </Toolbar>
      </AppBar>

      {/* BARRA LATERAL */}
      <Drawer
        variant="permanent"
        anchor="left"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        <Box sx={{ overflow: 'auto' }}>
          <List>
            {menuItems.map((item) => (
              <ListItem key={item.text} disablePadding>
                <ListItemButton onClick={() => navigate(item.path)}>
                  <ListItemIcon>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      {/* CONTENIDO PRINCIPAL */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          bgcolor: 'background.default',
          p: 3
        }}
      >
        <Toolbar />
        {children}

        {/* Footer */}
        <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid #e0e0e0', textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Derechos Reservados por Softmasterscol - Ingeniero Jorge Rincón
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;