// src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useOrg } from '../context/OrgContext';
import { createTicket, getTicketsListener, getAgentsByOrgId, updateTicketAttachments } from '../services/ticketService';
import { uploadMultipleFiles } from '../services/fileService';

// Componentes del Dashboard
import TicketList from '../components/TicketList';
import StatCard from '../components/StatCard';
import TicketStatusChart from '../components/TicketStatusChart';
import TicketCategoryChart from '../components/TicketCategoryChart';
import SentimentChart from '../components/SentimentChart'; // <--- NUEVO IMPORT
import FileUpload from '../components/FileUpload';
import Pagination from '../components/Pagination';

// Componentes de MUI
import { Grid, Box, Typography, Button, Container, Paper, LinearProgress } from '@mui/material';
import { Modal, TextField, Backdrop, Fade, Alert } from '@mui/material';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';

// Estilos para el Modal
const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 500,
    maxHeight: '90vh',
    overflow: 'auto',
    bgcolor: 'background.paper',
    border: '2px solid #000',
    boxShadow: 24,
    p: 4,
};

// Constantes para los selectores
const prioridades = ['Baja', 'Media', 'Alta', 'Urgente'];
const estados = ['Abierto', 'En Progreso', 'Cerrado'];

const Dashboard = () => {
    const { currentUser, userRole } = useAuth();
    const { orgData, loadingOrg } = useOrg();

    // Estados del Modal
    const [open, setOpen] = useState(false);
    const [asunto, setAsunto] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [categoria, setCategoria] = useState('');
    const [prioridad, setPrioridad] = useState('Media');
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Estado de Tickets
    const [tickets, setTickets] = useState([]);

    // Estados de Filtros
    const [categoryFilter, setCategoryFilter] = useState('Todos');
    const [statusFilter, setStatusFilter] = useState('Todos');
    const [assignedFilter, setAssignedFilter] = useState('Todos');
    const [priorityFilter, setPriorityFilter] = useState('Todas');
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Estado para agentes
    const [agents, setAgents] = useState([]);

    // Estados de Paginación
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);

    // Cálculo de Estadísticas Generales
    const stats = {
        abiertos: tickets.filter(t => t.estado === 'Abierto').length,
        enProgreso: tickets.filter(t => t.estado === 'En Progreso').length,
        cerrados: tickets.filter(t => t.estado === 'Cerrado').length,
        total: tickets.length
    };

    // Cálculo de Estadísticas de Sentimiento (IA)
    const sentimentStats = {
        negativo: tickets.filter(t => t.sentimiento === 'NEGATIVO').length,
        neutral: tickets.filter(t => t.sentimiento === 'NEUTRAL').length,
        positivo: tickets.filter(t => t.sentimiento === 'POSITIVO').length
    };

    // Funciones del Modal
    const handleOpen = () => setOpen(true);

    const handleClose = () => {
        setOpen(false);
        setError('');
        setSuccess('');
        setSelectedFiles([]);
        setUploadProgress(0);
    };

    const handleSubmitTicket = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!asunto || !descripcion || !categoria || !prioridad) {
            setError("Todos los campos son obligatorios.");
            return;
        }
        setLoading(true);

        try {
            // Primero crear el ticket para obtener el ID
            const ticketData = {
                asunto,
                descripcion,
                categoria,
                prioridad,
                attachments: []
            };
            const newTicket = await createTicket(ticketData, currentUser);

            // Si hay archivos, subirlos y actualizar el ticket
            if (selectedFiles.length > 0) {
                try {
                    const attachments = await uploadMultipleFiles(
                        selectedFiles,
                        newTicket.id,
                        currentUser.orgId,
                        (progress) => setUploadProgress(progress)
                    );

                    // Actualizar el ticket con los attachments
                    await updateTicketAttachments(newTicket.id, attachments);

                    console.log('Archivos subidos y guardados exitosamente:', attachments);
                    setSuccess(`¡Ticket creado exitosamente con ${attachments.length} archivo(s) adjunto(s)!`);
                } catch (uploadError) {
                    console.error('Error al subir archivos:', uploadError);
                    setSuccess('Ticket creado, pero hubo un error al subir algunos archivos');
                }
            } else {
                setSuccess('¡Ticket creado exitosamente!');
            }

            setLoading(false);

            // Limpiar formulario
            setAsunto('');
            setDescripcion('');
            setCategoria('');
            setPrioridad('Media');
            setSelectedFiles([]);
            setUploadProgress(0);

            setTimeout(() => {
                handleClose();
            }, 2000);

        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    // Cargar agentes si el usuario es Admin
    useEffect(() => {
        const loadAgents = async () => {
            if (userRole === 'Admin' && currentUser?.orgId) {
                try {
                    const fetchedAgents = await getAgentsByOrgId(currentUser.orgId);
                    setAgents(fetchedAgents);
                } catch (error) {
                    console.error("Error al cargar agentes:", error);
                }
            }
        };
        loadAgents();
    }, [userRole, currentUser]);

    // Listener de Tickets (con filtros actualizados)
    useEffect(() => {
        if (!currentUser) return;
        let unsubscribe;

        try {
            const filters = {
                category: categoryFilter,
                status: statusFilter,
                assigned: assignedFilter,
                priority: priorityFilter,
                startDate: startDate,
                endDate: endDate
            };

            // Si el usuario es Agente, filtrar automáticamente solo sus tickets
            if (userRole === 'Agente') {
                filters.assigned = currentUser.email;
            }

            unsubscribe = getTicketsListener((fetchedTickets) => {
                setTickets(fetchedTickets);
            }, currentUser, filters);

        } catch (error) {
            console.error(error);
        }

        return () => {
            if (unsubscribe) {
                unsubscribe();
            }
        };
    }, [currentUser, categoryFilter, statusFilter, assignedFilter, priorityFilter, startDate, endDate]);

    // Filtrado local por término de búsqueda
    const filteredTickets = tickets.filter(ticket => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (
            ticket.asunto.toLowerCase().includes(term) ||
            ticket.descripcion.toLowerCase().includes(term)
        );
    });

    // Paginación de tickets filtrados
    const paginatedTickets = filteredTickets.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    // Handlers de paginación
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0); // Reset a la primera página
    };

    // Mostrar loading mientras carga la organización
    if (loadingOrg) {
        return (
            <Container maxWidth="xl" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <Typography>Cargando organización...</Typography>
            </Container>
        );
    }

    return (
        <>
            <Container maxWidth="xl" sx={{ mb: 4 }}>
                {/* Barra de Acciones con filtros */}
                <Box sx={{ mb: 4 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 3
                        }}
                    >
                        <Typography variant="h4">
                            Panel de Gestión
                        </Typography>

                        <Button variant="contained" onClick={handleOpen}>
                            Nuevo Ticket
                        </Button>
                    </Box>

                    {/* Filtros Avanzados */}
                    <Paper sx={{ p: 2, mb: 3 }}>
                        <Grid container spacing={2} alignItems="center">
                            {/* Búsqueda por Texto */}
                            <Grid item xs={12} md={3}>
                                <TextField
                                    fullWidth
                                    label="Buscar por asunto o descripción"
                                    variant="outlined"
                                    size="small"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </Grid>

                            {/* Filtro de Categoría */}
                            <Grid item xs={12} md={2}>
                                <FormControl fullWidth size="small">
                                    <InputLabel id="category-filter-label">Categoría</InputLabel>
                                    <Select
                                        labelId="category-filter-label"
                                        value={categoryFilter}
                                        label="Categoría"
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                    >
                                        <MenuItem value="Todos"><em>-- Todas --</em></MenuItem>
                                        {orgData && orgData.categories ? (
                                            orgData.categories.map((cat) => (
                                                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                                            ))
                                        ) : (
                                            <MenuItem disabled><em>No hay categorías</em></MenuItem>
                                        )}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Filtro de Prioridad */}
                            <Grid item xs={12} md={2}>
                                <FormControl fullWidth size="small">
                                    <InputLabel id="priority-filter-label">Prioridad</InputLabel>
                                    <Select
                                        labelId="priority-filter-label"
                                        value={priorityFilter}
                                        label="Prioridad"
                                        onChange={(e) => setPriorityFilter(e.target.value)}
                                    >
                                        <MenuItem value="Todas"><em>-- Todas --</em></MenuItem>
                                        {prioridades.map((p) => (
                                            <MenuItem key={p} value={p}>{p}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Filtro de Estado */}
                            <Grid item xs={12} md={2}>
                                <FormControl fullWidth size="small">
                                    <InputLabel id="status-filter-label">Estado</InputLabel>
                                    <Select
                                        labelId="status-filter-label"
                                        value={statusFilter}
                                        label="Estado"
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                    >
                                        <MenuItem value="Todos"><em>-- Todos --</em></MenuItem>
                                        {estados.map((est) => (
                                            <MenuItem key={est} value={est}>{est}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Filtro de Asignado (Solo Admin) */}
                            {userRole === 'Admin' && (
                                <Grid item xs={12} md={3}>
                                    <FormControl fullWidth size="small">
                                        <InputLabel id="assigned-filter-label">Asignado a</InputLabel>
                                        <Select
                                            labelId="assigned-filter-label"
                                            value={assignedFilter}
                                            label="Asignado a"
                                            onChange={(e) => setAssignedFilter(e.target.value)}
                                        >
                                            <MenuItem value="Todos"><em>-- Todos --</em></MenuItem>
                                            <MenuItem value="No asignado"><em>-- No asignado --</em></MenuItem>
                                            {agents.map((agent) => (
                                                <MenuItem key={agent.id} value={agent.email}>
                                                    {agent.nombre || agent.email}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                            )}

                            {/* Filtros de Fecha */}
                            <Grid item xs={12} md={2}>
                                <TextField
                                    fullWidth
                                    label="Desde"
                                    type="date"
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                />
                            </Grid>
                            <Grid item xs={12} md={2}>
                                <TextField
                                    fullWidth
                                    label="Hasta"
                                    type="date"
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                            </Grid>

                            {/* Botón Limpiar */}
                            <Grid item xs={12} md={2}>
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    onClick={() => {
                                        setSearchTerm('');
                                        setCategoryFilter('Todos');
                                        setStatusFilter('Todos');
                                        setPriorityFilter('Todas');
                                        setAssignedFilter('Todos');
                                        setStartDate('');
                                        setEndDate('');
                                    }}
                                >
                                    Limpiar
                                </Button>
                            </Grid>
                        </Grid>
                    </Paper>
                </Box>

                {/* Estadísticas Rápidas */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard title="Total Tickets" value={stats.total} color="primary.main" />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard title="Tickets Abiertos" value={stats.abiertos} color="success.main" />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard title="En Progreso" value={stats.enProgreso} color="warning.main" />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard title="Cerrados" value={stats.cerrados} color="error.main" />
                    </Grid>
                </Grid>

                {/* Sección de Gráficos */}
                <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                    Métricas y Reportes
                </Typography>
                
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    {/* Gráfico de Sentimientos (NUEVO) */}
                    <Grid item xs={12} md={4}>
                        <SentimentChart 
                            sentimentData={[
                                sentimentStats.negativo, // Rojo
                                sentimentStats.neutral,  // Gris
                                sentimentStats.positivo  // Verde
                            ]} 
                        />
                    </Grid>

                    {/* Gráfico de Estados */}
                    <Grid item xs={12} md={4}>
                        <TicketStatusChart chartData={[stats.abiertos, stats.enProgreso, stats.cerrados]} />
                    </Grid>

                    {/* Gráfico de Categorías */}
                    <Grid item xs={12} md={4}>
                        <TicketCategoryChart tickets={tickets} categories={orgData?.categories || []} />
                    </Grid>
                </Grid>

                {/* Lista de Tickets */}
                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <Paper elevation={3} sx={{ p: 2 }}>
                            <Typography variant="h6" gutterBottom>
                                Tickets Recientes
                            </Typography>
                            <TicketList tickets={paginatedTickets} />

                            {/* Componente de Paginación */}
                            <Pagination
                                count={filteredTickets.length}
                                page={page}
                                rowsPerPage={rowsPerPage}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                            />
                        </Paper>
                    </Grid>
                </Grid>
            </Container>

            {/* Modal de Nuevo Ticket */}
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="transition-modal-title"
                aria-describedby="transition-modal-description"
                closeAfterTransition
                BackdropComponent={Backdrop}
                BackdropProps={{ timeout: 500 }}
            >
                <Fade in={open}>
                    <Box sx={style} component="form" onSubmit={handleSubmitTicket}>
                        <Typography id="transition-modal-title" variant="h6" component="h2">
                            Crear Nuevo Ticket
                        </Typography>

                        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
                        {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}

                        <TextField
                            margin="normal" required fullWidth id="asunto"
                            label="Asunto" name="asunto" autoFocus
                            value={asunto}
                            onChange={(e) => setAsunto(e.target.value)}
                            disabled={loading}
                        />

                        <FormControl margin="normal" fullWidth required>
                            <InputLabel id="categoria-select-label">Categoría</InputLabel>
                            <Select
                                labelId="categoria-select-label"
                                id="categoria"
                                value={categoria}
                                label="Categoría"
                                onChange={(e) => setCategoria(e.target.value)}
                                disabled={loading}
                            >
                                {orgData && orgData.categories ? (
                                    orgData.categories.map((cat) => (
                                        <MenuItem key={cat} value={cat}>
                                            {cat}
                                        </MenuItem>
                                    ))
                                ) : (
                                    <MenuItem disabled>
                                        <em>No hay categorías disponibles</em>
                                    </MenuItem>
                                )}
                            </Select>
                        </FormControl>

                        <FormControl margin="normal" fullWidth required>
                            <InputLabel id="prioridad-select-label">Prioridad</InputLabel>
                            <Select
                                labelId="prioridad-select-label"
                                id="prioridad"
                                value={prioridad}
                                label="Prioridad"
                                onChange={(e) => setPrioridad(e.target.value)}
                                disabled={loading}
                            >
                                {prioridades.map((p) => (
                                    <MenuItem key={p} value={p}>
                                        {p}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <TextField
                            margin="normal" required fullWidth id="descripcion"
                            label="Descripción del Problema" name="descripcion"
                            multiline rows={4}
                            value={descripcion}
                            onChange={(e) => setDescripcion(e.target.value)}
                            disabled={loading}
                        />

                        {/* Componente de Upload de Archivos */}
                        <Box sx={{ mt: 2 }}>
                            <Typography variant="subtitle2" gutterBottom>
                                Archivos Adjuntos (Opcional)
                            </Typography>
                            <FileUpload
                                onFilesChange={setSelectedFiles}
                                disabled={loading}
                            />
                        </Box>

                        {/* Barra de progreso de upload */}
                        {loading && uploadProgress > 0 && (
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="caption" color="text.secondary">
                                    Subiendo archivos: {Math.round(uploadProgress)}%
                                </Typography>
                                <LinearProgress variant="determinate" value={uploadProgress} />
                            </Box>
                        )}

                        <Button
                            type="submit" fullWidth variant="contained"
                            disabled={loading} sx={{ mt: 3, mb: 2 }}
                        >
                            {loading ? 'Creando ticket...' : 'Crear Ticket'}
                        </Button>
                    </Box>
                </Fade>
            </Modal>
        </>
    );
};

export default Dashboard;