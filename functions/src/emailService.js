const functions = require('firebase-functions');
const { Resend } = require('resend');

/**
 * Envía un email usando Resend
 * @param {string} to - Email del destinatario
 * @param {string} subject - Asunto del email
 * @param {string} html - Contenido HTML del email
 * @param {string} from - Email del remitente (opcional)
 * @returns {Promise<void>}
 */
async function sendEmail(to, subject, html, from = 'onboarding@resend.dev') {
    const RESEND_API_KEY = functions.config().resend?.key;

    if (!RESEND_API_KEY) {
        console.error('Resend API Key no configurada');
        throw new Error('Resend API Key no configurada. Ejecuta: firebase functions:config:set resend.key="TU_API_KEY"');
    }

    const resend = new Resend(RESEND_API_KEY);

    try {
        const { data, error } = await resend.emails.send({
            from,
            to,
            subject,
            html,
        });

        if (error) {
            console.error('Error de Resend:', error);
            throw error;
        }

        console.log(`Email enviado a ${to}: ${subject}`, data);
    } catch (error) {
        console.error('Error al enviar email:', error);
        throw error;
    }
}

module.exports = { sendEmail };
