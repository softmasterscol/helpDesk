// src/pages/Login.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Container, TextField, Button, Typography, Box, Alert, Paper, Link } from '@mui/material';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [branding, setBranding] = useState(null);
  const [loadingBranding, setLoadingBranding] = useState(true);
  const { login, signup } = useAuth();

  // Cargar branding de la primera organización
  useEffect(() => {
    const loadBranding = async () => {
      try {
        const orgsQuery = query(collection(db, 'organizations'), limit(1));
        const orgsSnapshot = await getDocs(orgsQuery);

        if (!orgsSnapshot.empty) {
          const orgData = orgsSnapshot.docs[0].data();
          setBranding(orgData.branding);
        }
      } catch (error) {
        console.log('No se pudo cargar branding:', error);
      } finally {
        setLoadingBranding(false);
      }
    };
    loadBranding();
  }, []);

  // Actualizar título de la página en Login
  useEffect(() => {
    if (branding?.appName) {
      document.title = branding.appName;
    } else {
      document.title = 'HelpDesk';
    }
  }, [branding]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegistering) {
        await signup(email, password);
        setError('Usuario registrado exitosamente. Ahora puedes iniciar sesión.');
        setIsRegistering(false);
      } else {
        await login(email, password);
      }
    } catch (err) {
      if (isRegistering) {
        setError('Error al registrar usuario. El email ya puede estar en uso.');
      } else {
        setError('Error al iniciar sesión. Verifica tus credenciales.');
      }
      console.error(err);
    }
    setLoading(false);
  };

  const appName = branding?.appName || 'HelpDesk';

  if (loadingBranding) {
    return (
      <Box sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}>
        <Typography variant="h5" sx={{ color: 'white' }}>Cargando...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: '-50%',
        right: '-50%',
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
        animation: 'pulse 15s ease-in-out infinite',
      },
      '@keyframes pulse': {
        '0%, 100%': { transform: 'scale(1)' },
        '50%': { transform: 'scale(1.1)' },
      }
    }}>
      <Container component="main" maxWidth="xs">
        <Paper
          elevation={24}
          sx={{
            p: 4,
            borderRadius: 4,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Logo */}
            {branding?.logoUrl ? (
              <Box sx={{
                mb: 3,
                animation: 'fadeIn 1s ease-in',
                '@keyframes fadeIn': {
                  from: { opacity: 0, transform: 'translateY(-20px)' },
                  to: { opacity: 1, transform: 'translateY(0)' }
                }
              }}>
                <img
                  src={branding.logoUrl}
                  alt="Logo"
                  style={{
                    width: '100px',
                    height: '100px',
                    objectFit: 'cover',
                    borderRadius: '50%',
                    border: '4px solid #667eea',
                    boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)'
                  }}
                />
              </Box>
            ) : (
              <Box sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 3,
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.4)',
                fontSize: '40px',
                color: 'white',
                fontWeight: 'bold'
              }}>
                {appName.charAt(0)}
              </Box>
            )}

            {/* Título */}
            <Typography
              component="h1"
              variant="h4"
              sx={{
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 1
              }}
            >
              {appName}
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {isRegistering ? 'Crear Nueva Cuenta' : 'Bienvenido de nuevo'}
            </Typography>

            {error && (
              <Alert
                severity={error.includes('exitosamente') ? 'success' : 'error'}
                sx={{ mb: 2, width: '100%', borderRadius: 2 }}
              >
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Correo Electrónico"
                name="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#667eea',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#667eea',
                    }
                  }
                }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Contraseña"
                type="password"
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '&:hover fieldset': {
                      borderColor: '#667eea',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#667eea',
                    }
                  }
                }}
              />

              {isRegistering && (
                <Alert severity="info" sx={{ mt: 2, mb: 2, borderRadius: 2 }}>
                  <strong>Nota:</strong> El primer usuario será Administrador.
                </Alert>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.5,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  textTransform: 'none',
                  boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                    boxShadow: '0 6px 30px rgba(102, 126, 234, 0.6)',
                    transform: 'translateY(-2px)'
                  },
                  '&:disabled': {
                    background: '#ccc'
                  }
                }}
              >
                {loading ? 'Procesando...' : (isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión')}
              </Button>
            </Box>

            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {isRegistering ? '¿Ya tienes cuenta?' : '¿Eres el primer usuario?'}
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => {
                    setIsRegistering(!isRegistering);
                    setError('');
                  }}
                  sx={{
                    ml: 1,
                    color: '#667eea',
                    fontWeight: 'bold',
                    textDecoration: 'none',
                    '&:hover': {
                      textDecoration: 'underline'
                    }
                  }}
                >
                  {isRegistering ? 'Iniciar Sesión' : 'Crear cuenta'}
                </Link>
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Footer */}
        <Typography
          variant="body2"
          align="center"
          sx={{
            mt: 3,
            color: 'rgba(255, 255, 255, 0.9)',
            textShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}
        >
          © {new Date().getFullYear()} Derechos Reservados por Softmasterscol - Ingeniero Jorge Rincón
        </Typography>
      </Container>
    </Box>
  );
};

export default Login;