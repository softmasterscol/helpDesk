const functions = require('firebase-functions');
const admin = require('firebase-admin');
const { sendEmail } = require('../emailService');
const { ticketAssignedTemplate, ticketStatusChangedTemplate } = require('../emailTemplates');

/**
 * Cloud Function que se dispara cuando se actualiza un ticket
 */
exports.onTicketUpdated = functions.firestore
    .document('tickets/{ticketId}')
    .onUpdate(async (change, context) => {
        const beforeData = change.before.data();
        const afterData = change.after.data();
        const ticketId = context.params.ticketId;

        console.log(`Ticket actualizado: ${ticketId}`);

        try {
            // Obtener datos de la organización
            let orgName = 'Helpdesk Pro';
            if (afterData.orgId) {
                const orgDoc = await admin.firestore().collection('organizations').doc(afterData.orgId).get();
                if (orgDoc.exists) {
                    orgName = orgDoc.data().name || orgName;
                }
            }

            const ticketInfo = {
                id: ticketId,
                title: afterData.asunto,
                description: afterData.descripcion,
                category: afterData.categoria,
                priority: afterData.prioridad,
                status: afterData.estado,
                url: `https://tu-dominio.com/ticket/${ticketId}`
            };

            // Detectar cambio de agente asignado
            if (beforeData.asignadoA !== afterData.asignadoA && afterData.asignadoEmail) {
                const agentEmail = afterData.asignadoEmail;
                const agentName = agentEmail.split('@')[0]; // Usar parte del email como nombre

                const htmlContent = ticketAssignedTemplate(ticketInfo, agentName, orgName);
                await sendEmail(
                    agentEmail,
                    `Ticket Asignado: ${afterData.asunto}`,
                    htmlContent
                );
                console.log(`Email de asignación enviado a ${agentEmail}`);
            }

            // Detectar cambio de estado
            if (beforeData.estado !== afterData.estado) {
                const creatorEmail = afterData.emailCreador;

                if (creatorEmail) {
                    const htmlContent = ticketStatusChangedTemplate(
                        ticketInfo,
                        beforeData.estado,
                        afterData.estado,
                        orgName
                    );
                    await sendEmail(
                        creatorEmail,
                        `Estado Actualizado: ${afterData.asunto}`,
                        htmlContent
                    );
                    console.log(`Email de cambio de estado enviado a ${creatorEmail}`);
                }

                // Si hay agente asignado y no es el creador, enviar también
                if (afterData.asignadoEmail && afterData.asignadoEmail !== creatorEmail) {
                    const htmlContent = ticketStatusChangedTemplate(
                        ticketInfo,
                        beforeData.estado,
                        afterData.estado,
                        orgName
                    );
                    await sendEmail(
                        afterData.asignadoEmail,
                        `Estado Actualizado: ${afterData.asunto}`,
                        htmlContent
                    );
                    console.log(`Email de cambio de estado enviado al agente ${afterData.asignadoEmail}`);
                }
            }

            return null;
        } catch (error) {
            console.error('Error al enviar email de ticket actualizado:', error);
            return null;
        }
    });
