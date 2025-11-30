// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// --- Páginas y Componentes ---
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TicketDetail from './pages/TicketDetail';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
import KnowledgeBase from './pages/KnowledgeBase';
import ArticleDetail from './pages/ArticleDetail';
import ArticleEditor from './pages/ArticleEditor';
import ProjectMap from './pages/ProjectMap'; // <--- NUEVO IMPORT
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// --- Estilos MUI ---
import { CssBaseline, CircularProgress, Box } from '@mui/material';

function App() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <NotificationProvider>
      <Router>
        <CssBaseline />
        <Routes>

          {/* Ruta Raíz */}
          <Route
            path="/"
            element={
              currentUser ? <Navigate to="/dashboard" /> : <Login />
            }
          />

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* --- NUEVA RUTA: MAPA DE RED --- */}
          <Route
            path="/mapa"
            element={
              <ProtectedRoute>
                <Layout>
                  <ProjectMap />
                </Layout>
              </ProtectedRoute>
            }
          />
          {/* ------------------------------ */}

          {/* Tickets */}
          <Route
            path="/tickets/:ticketId"
            element={
              <ProtectedRoute>
                <Layout>
                  <TicketDetail />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Configuración */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Perfil */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Reportes */}
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <Layout>
                  <Reports />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Knowledge Base */}
          <Route
            path="/kb"
            element={
              <ProtectedRoute>
                <Layout>
                  <KnowledgeBase />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/kb/new"
            element={
              <ProtectedRoute>
                <Layout>
                  <ArticleEditor />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/kb/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <ArticleDetail />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/kb/edit/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <ArticleEditor />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" />} />

        </Routes>
      </Router>
    </NotificationProvider>
  );
}

export default App;