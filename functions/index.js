const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Inicializar Firebase Admin
admin.initializeApp();

// Importar funciones
const { onTicketCreated } = require('./src/triggers/onTicketCreate');
const { onTicketUpdated } = require('./src/triggers/onTicketUpdate');
const { onCommentCreated } = require('./src/triggers/onCommentCreate');
const { testSendEmail } = require('./src/testEmail');

// Exportar funciones
exports.onTicketCreated = onTicketCreated;
exports.onTicketUpdated = onTicketUpdated;
exports.onCommentCreated = onCommentCreated;
exports.testSendEmail = testSendEmail;
