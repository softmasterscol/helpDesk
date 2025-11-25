// src/pages/Profile.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { uploadProfileImage } from '../services/fileService';
import {
    Container,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Avatar,
    Box,
    Alert
} from '@mui/material';

const Profile = () => {
    const { currentUser, updateUserProfile, updateUserPassword } = useAuth();

    // Estados para perfil
    const [displayName, setDisplayName] = useState('');
    const [photoURL, setPhotoURL] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(false);

    // Estados para contraseña
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loadingPassword, setLoadingPassword] = useState(false);

    // Estados de feedback
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (currentUser) {
            setDisplayName(currentUser.displayName || '');
            setPhotoURL(currentUser.photoURL || '');
        }
    }, [currentUser]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoadingProfile(true);

        try {
            let currentPhotoURL = photoURL;

            // Si hay un archivo seleccionado, subirlo primero
            if (selectedFile) {
                currentPhotoURL = await uploadProfileImage(selectedFile, currentUser.uid);
                setPhotoURL(currentPhotoURL); // Actualizar estado local
            }

            await updateUserProfile(displayName, currentPhotoURL);
            setSuccess('Perfil actualizado correctamente');
            setSelectedFile(null); // Limpiar archivo seleccionado
        } catch (err) {
            setError('Error al actualizar perfil: ' + err.message);
        } finally {
            setLoadingProfile(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (password !== confirmPassword) {
            return setError('Las contraseñas no coinciden');
        }

        if (password.length < 6) {
            return setError('La contraseña debe tener al menos 6 caracteres');
        }

        setLoadingPassword(true);

        try {
            await updateUserPassword(password);
            setSuccess('Contraseña actualizada correctamente');
            setPassword('');
            setConfirmPassword('');
        } catch (err) {
            setError('Error al actualizar contraseña: ' + err.message);
        } finally {
            setLoadingPassword(false);
        }
    };

    return (
        <Container maxWidth="md">
            <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>
                Mi Perfil
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <Grid container spacing={4}>
                {/* Sección de Información Personal */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Información Personal
                        </Typography>

                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                            <Avatar
                                src={photoURL}
                                alt={displayName}
                                sx={{ width: 100, height: 100 }}
                            />
                        </Box>

                        <form onSubmit={handleUpdateProfile}>
                            <TextField
                                label="Nombre Completo"
                                fullWidth
                                margin="normal"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                            />

                            <Box sx={{ mt: 2, mb: 2 }}>
                                <Typography variant="subtitle2" gutterBottom>
                                    Foto de Perfil
                                </Typography>
                                <input
                                    accept="image/*"
                                    style={{ display: 'none' }}
                                    id="raised-button-file"
                                    type="file"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setSelectedFile(e.target.files[0]);
                                            // Previsualización local
                                            setPhotoURL(URL.createObjectURL(e.target.files[0]));
                                        }
                                    }}
                                />
                                <label htmlFor="raised-button-file">
                                    <Button variant="outlined" component="span" fullWidth>
                                        {selectedFile ? selectedFile.name : 'Seleccionar Imagen'}
                                    </Button>
                                </label>
                                {selectedFile && (
                                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                        Archivo seleccionado para subir
                                    </Typography>
                                )}
                            </Box>

                            <TextField
                                label="Email"
                                fullWidth
                                margin="normal"
                                value={currentUser?.email || ''}
                                disabled
                                helperText="El email no se puede cambiar"
                            />

                            <TextField
                                label="Rol"
                                fullWidth
                                margin="normal"
                                value={currentUser?.role || 'Usuario'}
                                disabled
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                sx={{ mt: 2 }}
                                disabled={loadingProfile}
                            >
                                {loadingProfile ? 'Guardando...' : 'Guardar Cambios'}
                            </Button>
                        </form>
                    </Paper>
                </Grid>

                {/* Sección de Seguridad */}
                <Grid item xs={12} md={6}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Seguridad
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                            Cambiar contraseña
                        </Typography>

                        <form onSubmit={handleUpdatePassword}>
                            <TextField
                                label="Nueva Contraseña"
                                type="password"
                                fullWidth
                                margin="normal"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />

                            <TextField
                                label="Confirmar Contraseña"
                                type="password"
                                fullWidth
                                margin="normal"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                color="warning"
                                fullWidth
                                sx={{ mt: 2 }}
                                disabled={loadingPassword}
                            >
                                {loadingPassword ? 'Actualizando...' : 'Cambiar Contraseña'}
                            </Button>
                        </form>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    );
};

export default Profile;
