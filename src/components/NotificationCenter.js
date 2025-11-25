import React, { useState } from 'react';
import { IconButton, Badge, Drawer, Box, Typography, List, ListItem, ListItemText, ListItemButton, Divider, Button, Chip } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CloseIcon from '@mui/icons-material/Close';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNotifications } from '../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

const NotificationCenter = () => {
    const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

    const handleToggle = () => {
        setOpen(!open);
    };

    const handleNotificationClick = async (notification) => {
        // Marcar como leída
        if (!notification.read) {
            await markAsRead(notification.id);
        }

        // Navegar al ticket
        if (notification.ticketId) {
            navigate(`/tickets/${notification.ticketId}`);
            setOpen(false);
        }
    };

    const handleMarkAllAsRead = async () => {
        await markAllAsRead();
    };

    const handleDelete = async (e, notificationId) => {
        e.stopPropagation();
        await deleteNotification(notificationId);
    };

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'ticket_assigned':
                return '📋';
            case 'ticket_status_changed':
                return '🔄';
            case 'comment_added':
                return '💬';
            case 'ticket_created':
                return '🆕';
            default:
                return '🔔';
        }
    };

    return (
        <>
            <IconButton color="inherit" onClick={handleToggle}>
                <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                </Badge>
            </IconButton>

            <Drawer
                anchor="right"
                open={open}
                onClose={handleToggle}
                PaperProps={{
                    sx: { width: { xs: '100%', sm: 400 } }
                }}
            >
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6">
                        Notificaciones {unreadCount > 0 && `(${unreadCount})`}
                    </Typography>
                    <IconButton onClick={handleToggle}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                <Divider />

                {unreadCount > 0 && (
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
                        <Button
                            startIcon={<DoneAllIcon />}
                            onClick={handleMarkAllAsRead}
                            size="small"
                            variant="outlined"
                        >
                            Marcar todas como leídas
                        </Button>
                    </Box>
                )}

                <List sx={{ flexGrow: 1, overflow: 'auto' }}>
                    {notifications.length === 0 ? (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                No tienes notificaciones
                            </Typography>
                        </Box>
                    ) : (
                        notifications.map((notification) => (
                            <React.Fragment key={notification.id}>
                                <ListItemButton
                                    onClick={() => handleNotificationClick(notification)}
                                    sx={{
                                        backgroundColor: notification.read ? 'transparent' : 'action.hover',
                                        '&:hover': {
                                            backgroundColor: notification.read ? 'action.hover' : 'action.selected'
                                        }
                                    }}
                                >
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <span>{getNotificationIcon(notification.type)}</span>
                                                <Typography variant="body2" sx={{ fontWeight: notification.read ? 'normal' : 'bold' }}>
                                                    {notification.message}
                                                </Typography>
                                                {!notification.read && (
                                                    <Chip label="Nueva" size="small" color="primary" sx={{ ml: 'auto' }} />
                                                )}
                                            </Box>
                                        }
                                        secondary={
                                            <Box sx={{ mt: 0.5 }}>
                                                <Typography variant="caption" color="text.secondary">
                                                    {notification.createdAt && formatDistanceToNow(notification.createdAt.toDate(), {
                                                        addSuffix: true,
                                                        locale: es
                                                    })}
                                                </Typography>
                                            </Box>
                                        }
                                    />
                                    <IconButton
                                        size="small"
                                        onClick={(e) => handleDelete(e, notification.id)}
                                        sx={{ ml: 1 }}
                                    >
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </ListItemButton>
                                <Divider />
                            </React.Fragment>
                        ))
                    )}
                </List>
            </Drawer>
        </>
    );
};

export default NotificationCenter;
