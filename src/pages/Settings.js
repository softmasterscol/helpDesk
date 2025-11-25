
// src/pages/Settings.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useOrg } from '../context/OrgContext';
import { updateOrganizationCategories } from '../services/organizationService';
import { uploadLogo, uploadFavicon, updateOrgBranding } from '../services/orgService';
import UserRoleManager from '../components/UserRoleManager';
import {
  Container,
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Alert,
  CircularProgress,
  Tabs,
  Tab
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const Settings = () => {
  const { userRole, currentUser } = useAuth();
  const { orgData, loadingOrg, refetchOrgDataSilent } = useOrg();
  const [tabValue, setTabValue] = useState(0);
  const [newCategory, setNewCategory] = useState('');
  const [loadingAction, setLoadingAction] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Estados para branding
  const [logoFile, setLogoFile] = useState(null);
  const [faviconFile, setFaviconFile] = useState(null);
  const [appName, setAppName] = useState('');
  const [logoPreview, setLogoPreview] = useState(null);
  const [uploadingBranding, setUploadingBranding] = useState(false);

  // 1. Usamos estado local para la UI
  const [localCategories, setLocalCategories] = useState([]);

  // 2. Sincronizamos el estado local cuando el contexto cambia
  useEffect(() => {
    if (orgData?.categories) {
      setLocalCategories(orgData.categories);
    } else {
      setLocalCategories([]);
    }
  }, [orgData]);

  // (useEffect para limpiar mensajes - sin cambios)
  useEffect(() => {
    let timer;
    if (success || error) {
      timer = setTimeout(() => { setSuccess(''); setError(''); }, 3000);
    }
    return () => clearTimeout(timer);
  }, [success, error]);

  // Cargar branding actual
  useEffect(() => {
    if (orgData?.branding) {
      setAppName(orgData.branding.appName || '');
      setLogoPreview(orgData.branding.logoUrl || null);
    }
  }, [orgData]);

  const handleAddCategory = async () => {
    if (!newCategory.trim()) { setError("El nombre no puede estar vacío."); return; }
    if (localCategories.includes(newCategory.trim())) { setError("Esa categoría ya existe."); return; }
    if (!orgData || !orgData.id) { setError("Error: No se encontró el ID de la organización."); return; }

    setLoadingAction(true); // <-- Solo deshabilita botones
    setError('');
    setSuccess('');
    const categoryToAdd = newCategory.trim();
    const updatedCategories = [...localCategories, categoryToAdd];

    try {
      await updateOrganizationCategories(orgData.id, updatedCategories);
      setLocalCategories(updatedCategories); // Actualizar local
      setSuccess(`Categoría "${categoryToAdd}" añadida.`);
      setNewCategory('');
      refetchOrgDataSilent(); // Refrescar contexto en segundo plano sin loading
    } catch (err) {
      setError("Error al añadir la categoría.");
      console.error(err);
    } finally {
      setLoadingAction(false); // <-- Vuelve a habilitar botones
    }
  };

  const handleDeleteCategory = async (categoryToDelete) => {
    if (!window.confirm(`¿Seguro eliminar "${categoryToDelete}" ? `)) { return; }
    if (!orgData || !orgData.id) { setError("Error ID Org."); return; }

    setLoadingAction(true); // <-- Solo deshabilita botones
    setError('');
    setSuccess('');
    const updatedCategories = localCategories.filter(cat => cat !== categoryToDelete);

    try {
      await updateOrganizationCategories(orgData.id, updatedCategories);
      setLocalCategories(updatedCategories); // Actualizar local
      setSuccess(`Categoría "${categoryToDelete}" eliminada.`);
      refetchOrgDataSilent(); // Refrescar contexto en segundo plano sin loading
    } catch (err) {
      setError("Error al eliminar la categoría.");
      console.error(err);
    } finally {
      setLoadingAction(false); // <-- Vuelve a habilitar botones
    }
  };

  // (Renderizado condicional sin cambios)
  if (loadingOrg && !orgData) {
    return (
      <Container maxWidth="md" sx={{ textAlign: 'center', mt: 4 }}>
        <CircularProgress /> <Typography>Cargando...</Typography>
      </Container>
    );
  }

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  console.log("Settings - userRole:", userRole, "currentUser:", currentUser);

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>Configuración</Typography>

      {userRole === 'Admin' ? (
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="Categorías" />
            <Tab label="Roles de Usuario" />
            <Tab label="Personalización" />
          </Tabs>
        </Box>
      ) : (
        <Typography variant="h6" sx={{ mb: 3, color: 'text.secondary' }}>
          Solo los administradores pueden gestionar configuraciones avanzadas
        </Typography>
      )}

      {tabValue === 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>Gestionar Categorías</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          {/* Formulario */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField
              label="Nueva Categoría" variant="outlined" size="small"
              value={newCategory} onChange={(e) => setNewCategory(e.target.value)}
              sx={{ flexGrow: 1 }} disabled={loadingAction || loadingOrg}
            />
            <Button variant="contained" onClick={handleAddCategory} disabled={loadingAction || loadingOrg}>
              {loadingAction ? <CircularProgress size={24} /> : 'Añadir'}
            </Button>
          </Box>

          {/* --- LISTA DE MATERIAL-UI (CORREGIDA) --- */}
          <Typography variant="subtitle1" gutterBottom>Categorías Actuales:</Typography>
          {/* LA LISTA YA NO ES REEMPLAZADA POR UN SPINNER */}
          <List dense>
            {localCategories.length === 0 ? (
              <ListItem><ListItemText primary="No hay categorías." /></ListItem>
            ) : (
              // Renderizamos desde el estado local
              localCategories.map((cat) => (
                <ListItem
                  key={cat}
                  secondaryAction={
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => handleDeleteCategory(cat)}
                      disabled={loadingAction || loadingOrg} // Se deshabilita al cargar
                    >
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemText primary={cat} />
                </ListItem>
              ))
            )}
          </List>
        </Paper>
      )}

      {tabValue === 1 && userRole === 'Admin' && (
        <UserRoleManager />
      )}

      {tabValue === 2 && userRole === 'Admin' && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>Personalización de Marca</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

          {/* Logo */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle1" gutterBottom>Logo de la Organización</Typography>
            {logoPreview && (
              <Box sx={{ mb: 2, p: 2, border: '1px solid #ddd', borderRadius: 1, display: 'inline-block' }}>
                <img src={logoPreview} alt="Logo" style={{ maxHeight: '50px', maxWidth: '200px' }} />
              </Box>
            )}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Button variant="outlined" component="label">
                Seleccionar Logo
                <input
                  type="file"
                  hidden
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setLogoFile(file);
                      setLogoPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </Button>
              <Typography variant="caption" color="text.secondary">
                PNG o JPG, máximo 2MB (recomendado: 200x50px)
              </Typography>
            </Box>
          </Box>

          {/* Favicon */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle1" gutterBottom>Favicon</Typography>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <Button variant="outlined" component="label">
                Seleccionar Favicon
                <input
                  type="file"
                  hidden
                  accept="image/x-icon,image/png"
                  onChange={(e) => setFaviconFile(e.target.files[0])}
                />
              </Button>
              <Typography variant="caption" color="text.secondary">
                ICO o PNG, máximo 2MB (32x32px o 64x64px)
              </Typography>
            </Box>
          </Box>

          {/* Nombre de la App */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle1" gutterBottom>Nombre de la Aplicación</Typography>
            <TextField
              fullWidth
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Mi HelpDesk"
              variant="outlined"
              size="small"
            />
          </Box>

          {/* Botón Guardar */}
          <Button
            variant="contained"
            onClick={async () => {
              setUploadingBranding(true);
              setError('');
              setSuccess('');
              try {
                const branding = { ...orgData?.branding };

                if (logoFile) {
                  const logoUrl = await uploadLogo(logoFile, orgData.id);
                  branding.logoUrl = logoUrl;
                }

                if (faviconFile) {
                  const faviconUrl = await uploadFavicon(faviconFile, orgData.id);
                  branding.faviconUrl = faviconUrl;
                }

                if (appName.trim()) {
                  branding.appName = appName.trim();
                }

                await updateOrgBranding(orgData.id, branding);
                setSuccess('Personalización actualizada exitosamente');
                setLogoFile(null);
                setFaviconFile(null);
                refetchOrgDataSilent();
              } catch (err) {
                setError(err.message || 'Error al actualizar personalización');
                console.error(err);
              } finally {
                setUploadingBranding(false);
              }
            }}
            disabled={uploadingBranding || (!logoFile && !faviconFile && !appName.trim())}
          >
            {uploadingBranding ? <CircularProgress size={24} /> : 'Guardar Cambios'}
          </Button>
        </Paper>
      )}

      {tabValue === 1 && userRole !== 'Admin' && (
        <Paper sx={{ p: 3 }}>
          <Alert severity="info">
            Solo los administradores pueden gestionar los roles de usuario.
          </Alert>
        </Paper>
      )}
    </Container>
  );
};

export default Settings;

