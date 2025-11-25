const functions = require('firebase-functions');
const admin = require('firebase-admin');
const { Resend } = require('resend');

// Inicializar admin si no está inicializado
if (!admin.apps.length) {
    admin.initializeApp();
}

// Test function para verificar Resend
exports.testSendEmail = functions.https.onRequest(async (req, res) => {
    try {
        const RESEND_API_KEY = functions.config().resend?.key;

        if (!RESEND_API_KEY) {
            return res.status(500).send('Resend API Key no configurada');
        }

        const resend = new Resend(RESEND_API_KEY);

        const { data, error } = await resend.emails.send({
            from: 'Helpdesk Pro <onboarding@resend.dev>',
            to: req.query.email || 'test@example.com',
            subject: 'Test Email from Helpdesk Pro',
            html: '<h1>Test Email</h1><p>Si recibes este email, Resend está funcionando correctamente.</p>',
        });

        if (error) {
            console.error('Resend error:', error);
            return res.status(500).send(`Error: ${JSON.stringify(error)}`);
        }

        res.status(200).send(`Email de prueba enviado a ${req.query.email || 'test@example.com'}. ID: ${data.id}`);
    } catch (error) {
        console.error('Error al enviar email de prueba:', error);
        res.status(500).send(`Error: ${error.message}`);
    }
});
