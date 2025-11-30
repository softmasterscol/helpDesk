// src/components/ChatWidget.js
import React, { useState, useRef, useEffect } from 'react';
import { 
  Box, Fab, Paper, TextField, IconButton, Typography, 
  List, ListItem, ListItemText, Avatar, CircularProgress 
} from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy'; // Icono del Robot

import { chatWithBot } from '../services/aiService';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: '¡Hola! Soy el asistente virtual de Softmasters. 🤖 ¿En qué puedo ayudarte hoy?' }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Referencia para auto-scroll al final del chat
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  // Enviar mensaje
  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const userText = newMessage;
    setNewMessage(''); // Limpiar input
    
    // 1. Agregar mensaje del usuario
    const newHistory = [...messages, { id: Date.now(), sender: 'user', text: userText }];
    setMessages(newHistory);
    setLoading(true);

    // 2. Llamar a la IA
    try {
      // Pasamos el historial (excluyendo el saludo inicial para no confundir a la IA si quieres)
      const botReply = await chatWithBot(newHistory.slice(1), userText);
      
      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: botReply }]);
    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: "Ups, error de red." }]);
    }
    setLoading(false);
  };

  return (
    <>
      {/* --- VENTANA DEL CHAT (Solo visible si isOpen es true) --- */}
      {isOpen && (
        <Paper 
          elevation={6} 
          sx={{
            position: 'fixed', bottom: 90, right: 20,
            width: 320, height: 450,
            display: 'flex', flexDirection: 'column',
            zIndex: 9999, borderRadius: 2, overflow: 'hidden'
          }}
        >
          {/* Cabecera */}
          <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SmartToyIcon />
              <Typography variant="subtitle1" fontWeight="bold">Soporte Softmasters</Typography>
            </Box>
            <IconButton size="small" onClick={() => setIsOpen(false)} sx={{ color: 'white' }}>
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Lista de Mensajes */}
          <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2, bgcolor: '#f5f5f5' }}>
            <List disablePadding>
              {messages.map((msg) => (
                <ListItem key={msg.id} sx={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start', px: 0 }}>
                  <Paper 
                    sx={{ 
                      p: 1.5, 
                      maxWidth: '80%', 
                      bgcolor: msg.sender === 'user' ? 'primary.light' : 'white',
                      color: msg.sender === 'user' ? 'white' : 'text.primary',
                      borderRadius: 2
                    }}
                  >
                    <Typography variant="body2">{msg.text}</Typography>
                  </Paper>
                </ListItem>
              ))}
              {loading && (
                <ListItem sx={{ justifyContent: 'flex-start', px: 0 }}>
                  <Paper sx={{ p: 1, bgcolor: 'white', borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                      <CircularProgress size={12} />
                      <Typography variant="caption" color="text.secondary">Escribiendo...</Typography>
                    </Box>
                  </Paper>
                </ListItem>
              )}
              <div ref={messagesEndRef} />
            </List>
          </Box>

          {/* Input */}
          <Box component="form" onSubmit={handleSend} sx={{ p: 1, borderTop: '1px solid #ddd', display: 'flex', gap: 1, bgcolor: 'white' }}>
            <TextField 
              fullWidth size="small" placeholder="Escribe tu duda..." 
              value={newMessage} onChange={(e) => setNewMessage(e.target.value)}
              disabled={loading} autoFocus
            />
            <IconButton type="submit" color="primary" disabled={!newMessage || loading}>
              <SendIcon />
            </IconButton>
          </Box>
        </Paper>
      )}

      {/* --- BOTÓN FLOTANTE (Burbuja) --- */}
      <Fab 
        color="primary" 
        aria-label="chat" 
        onClick={() => setIsOpen(!isOpen)}
        sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: 9999 }}
      >
        {isOpen ? <CloseIcon /> : <ChatIcon />}
      </Fab>
    </>
  );
};

export default ChatWidget;