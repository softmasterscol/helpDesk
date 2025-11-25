// src/pages/TicketDetail.js
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  getTicketById,
  updateTicketStatus,
  addCommentToTicket,
  getCommentsListener,
  assignTicketToAgent,
  getAgentsByOrgId
} from '../services/ticketService';
import { uploadMultipleFiles } from '../services/fileService';
import { useAuth } from '../context/AuthContext';

// Componentes personalizados
import { FileAttachmentList } from '../components/FileAttachment';
import FileUpload from '../components/FileUpload';

// Imports de MUI
import {
  Container, Typography, Box, CircularProgress, Alert, Paper,
  Button, Select, MenuItem, FormControl, InputLabel,
  TextField, List, ListItem, ListItemText, Divider, LinearProgress
} from '@mui/material';

const TicketDetail = () => {
  const { ticketId } = useParams();
  const { currentUser, userRole } = useAuth();

  // Estados del Ticket
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('');

  // Estados para Comentarios
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentError, setCommentError] = useState("");

  // Estados para archivos adjuntos en comentarios
  const [selectedCommentFiles, setSelectedCommentFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Estados para Asignación
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");

  // useEffect para cargar el TICKET
  useEffect(() => {
    if (!currentUser) return;
    const fetchTicket = async () => {
      setLoading(true);
      try {
        const data = await getTicketById(ticketId, currentUser);
        setTicket(data);
        setEstado(data.estado);
        setSelectedAgent(data.asignadoA || "");
        setError('');
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    };
    fetchTicket();
  }, [ticketId, currentUser]);

  // useEffect para cargar agentes (solo Admin)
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

  // useEffect para cargar los COMENTARIOS
  useEffect(() => {
    try {
      const unsubscribe = getCommentsListener(ticketId, (fetchedComments) => {
        setComments(fetchedComments);
      });
      return () => unsubscribe();
    } catch (error) {
      console.error(error);
      setCommentError("No se pudieron cargar los comentarios.");
    }
  }, [ticketId]);

  // Manejar cambio de estado del TICKET
  const handleStatusChange = async () => {
    try {
      await updateTicketStatus(ticketId, estado);
      setTicket({ ...ticket, estado: estado });
      alert("¡Estado actualizado!");
    } catch (err) {
      alert("Error al actualizar el estado.");
    }
  };

  // Manejar envío de nuevo COMENTARIO con archivos adjuntos
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (newComment.trim() === "") {
      setCommentError("El comentario no puede estar vacío.");
      return;
    }
    setCommentLoading(true);
    setCommentError("");

    try {
      let attachments = [];

      // Si hay archivos, subirlos primero
      if (selectedCommentFiles.length > 0) {
        try {
          attachments = await uploadMultipleFiles(
            selectedCommentFiles,
            ticketId,
            currentUser.orgId,
            (progress) => setUploadProgress(progress)
          );
          console.log('Archivos subidos en comentario:', attachments);
        } catch (uploadError) {
          console.error('Error al subir archivos:', uploadError);
          setCommentError('Error al subir algunos archivos, pero el comentario se enviará');
        }
      }

      // Agregar comentario con o sin archivos
      await addCommentToTicket(ticketId, newComment, currentUser, attachments);
      setNewComment(""); // Limpiamos el campo
      setSelectedCommentFiles([]); // Limpiamos archivos seleccionados
      setUploadProgress(0);
    } catch (error) {
      console.error(error);
      setCommentError("Error al enviar el comentario.");
    }
    setCommentLoading(false);
  };

  // Manejar asignación de agente
  const handleAssignAgent = async () => {
    if (!selectedAgent) {
      alert("Selecciona un agente.");
      return;
    }
    try {
      const agent = agents.find(a => a.id === selectedAgent);
      if (agent) {
        await assignTicketToAgent(ticketId, agent.id, agent.email);
        setTicket({ ...ticket, asignadoA: agent.id, asignadoEmail: agent.email });
        alert("Ticket asignado exitosamente.");
      }
    } catch (error) {
      console.error(error);
      alert("Error al asignar el ticket.");
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
  }
  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }
  if (!ticket) {
    return <Alert severity="info">No se encontró el ticket.</Alert>;
  }

  const fechaCreacion = ticket.creadoEn
    ? new Date(ticket.creadoEn.seconds * 1000).toLocaleString()
    : 'N/A';

  return (
    <Container maxWidth="md">

      {/* Sección Detalles del Ticket */}
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Asunto: {ticket.asunto}
        </Typography>

        <Typography variant="body1" sx={{ mt: 2, whiteSpace: 'pre-wrap' }}>
          <strong>Descripción:</strong><br />
          {ticket.descripcion}
        </Typography>

        {/* Archivos adjuntos del ticket */}
        {ticket.attachments && ticket.attachments.length > 0 && (
          <FileAttachmentList
            attachments={ticket.attachments}
            title="Archivos Adjuntos del Ticket"
          />
        )}

        <Box sx={{ mt: 3, p: 2, bgcolor: '#f4f4f4', borderRadius: 1 }}>
          <Typography variant="subtitle2">
            Creado por: {ticket.emailCreador}
          </Typography>
          <Typography variant="subtitle2">
            Fecha: {fechaCreacion}
          </Typography>
          <Typography variant="subtitle2">
            Prioridad: {ticket.prioridad || 'N/A'}
          </Typography>
          <Typography variant="subtitle2">
            Categoría: {ticket.categoria || 'N/A'}
          </Typography>
          <Typography variant="subtitle2">
            Asignado a: {ticket.asignadoEmail || 'No asignado'}
          </Typography>

          {/* SLA Info */}
          {ticket.fechaVencimiento && ticket.estado !== 'Cerrado' && (
            <>
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2" color="text.secondary">
                Vence: {ticket.fechaVencimiento.toDate ? ticket.fechaVencimiento.toDate().toLocaleString() : new Date(ticket.fechaVencimiento).toLocaleString()}
              </Typography>
              <Typography variant="subtitle2" sx={{
                fontWeight: 'bold',
                color: (ticket.fechaVencimiento.toDate ? ticket.fechaVencimiento.toDate() : new Date(ticket.fechaVencimiento)) < new Date() ? 'error.main' : 'success.main'
              }}>
                Tiempo Restante: {(() => {
                  const vencimiento = ticket.fechaVencimiento.toDate ? ticket.fechaVencimiento.toDate() : new Date(ticket.fechaVencimiento);
                  const now = new Date();
                  const diffMs = vencimiento - now;

                  if (diffMs < 0) return "VENCIDO";

                  const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
                  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                  return `${diffHrs}h ${diffMins}m`;
                })()}
              </Typography>
            </>
          )}
        </Box>

        {/* Sección Actualizar Estado */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6">Actualizar Estado</Typography>
          <FormControl sx={{ m: 1, minWidth: 200 }} size="small">
            <InputLabel id="estado-select-label">Estado</InputLabel>
            <Select
              labelId="estado-select-label"
              id="estado-select"
              value={estado}
              label="Estado"
              onChange={(e) => setEstado(e.target.value)}
            >
              <MenuItem value="Abierto">Abierto</MenuItem>
              <MenuItem value="En Progreso">En Progreso</MenuItem>
              <MenuItem value="Cerrado">Cerrado</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            onClick={handleStatusChange}
            sx={{ m: 1 }}
          >
            Guardar Estado
          </Button>
        </Box>

        {/* Sección Asignar Agente (solo para Admin) */}
        {userRole === 'Admin' && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6">Asignar Agente</Typography>
            <FormControl sx={{ m: 1, minWidth: 200 }} size="small">
              <InputLabel id="agent-select-label">Agente</InputLabel>
              <Select
                labelId="agent-select-label"
                id="agent-select"
                value={selectedAgent}
                label="Agente"
                onChange={(e) => setSelectedAgent(e.target.value)}
              >
                <MenuItem value="">
                  <em>No asignar</em>
                </MenuItem>
                {agents.map((agent) => (
                  <MenuItem key={agent.id} value={agent.id}>
                    {agent.email}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              onClick={handleAssignAgent}
              sx={{ m: 1 }}
            >
              Asignar
            </Button>
          </Box>
        )}
      </Paper>

      {/* Sección Comentarios */}
      <Paper sx={{ p: 4, mt: 3 }}>
        <Typography variant="h5" gutterBottom>
          Historial / Comentarios
        </Typography>

        {/* Formulario nuevo comentario */}
        <Box component="form" onSubmit={handleAddComment} sx={{ mb: 3 }}>
          <TextField
            label="Añadir un comentario..."
            fullWidth
            multiline
            rows={3}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            variant="outlined"
            disabled={commentLoading}
          />

          {/* Upload de archivos para comentarios */}
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Archivos Adjuntos (Opcional)
            </Typography>
            <FileUpload
              onFilesChange={setSelectedCommentFiles}
              disabled={commentLoading}
              maxFiles={3}
            />
          </Box>

          {/* Barra de progreso */}
          {commentLoading && uploadProgress > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Subiendo archivos: {Math.round(uploadProgress)}%
              </Typography>
              <LinearProgress variant="determinate" value={uploadProgress} />
            </Box>
          )}

          {commentError && <Alert severity="error" sx={{ mt: 1 }}>{commentError}</Alert>}
          <Button
            type="submit"
            variant="contained"
            disabled={commentLoading}
            sx={{ mt: 2 }}
          >
            {commentLoading ? "Enviando..." : "Añadir Comentario"}
          </Button>
        </Box>

        <Divider />

        {/* Lista de comentarios */}
        <List>
          {comments.length === 0 ? (
            <Typography sx={{ textAlign: 'center', mt: 2, color: 'text.secondary' }}>
              No hay comentarios en este ticket aún.
            </Typography>
          ) : (
            comments.map((comment) => (
              <React.Fragment key={comment.id}>
                <ListItem alignItems="flex-start" sx={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                  <ListItemText
                    primary={<strong>{comment.emailCreador}</strong>}
                    secondary={
                      <>
                        <Typography
                          sx={{ display: 'block', mb: 1 }}
                          component="span"
                          variant="body2"
                          color="text.primary"
                        >
                          {comment.text}
                        </Typography>
                        {new Date(comment.creadoEn.seconds * 1000).toLocaleString()}
                      </>
                    }
                  />

                  {/* Archivos adjuntos del comentario */}
                  {comment.attachments && comment.attachments.length > 0 && (
                    <Box sx={{ mt: 2, width: '100%' }}>
                      <FileAttachmentList
                        attachments={comment.attachments}
                        title="Archivos"
                      />
                    </Box>
                  )}
                </ListItem>
                <Divider variant="inset" component="li" />
              </React.Fragment>
            ))
          )}
        </List>
      </Paper>

    </Container>
  );
};

export default TicketDetail;