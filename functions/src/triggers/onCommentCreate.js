const functions = require('firebase-functions');
const admin = require('firebase-admin');
const { sendEmail } = require('../emailService');
const { ticketCommentTemplate } = require('../emailTemplates');

/**
 * Cloud Function que se dispara cuando se crea un nuevo comentario
 */
exports.onCommentCreated = functions.firestore
    .document('tickets/{ticketId}/comments/{commentId}')
    .onCreate(async (snap, context) => {
        const commentData = snap.data();
        const ticketId = context.params.ticketId;
        const commentId = context.params.commentId;

        console.log(`Nuevo comentario en ticket ${ticketId}: ${commentId}`);

        try {
            // Obtener datos del ticket
            const ticketDoc = await admin.firestore().collection('tickets').doc(ticketId).get();
            if (!ticketDoc.exists) {
                console.log('Ticket no encontrado');
                return null;
            }

            const ticketData = ticketDoc.data();

            // Obtener datos de la organización
            let orgName = 'Helpdesk Pro';
            if (ticketData.orgId) {
                const orgDoc = await admin.firestore().collection('organizations').doc(ticketData.orgId).get();
                if (orgDoc.exists) {
                    orgName = orgDoc.data().name || orgName;
                }
            }

            const authorEmail = commentData.emailCreador;
            const authorName = authorEmail ? authorEmail.split('@')[0] : 'Usuario';

            const ticketInfo = {
                id: ticketId,
                title: ticketData.asunto,
                url: `https://tu-dominio.com/ticket/${ticketId}`
            };

            const commentInfo = {
                text: commentData.text,
                authorName: authorName,
                createdAt: commentData.creadoEn?.toDate() || new Date()
            };

            // Lista de usuarios a notificar
            const usersToNotify = new Set();

            // Añadir creador del ticket (si no es quien comentó)
            if (ticketData.emailCreador && ticketData.emailCreador !== authorEmail) {
                usersToNotify.add(ticketData.emailCreador);
            }

            // Añadir agente asignado (si existe y no es quien comentó)
            if (ticketData.asignadoEmail && ticketData.asignadoEmail !== authorEmail) {
                usersToNotify.add(ticketData.asignadoEmail);
            }

            // Enviar emails
            const htmlContent = ticketCommentTemplate(ticketInfo, commentInfo, orgName);

            for (const userEmail of usersToNotify) {
                await sendEmail(
                    userEmail,
                    `Nuevo Comentario: ${ticketData.asunto}`,
                    htmlContent
                );
                console.log(`Email de comentario enviado a ${userEmail}`);
            }

            return null;
        } catch (error) {
            console.error('Error al enviar email de comentario:', error);
            return null;
        }
    });
