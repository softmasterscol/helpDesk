const functions = require('firebase-functions');
const admin = require('firebase-admin');
const { sendEmail } = require('../emailService');
const { ticketCreatedTemplate, ticketAssignedTemplate } = require('../emailTemplates');

/**
 * Cloud Function que se dispara cuando se crea un nuevo ticket
 */
exports.onTicketCreated = functions.firestore
    .document('tickets/{ticketId}')
    .onCreate(async (snap, context) => {
        const ticketData = snap.data();
        const ticketId = context.params.ticketId;

        console.log('========================================');
        console.log('TRIGGER: onTicketCreated EJECUTADO');
        console.log(`Ticket ID: ${ticketId}`);
        console.log('Ticket Data:', JSON.stringify(ticketData));
        console.log('========================================');

        try {
            // Obtener datos de la organización
            let orgName = 'Helpdesk Pro';
            if (ticketData.orgId) {
                const orgDoc = await admin.firestore().collection('organizations').doc(ticketData.orgId).get();
                if (orgDoc.exists) {
                    orgName = orgDoc.data().name || orgName;
                }
            }

            // Usar el email del creador directamente del ticket
            const creatorEmail = ticketData.emailCreador;

            if (!creatorEmail) {
                console.log('No se encontró email del creador en el ticket');
                return null;
            }

            console.log(`Enviando email a: ${creatorEmail}`);

            // Preparar datos del ticket para el template
            const ticketInfo = {
                id: ticketId,
                title: ticketData.asunto,  // Campo en español
                description: ticketData.descripcion,  // Campo en español
                category: ticketData.categoria,  // Campo en español
                priority: ticketData.prioridad,  // Campo en español
                status: ticketData.estado,  // Campo en español
                url: `https://tu-dominio.com/ticket/${ticketId}` // Cambiar por tu dominio real
            };

            // Enviar email al creador
            const htmlContent = ticketCreatedTemplate(ticketInfo, orgName);
            await sendEmail(
                creatorEmail,
                `Ticket Creado: ${ticketData.asunto}`,  // Campo en español
                htmlContent
            );

            console.log(`Email de creación enviado a ${creatorEmail}`);

            // Si hay agente asignado, enviar email también
            if (ticketData.asignadoA) {  // Campo en español
                const agentDoc = await admin.firestore().collection('users').doc(ticketData.asignadoA).get();  // Campo en español
                if (agentDoc.exists) {
                    const agentData = agentDoc.data();
                    const agentEmail = agentData.email;
                    const agentName = agentData.displayName || agentEmail;

                    // Verificar preferencias del agente
                    if (agentData.emailNotifications?.enabled !== false &&
                        agentData.emailNotifications?.onTicketAssigned !== false) {
                        const assignedHtml = ticketAssignedTemplate(ticketInfo, agentName, orgName);
                        await sendEmail(
                            agentEmail,
                            `Ticket Asignado: ${ticketData.asunto}`,  // Campo en español
                            assignedHtml
                        );
                        console.log(`Email de asignación enviado a ${agentEmail}`);
                    }
                }
            }

            return null;
        } catch (error) {
            console.error('Error al enviar email de ticket creado:', error);
            return null;
        }
    });
