// src/pages/TicketDetail.js
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  getTicketById,
  updateTicketStatus,
  addCommentToTicket,
  getCommentsListener,
  assignTicketToAgent,
  getAgentsByOrgId,
  updateTicketSentiment 
} from '../services/ticketService';
import { uploadMultipleFiles } from '../services/fileService';
import { useAuth } from '../context/AuthContext';

// Servicios IA
import { sugerirRespuesta, analizarSentimiento } from '../services/aiService';

// Componentes y MUI
import { FileAttachmentList } from '../components/FileAttachment';
import FileUpload from '../components/FileUpload';
import {
  Container, Typography, Box, CircularProgress, Alert, Paper,
  Button, Select, MenuItem, FormControl, InputLabel,
  TextField, List, ListItem, ListItemText, Divider, LinearProgress, Chip
} from '@mui/material';
import PsychologyIcon from '@mui/icons-material/Psychology'; // Icono de cerebro

const TicketDetail = () => {
  const { ticketId } = useParams();
  const { currentUser, userRole } = useAuth();

  // Estados Generales
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [estado, setEstado] = useState('');

  // Estados Comentarios
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [selectedCommentFiles, setSelectedCommentFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Estados IA
  const [aiLoading, setAiLoading] = useState(false);
  const [sentimiento, setSentimiento] = useState(null);
  const [analizandoSentimiento, setAnalizandoSentimiento] = useState(false); // Estado para carga manual

  // Estados Asignación
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState("");

  // Carga del Ticket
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

        // Si ya tiene sentimiento guardado, lo mostramos
        if (data.sentimiento) {
          setSentimiento(data.sentimiento);
        }
      } catch (err) {
        setError(err.message);
      }
      setLoading(false);
    };
    fetchTicket();
  }, [ticketId, currentUser]);

  // Carga agentes y comentarios
  useEffect(() => {
    const loadAgents = async () => {
      if (userRole === 'Admin' && currentUser?.orgId) {
        try {
          const fetchedAgents = await getAgentsByOrgId(currentUser.orgId);
          setAgents(fetchedAgents);
        } catch (error) { console.error(error); }
      }
    };
    loadAgents();
  }, [userRole, currentUser]);

  useEffect(() => {
    try {
      const unsubscribe = getCommentsListener(ticketId, setComments);
      return () => unsubscribe();
    } catch (error) { setCommentError("Error cargando comentarios."); }
  }, [ticketId]);

  // --- FUNCIÓN MANUAL: Analizar Sentimiento al dar clic ---
  const handleAnalizarSentimiento = async () => {
    if (!ticket?.descripcion) return;
    setAnalizandoSentimiento(true);
    try {
      const resultado = await analizarSentimiento(ticket.descripcion);
      setSentimiento(resultado);
      // Guardamos en BD para el futuro
      await updateTicketSentiment(ticketId, resultado);
    } catch (error) {
      console.error("Error analizando sentimiento", error);
    }
    setAnalizandoSentimiento(false);
  };

  // Manejadores
  const handleStatusChange = async () => {
    try {
      await updateTicketStatus(ticketId, estado);
      setTicket({ ...ticket, estado });
      alert("¡Estado actualizado!");
    } catch (err) { alert("Error al actualizar estado."); }
  };

  const generarSugerenciaIA = async () => {
    if (!ticket) return;
    setAiLoading(true);
    setCommentError("");
    try {
      const sugerencia = await sugerirRespuesta(ticket.descripcion, ticket.emailCreador);
      setNewComment(sugerencia);
    } catch (error) {
      setCommentError("No se pudo generar la sugerencia.");
    }
    setAiLoading(false);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (newComment.trim() === "") { setCommentError("Comentario vacío."); return; }
    setCommentLoading(true);
    setCommentError("");
    try {
      let attachments = [];
      if (selectedCommentFiles.length > 0) {
        try {
          attachments = await uploadMultipleFiles(selectedCommentFiles, ticketId, currentUser.orgId, p => setUploadProgress(p));
        } catch (uErr) { setCommentError('Error al subir archivos.'); }
      }
      await addCommentToTicket(ticketId, newComment, currentUser, attachments);
      setNewComment(""); setSelectedCommentFiles([]); setUploadProgress(0);
    } catch (error) { setCommentError("Error al enviar comentario."); }
    setCommentLoading(false);
  };

  const handleAssignAgent = async () => {
    if (!selectedAgent) { alert("Selecciona agente."); return; }
    try {
      const agent = agents.find(a => a.id === selectedAgent);
      if (agent) {
        await assignTicketToAgent(ticketId, agent.id, agent.email);
        setTicket({ ...ticket, asignadoA: agent.id, asignadoEmail: agent.email });
        alert("Asignado exitosamente.");
      }
    } catch (e) { alert("Error al asignar."); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!ticket) return <Alert severity="info">Ticket no encontrado.</Alert>;

  const fechaCreacion = ticket.creadoEn ? new Date(ticket.creadoEn.seconds * 1000).toLocaleString() : 'N/A';

  return (
    <Container maxWidth="md">
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>Asunto: {ticket.asunto}</Typography>
        <Typography variant="body1" sx={{ mt: 2, whiteSpace: 'pre-wrap' }}>
          <strong>Descripción:</strong><br />{ticket.descripcion}
        </Typography>

        {ticket.attachments?.length > 0 && <FileAttachmentList attachments={ticket.attachments} title="Adjuntos" />}

        <Box sx={{ mt: 3, p: 2, bgcolor: '#f4f4f4', borderRadius: 1 }}>
          <Typography variant="subtitle2">Creado por: {ticket.emailCreador}</Typography>
          <Typography variant="subtitle2">Fecha: {fechaCreacion}</Typography>
          <Typography variant="subtitle2">Prioridad: {ticket.prioridad || 'N/A'}</Typography>

          {/* --- AQUÍ ESTÁ EL BOTÓN NUEVO --- */}
          <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="subtitle2"><strong>Humor del Cliente:</strong></Typography>
            
            {sentimiento ? (
              // Si ya lo calculamos, mostramos el resultado
              <Chip 
                label={sentimiento === 'NEGATIVO' ? "😡 ENOJADO / URGENTE" : sentimiento === 'POSITIVO' ? "😊 FELIZ" : "😐 NEUTRAL"} 
                color={sentimiento === 'NEGATIVO' ? "error" : sentimiento === 'POSITIVO' ? "success" : "default"}
                size="small" variant="filled"
              />
            ) : (
              // Si NO, mostramos el botón para calcularlo
              <Button 
                variant="outlined" 
                size="small" 
                onClick={handleAnalizarSentimiento}
                disabled={analizandoSentimiento}
                startIcon={analizandoSentimiento ? <CircularProgress size={16} /> : <PsychologyIcon />}
                sx={{ ml: 1, textTransform: 'none', fontSize: '0.8rem' }}
              >
                {analizandoSentimiento ? "Analizando..." : "Analizar con IA"}
              </Button>
            )}
          </Box>
          {/* ------------------------------- */}

          <Typography variant="subtitle2">Categoría: {ticket.categoria || 'N/A'}</Typography>
          <Typography variant="subtitle2">Asignado a: {ticket.asignadoEmail || 'No asignado'}</Typography>
          
          {ticket.fechaVencimiento && ticket.estado !== 'Cerrado' && (
             <>
               <Divider sx={{ my: 1 }} />
               <Typography variant="subtitle2" color="text.secondary">
                 Vence: {ticket.fechaVencimiento.toDate ? ticket.fechaVencimiento.toDate().toLocaleString() : 'N/A'}
               </Typography>
             </>
          )}
        </Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6">Actualizar Estado</Typography>
          <FormControl sx={{ m: 1, minWidth: 200 }} size="small">
            <InputLabel>Estado</InputLabel>
            <Select value={estado} label="Estado" onChange={(e) => setEstado(e.target.value)}>
              <MenuItem value="Abierto">Abierto</MenuItem>
              <MenuItem value="En Progreso">En Progreso</MenuItem>
              <MenuItem value="Cerrado">Cerrado</MenuItem>
            </Select>
          </FormControl>
          <Button variant="contained" onClick={handleStatusChange} sx={{ m: 1 }}>Guardar Estado</Button>
        </Box>

        {userRole === 'Admin' && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6">Asignar Agente</Typography>
            <FormControl sx={{ m: 1, minWidth: 200 }} size="small">
              <InputLabel>Agente</InputLabel>
              <Select value={selectedAgent} label="Agente" onChange={(e) => setSelectedAgent(e.target.value)}>
                <MenuItem value=""><em>No asignar</em></MenuItem>
                {agents.map((agent) => (<MenuItem key={agent.id} value={agent.id}>{agent.email}</MenuItem>))}
              </Select>
            </FormControl>
            <Button variant="contained" onClick={handleAssignAgent} sx={{ m: 1 }}>Asignar</Button>
          </Box>
        )}
      </Paper>

      <Paper sx={{ p: 4, mt: 3 }}>
        <Typography variant="h5" gutterBottom>Historial / Comentarios</Typography>
        <Box component="form" onSubmit={handleAddComment} sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
            <Button variant="outlined" color="secondary" size="small" onClick={generarSugerenciaIA} disabled={aiLoading || loading}>
               <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {aiLoading && <CircularProgress size={16} color="inherit" />}
                {aiLoading ? "Generando..." : "✨ Sugerir Respuesta con IA"}
              </span>
            </Button>
          </Box>
          <TextField label="Añadir comentario..." fullWidth multiline rows={3} value={newComment} onChange={(e) => setNewComment(e.target.value)} disabled={commentLoading} />
          <Box sx={{ mt: 2 }}><FileUpload onFilesChange={setSelectedCommentFiles} disabled={commentLoading} maxFiles={3} /></Box>
          {commentLoading && <LinearProgress variant="determinate" value={uploadProgress} sx={{ mt: 2 }} />}
          {commentError && <Alert severity="error" sx={{ mt: 1 }}>{commentError}</Alert>}
          <Button type="submit" variant="contained" disabled={commentLoading} sx={{ mt: 2 }}>{commentLoading ? "Enviando..." : "Añadir Comentario"}</Button>
        </Box>
        <Divider />
        <List>
          {comments.map((comment) => (
             <React.Fragment key={comment.id}>
               <ListItem alignItems="flex-start" sx={{ flexDirection: 'column' }}>
                 <ListItemText primary={<strong>{comment.emailCreador}</strong>} secondary={<>{comment.text}<br/><small>{new Date(comment.creadoEn.seconds * 1000).toLocaleString()}</small></>} />
                 {comment.attachments?.length > 0 && <FileAttachmentList attachments={comment.attachments} title="Archivos" />}
               </ListItem>
               <Divider variant="inset" component="li" />
             </React.Fragment>
          ))}
        </List>
      </Paper>
    </Container>
  );
};

export default TicketDetail;