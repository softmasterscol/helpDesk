/**
 * Plantilla HTML para email de ticket creado
 */
function ticketCreatedTemplate(ticketData, orgName = 'Helpdesk Pro') {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1976d2; color: white; padding: 20px; text-align: center; }
    .content { background: #f5f5f5; padding: 20px; }
    .ticket-info { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #1976d2; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; padding: 10px 20px; background: #1976d2; color: white; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${orgName}</h1>
      <p>Nuevo Ticket Creado</p>
    </div>
    <div class="content">
      <p>Hola,</p>
      <p>Se ha creado un nuevo ticket en el sistema:</p>
      <div class="ticket-info">
        <p><strong>ID:</strong> ${ticketData.id}</p>
        <p><strong>Título:</strong> ${ticketData.title}</p>
        <p><strong>Categoría:</strong> ${ticketData.category}</p>
        <p><strong>Prioridad:</strong> ${ticketData.priority}</p>
        <p><strong>Estado:</strong> ${ticketData.status}</p>
        <p><strong>Descripción:</strong></p>
        <p>${ticketData.description}</p>
      </div>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${ticketData.url || '#'}" class="button">Ver Ticket</a>
      </p>
    </div>
    <div class="footer">
      <p>Este es un email automático, por favor no respondas a este mensaje.</p>
      <p>&copy; ${new Date().getFullYear()} ${orgName}</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Plantilla HTML para email de ticket asignado
 */
function ticketAssignedTemplate(ticketData, agentName, orgName = 'Helpdesk Pro') {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #2e7d32; color: white; padding: 20px; text-align: center; }
    .content { background: #f5f5f5; padding: 20px; }
    .ticket-info { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #2e7d32; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; padding: 10px 20px; background: #2e7d32; color: white; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${orgName}</h1>
      <p>Ticket Asignado</p>
    </div>
    <div class="content">
      <p>Hola ${agentName},</p>
      <p>Se te ha asignado un nuevo ticket:</p>
      <div class="ticket-info">
        <p><strong>ID:</strong> ${ticketData.id}</p>
        <p><strong>Título:</strong> ${ticketData.title}</p>
        <p><strong>Categoría:</strong> ${ticketData.category}</p>
        <p><strong>Prioridad:</strong> ${ticketData.priority}</p>
        <p><strong>Descripción:</strong></p>
        <p>${ticketData.description}</p>
      </div>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${ticketData.url || '#'}" class="button">Ver Ticket</a>
      </p>
    </div>
    <div class="footer">
      <p>Este es un email automático, por favor no respondas a este mensaje.</p>
      <p>&copy; ${new Date().getFullYear()} ${orgName}</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Plantilla HTML para email de nuevo comentario
 */
function ticketCommentTemplate(ticketData, commentData, orgName = 'Helpdesk Pro') {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #ed6c02; color: white; padding: 20px; text-align: center; }
    .content { background: #f5f5f5; padding: 20px; }
    .ticket-info { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #ed6c02; }
    .comment { background: #fff3e0; padding: 15px; margin: 10px 0; border-radius: 4px; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; padding: 10px 20px; background: #ed6c02; color: white; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${orgName}</h1>
      <p>Nuevo Comentario en Ticket</p>
    </div>
    <div class="content">
      <p>Hola,</p>
      <p>Se ha añadido un nuevo comentario al ticket:</p>
      <div class="ticket-info">
        <p><strong>ID:</strong> ${ticketData.id}</p>
        <p><strong>Título:</strong> ${ticketData.title}</p>
      </div>
      <div class="comment">
        <p><strong>${commentData.authorName}</strong> comentó:</p>
        <p>${commentData.text}</p>
        <p style="font-size: 12px; color: #666;">${new Date(commentData.createdAt).toLocaleString('es-ES')}</p>
      </div>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${ticketData.url || '#'}" class="button">Ver Ticket</a>
      </p>
    </div>
    <div class="footer">
      <p>Este es un email automático, por favor no respondas a este mensaje.</p>
      <p>&copy; ${new Date().getFullYear()} ${orgName}</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Plantilla HTML para email de cambio de estado
 */
function ticketStatusChangedTemplate(ticketData, oldStatus, newStatus, orgName = 'Helpdesk Pro') {
    const statusColors = {
        'Abierto': '#1976d2',
        'En Progreso': '#ed6c02',
        'Resuelto': '#2e7d32',
        'Cerrado': '#757575'
    };

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: ${statusColors[newStatus] || '#1976d2'}; color: white; padding: 20px; text-align: center; }
    .content { background: #f5f5f5; padding: 20px; }
    .ticket-info { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid ${statusColors[newStatus] || '#1976d2'}; }
    .status-change { background: #e3f2fd; padding: 15px; margin: 10px 0; border-radius: 4px; text-align: center; }
    .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
    .button { display: inline-block; padding: 10px 20px; background: ${statusColors[newStatus] || '#1976d2'}; color: white; text-decoration: none; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${orgName}</h1>
      <p>Estado de Ticket Actualizado</p>
    </div>
    <div class="content">
      <p>Hola,</p>
      <p>El estado del ticket ha cambiado:</p>
      <div class="ticket-info">
        <p><strong>ID:</strong> ${ticketData.id}</p>
        <p><strong>Título:</strong> ${ticketData.title}</p>
      </div>
      <div class="status-change">
        <p><strong>${oldStatus}</strong> → <strong>${newStatus}</strong></p>
      </div>
      <p style="text-align: center; margin-top: 20px;">
        <a href="${ticketData.url || '#'}" class="button">Ver Ticket</a>
      </p>
    </div>
    <div class="footer">
      <p>Este es un email automático, por favor no respondas a este mensaje.</p>
      <p>&copy; ${new Date().getFullYear()} ${orgName}</p>
    </div>
  </div>
</body>
</html>
  `;
}

module.exports = {
    ticketCreatedTemplate,
    ticketAssignedTemplate,
    ticketCommentTemplate,
    ticketStatusChangedTemplate
};
