import { db, storage } from '../firebaseConfig';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  getDoc,
  Timestamp,
  limit,
  startAfter
} from 'firebase/firestore';
import { notifyTicketAssigned, notifyStatusChanged, notifyNewComment } from './notificationService';

// --- calculateDueDate (SLA Helper) ---
const calculateDueDate = (priority) => {
  const now = new Date();
  let hoursToAdd = 24; // Default (Media)

  switch (priority) {
    case 'Crítica':
    case 'Urgente':
      hoursToAdd = 1;
      break;
    case 'Alta':
      hoursToAdd = 4;
      break;
    case 'Media':
      hoursToAdd = 24;
      break;
    case 'Baja':
      hoursToAdd = 48;
      break;
    default:
      hoursToAdd = 24;
  }

  now.setHours(now.getHours() + hoursToAdd);
  return Timestamp.fromDate(now);
};

// --- createTicket ---
export const createTicket = async (ticketData, user) => {
  if (!user || !user.orgId) {
    throw new Error("Usuario no autenticado o sin organización.");
  }

  const newTicket = {
    ...ticketData,
    orgId: user.orgId,
    creadoPor: user.uid,
    emailCreador: user.email,
    creadoEn: Timestamp.now(),
    estado: 'Abierto',
    asignadoA: null,
    asignadoEmail: null,
    attachments: ticketData.attachments || [],
    fechaVencimiento: calculateDueDate(ticketData.prioridad)
  };

  try {
    const docRef = await addDoc(collection(db, "tickets"), newTicket);
    console.log("Ticket creado con ID: ", docRef.id);
    return { id: docRef.id, ...newTicket };
  } catch (error) {
    console.error("Error al crear ticket: ", error);
    throw new Error("No se pudo crear el ticket.");
  }
};

// --- updateTicketAttachments ---
export const updateTicketAttachments = async (ticketId, attachments) => {
  const ticketRef = doc(db, "tickets", ticketId);
  try {
    await updateDoc(ticketRef, {
      attachments: attachments
    });
    console.log("Archivos adjuntos actualizados en el ticket.");
  } catch (error) {
    console.error("Error al actualizar archivos adjuntos:", error);
    throw new Error("No se pudieron actualizar los archivos adjuntos.");
  }
};

// --- getTicketsListener ---
export const getTicketsListener = (callback, user, filters = {}) => {
  if (!user || !user.orgId) {
    throw new Error("Usuario no autenticado o sin organización.");
  }

  const q = query(
    collection(db, "tickets"),
    where("orgId", "==", user.orgId)
  );

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    let tickets = [];
    querySnapshot.forEach((doc) => {
      tickets.push({ id: doc.id, ...doc.data() });
    });

    // Filtrado del lado del cliente
    if (filters.category && filters.category !== 'Todos') {
      tickets = tickets.filter(t => t.categoria === filters.category);
    }

    if (filters.status && filters.status !== 'Todos') {
      tickets = tickets.filter(t => t.estado === filters.status);
    }

    if (filters.assigned && filters.assigned !== 'Todos') {
      if (filters.assigned === 'No asignado') {
        tickets = tickets.filter(t => !t.asignadoA);
      } else {
        tickets = tickets.filter(t => t.asignadoEmail === filters.assigned);
      }
    }

    if (filters.priority && filters.priority !== 'Todas') {
      tickets = tickets.filter(t => t.prioridad === filters.priority);
    }

    if (filters.startDate) {
      const start = new Date(filters.startDate);
      start.setHours(0, 0, 0, 0);
      tickets = tickets.filter(t => {
        const date = t.creadoEn?.toDate ? t.creadoEn.toDate() : new Date(t.creadoEn);
        return date >= start;
      });
    }

    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      tickets = tickets.filter(t => {
        const date = t.creadoEn?.toDate ? t.creadoEn.toDate() : new Date(t.creadoEn);
        return date <= end;
      });
    }

    // Ordenamiento
    tickets.sort((a, b) => {
      const dateA = a.creadoEn?.toDate ? a.creadoEn.toDate() : new Date(a.creadoEn || 0);
      const dateB = b.creadoEn?.toDate ? b.creadoEn.toDate() : new Date(b.creadoEn || 0);
      return dateB - dateA;
    });

    callback(tickets);
  }, (error) => {
    console.error("Error al obtener tickets en tiempo real: ", error);
    callback([]);
  });

  return unsubscribe;
};

// --- getTicketById ---
export const getTicketById = async (ticketId, user) => {
  const ticketRef = doc(db, "tickets", ticketId);
  try {
    const docSnap = await getDoc(ticketRef);
    if (docSnap.exists()) {
      const ticketData = docSnap.data();
      if (!user || ticketData.orgId !== user.orgId) {
        throw new Error("No tienes permisos para ver este ticket.");
      }
      return { id: docSnap.id, ...ticketData };
    } else {
      throw new Error("No se encontró el ticket.");
    }
  } catch (error) {
    console.error("Error al obtener el ticket:", error);
    throw error;
  }
};

