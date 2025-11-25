import { db } from '../firebaseConfig';
import {
    collection,
    addDoc,
    query,
    where,
    orderBy,
    limit,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    writeBatch,
    Timestamp
} from 'firebase/firestore';

/**
 * Crear una nueva notificación
 */
export const createNotification = async (notificationData) => {
    try {
        const notificationsRef = collection(db, 'notifications');
        const notification = {
            ...notificationData,
            read: false,
            createdAt: Timestamp.now()
        };

        const docRef = await addDoc(notificationsRef, notification);
        return docRef.id;
    } catch (error) {
        console.error('Error al crear notificación:', error);
        throw error;
    }
};

/**
 * Obtener notificaciones no leídas de un usuario
 */
export const getUnreadNotifications = async (userId) => {
    try {
        const notificationsRef = collection(db, 'notifications');
        const q = query(
            notificationsRef,
            where('userId', '==', userId),
            where('read', '==', false),
            orderBy('createdAt', 'desc')
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Error al obtener notificaciones no leídas:', error);
        throw error;
    }
};

/**
 * Obtener todas las notificaciones de un usuario (paginadas)
 */
export const getAllNotifications = async (userId, maxResults = 50) => {
    try {
        const notificationsRef = collection(db, 'notifications');
        const q = query(
            notificationsRef,
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(maxResults)
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error('Error al obtener notificaciones:', error);
        throw error;
    }
};

/**
 * Marcar una notificación como leída
 */
export const markAsRead = async (notificationId) => {
    try {
        const notificationRef = doc(db, 'notifications', notificationId);
        await updateDoc(notificationRef, {
            read: true
        });
    } catch (error) {
        console.error('Error al marcar notificación como leída:', error);
        throw error;
    }
};

/**
 * Marcar todas las notificaciones de un usuario como leídas
 */
export const markAllAsRead = async (userId) => {
    try {
        const notificationsRef = collection(db, 'notifications');
        const q = query(
            notificationsRef,
            where('userId', '==', userId),
            where('read', '==', false)
        );

        const snapshot = await getDocs(q);
        const batch = writeBatch(db);

        snapshot.docs.forEach((document) => {
            batch.update(document.ref, { read: true });
        });

        await batch.commit();
    } catch (error) {
        console.error('Error al marcar todas como leídas:', error);
        throw error;
    }
};

/**
 * Eliminar una notificación
 */
export const deleteNotification = async (notificationId) => {
    try {
        const notificationRef = doc(db, 'notifications', notificationId);
        await deleteDoc(notificationRef);
    } catch (error) {
        console.error('Error al eliminar notificación:', error);
        throw error;
    }
};

/**
 * Suscribirse a notificaciones en tiempo real
 */
export const subscribeToNotifications = (userId, callback) => {
    const notificationsRef = collection(db, 'notifications');
    const q = query(
        notificationsRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(50)
    );

    return onSnapshot(q, (snapshot) => {
        const notifications = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        callback(notifications);
    }, (error) => {
        console.error('Error en listener de notificaciones:', error);
    });
};

/**
 * Helper: Crear notificación de ticket asignado
 */
export const notifyTicketAssigned = async (ticket, assignedToUserId, assignedByEmail) => {
    return createNotification({
        userId: assignedToUserId,
        orgId: ticket.orgId,
        type: 'ticket_assigned',
        ticketId: ticket.id,
        ticketTitle: ticket.title,
        message: `Te han asignado el ticket: ${ticket.title}`,
        metadata: {
            assignedBy: assignedByEmail,
            priority: ticket.priority
        }
    });
};

/**
 * Helper: Crear notificación de cambio de estado
 */
export const notifyStatusChanged = async (ticket, oldStatus, newStatus, userIds) => {
    const promises = userIds.map(userId =>
        createNotification({
            userId,
            orgId: ticket.orgId,
            type: 'ticket_status_changed',
            ticketId: ticket.id,
            ticketTitle: ticket.title,
            message: `El ticket "${ticket.title}" cambió de ${oldStatus} a ${newStatus}`,
            metadata: {
                oldStatus,
                newStatus
            }
        })
    );

    return Promise.all(promises);
};

/**
 * Helper: Crear notificación de nuevo comentario
 */
export const notifyNewComment = async (ticket, commentAuthor, userIds) => {
    const promises = userIds
        .filter(userId => userId !== commentAuthor) // No notificar al autor
        .map(userId =>
            createNotification({
                userId,
                orgId: ticket.orgId,
                type: 'comment_added',
                ticketId: ticket.id,
                ticketTitle: ticket.title,
                message: `${commentAuthor} comentó en "${ticket.title}"`,
                metadata: {
                    commentAuthor
                }
            })
        );

    return Promise.all(promises);
};
