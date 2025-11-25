import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { subscribeToNotifications, markAsRead as markNotificationAsRead, markAllAsRead as markAllNotificationsAsRead, deleteNotification as deleteNotificationService } from '../services/notificationService';

const NotificationContext = createContext();

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within NotificationProvider');
    }
    return context;
};

export const NotificationProvider = ({ children }) => {
    const { currentUser } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!currentUser?.uid) {
            setNotifications([]);
            setLoading(false);
            return;
        }

        setLoading(true);

        // Suscribirse a notificaciones en tiempo real
        const unsubscribe = subscribeToNotifications(currentUser.uid, (newNotifications) => {
            setNotifications(newNotifications);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [currentUser]);

    // Contador de notificaciones no leídas
    const unreadCount = notifications.filter(n => !n.read).length;

    // Marcar como leída
    const markAsRead = async (notificationId) => {
        try {
            await markNotificationAsRead(notificationId);
            // El listener actualizará el estado automáticamente
        } catch (error) {
            console.error('Error al marcar como leída:', error);
        }
    };

    // Marcar todas como leídas
    const markAllAsRead = async () => {
        try {
            await markAllNotificationsAsRead(currentUser.uid);
            // El listener actualizará el estado automáticamente
        } catch (error) {
            console.error('Error al marcar todas como leídas:', error);
        }
    };

    // Eliminar notificación
    const deleteNotification = async (notificationId) => {
        try {
            await deleteNotificationService(notificationId);
            // El listener actualizará el estado automáticamente
        } catch (error) {
            console.error('Error al eliminar notificación:', error);
        }
    };

    const value = {
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        deleteNotification
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};
