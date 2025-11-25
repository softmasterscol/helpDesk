// src/components/UserRoleManager.js
import React, { useState, useEffect } from 'react';
import { db } from '../firebaseConfig';
import { collection, getDocs, doc, updateDoc, query, where } from 'firebase/firestore';
import { useOrg } from '../context/OrgContext';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress
} from '@mui/material';

const UserRoleManager = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { orgData } = useOrg();

  useEffect(() => {
    if (orgData?.id) {
      loadUsers();
    }
  }, [orgData?.id]);

  const loadUsers = async () => {
    if (!orgData?.id) return;

    setLoading(true);
    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("orgId", "==", orgData.id));
      const querySnapshot = await getDocs(q);

      const usersData = [];
      querySnapshot.forEach((doc) => {
        usersData.push({ id: doc.id, ...doc.data() });
      });

      console.log("Usuarios cargados:", usersData);
      setUsers(usersData);
      setError('');
    } catch (err) {
      console.error("Error al cargar usuarios:", err);
      setError("Error al cargar la lista de usuarios. Verifica tus permisos.");
    }
    setLoading(false);
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        role: newRole
      });

      // Actualizar estado local
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.id === userId ? { ...user, role: newRole } : user
        )
      );

      setSuccess(`Rol de usuario actualizado exitosamente.`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error("Error al actualizar rol:", err);
      setError("Error al actualizar el rol del usuario.");
      setTimeout(() => setError(''), 3000);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ textAlign: 'center', mt: 4 }}>
        <CircularProgress />
        <Typography>Cargando usuarios...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        Gestión de Roles de Usuario
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Usuarios de la Organización
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Email</TableCell>
                <TableCell>Rol Actual</TableCell>
                <TableCell>Cambiar Rol</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.role || 'Usuario'}</TableCell>
                  <TableCell>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <InputLabel>Cambiar a</InputLabel>
                      <Select
                        value=""
                        label="Cambiar a"
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      >
                        <MenuItem value="Usuario">Usuario</MenuItem>
                        <MenuItem value="Agente">Agente</MenuItem>
                        <MenuItem value="Admin">Admin</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {users.length === 0 && (
          <Typography sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
            No se encontraron usuarios en la organización.
          </Typography>
        )}
      </Paper>
    </Container>
  );
};

export default UserRoleManager;