// --- updateTicketStatus ---
export const updateTicketStatus = async (ticketId, nuevoEstado, currentUser) => {
  const ticketRef = doc(db, "tickets", ticketId);
  try {
    // Obtener el ticket actual para notificar
    const ticketSnap = await getDoc(ticketRef);
    if (!ticketSnap.exists()) {
      throw new Error("Ticket no encontrado");
    }

    const ticketData = ticketSnap.data();
    const oldStatus = ticketData.estado;

    // Actualizar estado
    await updateDoc(ticketRef, {
      estado: nuevoEstado
    });

    // Crear notificaciones para el creador y asignado
    const userIds = [ticketData.creadoPor];
    if (ticketData.asignadoA && ticketData.asignadoA !== currentUser?.uid) {
      userIds.push(ticketData.asignadoA);
    }

    // Notificar cambio de estado
    try {
      await notifyStatusChanged(
        { id: ticketId, title: ticketData.title || ticketData.asunto, orgId: ticketData.orgId },
        oldStatus,
        nuevoEstado,
        userIds.filter(id => id !== currentUser?.uid) // No notificar al que hizo el cambio
      );
    } catch (notifError) {
      console.error("Error al crear notificación:", notifError);
    }

    console.log("Estado del ticket actualizado.");
  } catch (error) {
    console.error("Error al actualizar el estado:", error);
    throw new Error("No se pudo actualizar el ticket.");
  }
};

// --- assignTicketToAgent ---
export const assignTicketToAgent = async (ticketId, agentId, agentEmail, currentUser) => {
  const ticketRef = doc(db, "tickets", ticketId);
  try {
    // Obtener el ticket para notificar
    const ticketSnap = await getDoc(ticketRef);
    if (!ticketSnap.exists()) {
      throw new Error("Ticket no encontrado");
    }

    const ticketData = ticketSnap.data();

    // Actualizar asignación
    await updateDoc(ticketRef, {
      asignadoA: agentId,
      asignadoEmail: agentEmail
    });

    // Notificar al agente asignado
    try {
      await notifyTicketAssigned(
        { id: ticketId, title: ticketData.title || ticketData.asunto, orgId: ticketData.orgId, priority: ticketData.prioridad },
        agentId,
        currentUser?.email || 'Sistema'
      );
    } catch (notifError) {
      console.error("Error al crear notificación:", notifError);
    }

    console.log("Ticket asignado al agente.");
  } catch (error) {
    console.error("Error al asignar ticket:", error);
    throw new Error("No se pudo asignar el ticket.");
  }
};

// --- addCommentToTicket ---
export const addCommentToTicket = async (ticketId, commentText, user, attachments = []) => {
  if (!user) {
    throw new Error("Usuario no autenticado.");
  }

  const newComment = {
    text: commentText,
    creadoPor: user.uid,
    emailCreador: user.email,
    creadoEn: Timestamp.now(),
    attachments: attachments || []
  };

  try {
    // Obtener el ticket para notificar
    const ticketRef = doc(db, "tickets", ticketId);
    const ticketSnap = await getDoc(ticketRef);

    if (!ticketSnap.exists()) {
      throw new Error("Ticket no encontrado");
    }

    const ticketData = ticketSnap.data();

    // Agregar comentario
    const commentsColRef = collection(db, "tickets", ticketId, "comments");
    const docRef = await addDoc(commentsColRef, newComment);

    // Notificar a participantes del ticket
    const userIds = [ticketData.creadoPor];
    if (ticketData.asignadoA) {
      userIds.push(ticketData.asignadoA);
    }

    try {
      await notifyNewComment(
        { id: ticketId, title: ticketData.title || ticketData.asunto, orgId: ticketData.orgId },
        user.email,
        userIds
      );
    } catch (notifError) {
      console.error("Error al crear notificación:", notifError);
    }

    console.log("Comentario añadido con ID: ", docRef.id);
    return { id: docRef.id, ...newComment };
  } catch (error) {
    console.error("Error al añadir comentario: ", error);
    throw new Error("No se pudo añadir el comentario.");
  }
};

// --- getCommentsListener ---
export const getCommentsListener = (ticketId, callback) => {
  try {
    const commentsColRef = collection(db, "tickets", ticketId, "comments");
    const q = query(commentsColRef, orderBy("creadoEn", "asc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const comments = [];
      querySnapshot.forEach((doc) => {
        comments.push({ id: doc.id, ...doc.data() });
      });
      callback(comments);
    });
    return unsubscribe;
  } catch (error) {
    console.error("Error al obtener comentarios: ", error);
    callback([]);
    return () => { };
  }
};

// --- getAgentsByOrgId ---
export const getAgentsByOrgId = async (orgId) => {
  if (!orgId) {
    throw new Error("No se proporcionó ID de organización.");
  }

  const usersRef = collection(db, "users");
  try {
    const q = query(usersRef, where("orgId", "==", orgId));
    const querySnapshot = await getDocs(q);
    const agents = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      if (['Admin', 'Agente'].includes(data.role)) {
        agents.push({ id: doc.id, ...data });
      }
    });
    return agents;
  } catch (error) {
    console.error("Error al obtener agentes:", error);
    throw error;
  }
};

// --- getTicketsForReport ---
export const getTicketsForReport = async (orgId, startDate, endDate) => {
  if (!orgId) throw new Error("OrgId requerido");

  const [startYear, startMonth, startDay] = startDate.split('-').map(Number);
  const [endYear, endMonth, endDay] = endDate.split('-').map(Number);

  const start = new Date(startYear, startMonth - 1, startDay, 0, 0, 0, 0);
  const end = new Date(endYear, endMonth - 1, endDay, 23, 59, 59, 999);

  try {
    const ticketsRef = collection(db, "tickets");
    const q = query(ticketsRef, where("orgId", "==", orgId));
    const snapshot = await getDocs(q);

    const tickets = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      creadoEn: doc.data().creadoEn?.toDate(),
      actualizadoEn: doc.data().actualizadoEn?.toDate()
    }));

    return tickets.filter(ticket => {
      if (!ticket.creadoEn) return false;
      return ticket.creadoEn >= start && ticket.creadoEn <= end;
    }).sort((a, b) => a.creadoEn - b.creadoEn);

  } catch (error) {
    console.error("Error al obtener tickets para reporte:", error);
    throw error;
  }
};