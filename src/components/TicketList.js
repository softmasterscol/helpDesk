import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Typography
} from '@mui/material';

// Función para chip de estado
const getEstadoChip = (estado) => {
  let color = 'default';
  if (estado === 'Abierto') color = 'success';
  if (estado === 'Cerrado') color = 'error';
  if (estado === 'En Progreso') color = 'warning';
  return <Chip label={estado} color={color} size="small" />;
};

// Función para chip de prioridad
const getPrioridadChip = (prioridad) => {
  let color;
  switch (prioridad) {
    case 'Baja':
      color = 'info';
      break;
    case 'Media':
      color = 'warning';
      break;
    case 'Alta':
      color = 'error';
      break;
    case 'Urgente':
    case 'Crítica':
      color = 'error';
      break;
    default:
      color = 'default';
  }
  return <Chip label={prioridad || 'N/A'} color={color} size="small" />;
};

// Función para mostrar asignado
const getAsignadoText = (asignadoEmail) => {
  return asignadoEmail || 'No asignado';
};

// Función para estado SLA
const getSLAStatus = (ticket) => {
  if (ticket.estado === 'Cerrado') return null;
  if (!ticket.fechaVencimiento) return null;

  const vencimiento = ticket.fechaVencimiento.toDate ? ticket.fechaVencimiento.toDate() : new Date(ticket.fechaVencimiento);
  const now = new Date();
  const diffHours = (vencimiento - now) / (1000 * 60 * 60);

  if (diffHours < 0) return <Chip label="Vencido" color="error" size="small" variant="outlined" />;
  if (diffHours < 4) return <Chip label="En Riesgo" color="warning" size="small" variant="outlined" />;
  return <Chip label="A Tiempo" color="success" size="small" variant="outlined" />;
};

const TicketList = ({ tickets }) => {
  const navigate = useNavigate();

  const handleRowClick = (ticketId) => {
    navigate(`/tickets/${ticketId}`);
  };

  if (tickets.length === 0) {
    return <Typography sx={{ mt: 3, textAlign: 'center' }}>No hay tickets para mostrar.</Typography>;
  }

  return (
    <TableContainer component={Paper} elevation={0} variant="outlined">
      <Table sx={{ minWidth: 650 }} aria-label="simple table">
        <TableHead>
          <TableRow>
            <TableCell>Asunto</TableCell>
            <TableCell>Categoría</TableCell>
            <TableCell>Prioridad</TableCell>
            <TableCell>Estado</TableCell>
            <TableCell>SLA</TableCell>
            <TableCell>Asignado a</TableCell>
            <TableCell>Creado por</TableCell>
            <TableCell>Fecha de Creación</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow
              key={ticket.id}
              onClick={() => handleRowClick(ticket.id)}
              hover
              sx={{
                cursor: 'pointer',
                '&:last-child td, &:last-child th': { border: 0 }
              }}
            >
              <TableCell component="th" scope="row">
                {ticket.asunto}
              </TableCell>
              <TableCell>{ticket.categoria || 'N/A'}</TableCell>
              <TableCell>
                {getPrioridadChip(ticket.prioridad)}
              </TableCell>
              <TableCell>{getEstadoChip(ticket.estado)}</TableCell>
              <TableCell>{getSLAStatus(ticket) || '-'}</TableCell>
              <TableCell>{getAsignadoText(ticket.asignadoEmail)}</TableCell>
              <TableCell>{ticket.emailCreador}</TableCell>
              <TableCell>
                {ticket.creadoEn ? new Date(ticket.creadoEn.seconds * 1000).toLocaleString() : 'N/A'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TicketList;