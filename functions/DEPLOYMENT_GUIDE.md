# Guía de Configuración y Deployment - Notificaciones por Email

## 📋 Requisitos Previos

1. **Cuenta de SendGrid**
   - Crea una cuenta en https://sendgrid.com (plan gratuito: 100 emails/día)
   - Verifica tu email
   - Crea un API Key en Settings > API Keys
   - Guarda el API Key en un lugar seguro

2. **Plan Blaze de Firebase**
   - Ve a Firebase Console > tu proyecto
   - En la sección "Usage and billing" > "Details & settings"
   - Actualiza a plan Blaze (pago por uso, pero tiene tier gratuito generoso)

## 🚀 Pasos de Configuración

### 1. Configurar SendGrid API Key en Firebase

Ejecuta este comando en la terminal (reemplaza `TU_API_KEY` con tu clave real de SendGrid):

```bash
firebase functions:config:set sendgrid.key="TU_API_KEY"
```

Para verificar que se configuró correctamente:

```bash
firebase functions:config:get
```

### 2. Actualizar firebase.json

Asegúrate de que tu archivo `firebase.json` en la raíz del proyecto incluya la configuración de functions:

```json
{
  "functions": {
    "source": "functions"
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "storage": {
    "rules": "storage.rules"
  }
}
```

### 3. Desplegar Functions a Firebase

```bash
firebase deploy --only functions
```

Este comando:
- Sube tus funciones a Firebase
- Las activa para que escuchen eventos de Firestore
- Puede tardar 2-5 minutos

### 4. Verificar Deployment

Después del deployment, verifica en Firebase Console:
- Ve a "Functions" en el menú lateral
- Deberías ver 3 funciones:
  - `onTicketCreated`
  - `onTicketUpdated`
  - `onCommentCreated`

## 🧪 Pruebas

### Probar Localmente (Opcional)

Para probar las functions localmente antes de desplegar:

```bash
cd functions
npm run serve
```

Esto inicia el emulador de Firebase Functions.

### Probar en Producción

1. **Crear un ticket** desde el Dashboard
   - Deberías recibir un email de "Ticket Creado"

2. **Asignar un ticket** a un agente
   - El agente debería recibir un email de "Ticket Asignado"

3. **Añadir un comentario**
   - Los usuarios relevantes deberían recibir email de "Nuevo Comentario"

4. **Cambiar estado del ticket**
   - Deberías recibir email de "Estado Actualizado"

## 📧 Configurar Email Remitente

Por defecto, los emails se envían desde `noreply@helpdesk-pro.com`. Para cambiar esto:

1. En SendGrid, verifica tu dominio o email
2. Actualiza el parámetro `from` en `functions/src/emailService.js`:

```javascript
async function sendEmail(to, subject, html, from = 'tu-email@tu-dominio.com') {
  // ...
}
```

## 🔍 Monitoreo y Logs

### Ver logs de las Functions

```bash
firebase functions:log
```

O en Firebase Console > Functions > Logs

### Errores Comunes

1. **"SendGrid API Key no configurada"**
   - Solución: Ejecuta `firebase functions:config:set sendgrid.key="TU_API_KEY"`

2. **"Billing account not configured"**
   - Solución: Actualiza a plan Blaze en Firebase Console

3. **"Emails no llegan"**
   - Verifica spam/correo no deseado
   - Verifica que el email remitente esté verificado en SendGrid
   - Revisa los logs de Firebase Functions

## 📝 Notas Importantes

- **Límite de SendGrid gratuito**: 100 emails/día
- **Costo de Firebase Functions**: Tier gratuito incluye 2M invocaciones/mes
- **Latencia**: Los emails pueden tardar 1-2 minutos en llegar
- **Preferencias**: Los usuarios pueden deshabilitar notificaciones en su perfil (próxima feature)

## 🔄 Actualizar Functions

Si haces cambios en el código de las functions:

```bash
firebase deploy --only functions
```

Solo se actualizarán las functions que cambiaron.

## 🗑️ Eliminar Functions

Si necesitas eliminar una function:

```bash
firebase functions:delete nombreDeLaFunction
```

## 📞 Soporte

- SendGrid Docs: https://docs.sendgrid.com/
- Firebase Functions Docs: https://firebase.google.com/docs/functions
