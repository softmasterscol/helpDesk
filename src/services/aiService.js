// src/services/aiService.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyCX9pzefuSWdp8KFOVOdaKlEPWZurD-x7I"; 
const genAI = new GoogleGenerativeAI(API_KEY);

// Usamos el modelo 2.5 (El más moderno)
const MODEL_NAME = "gemini-2.5-flash"; 

// --- 🧠 CEREBRO LOCAL (RESPALDO CORPORATIVO ESTÁNDAR) ---
// Estas respuestas funcionan siempre, incluso si Google falla.
const baseDeConocimiento = [
  {
    claves: ["hola", "buenos", "buenas", "hi", "saludos"],
    respuesta: "¡Hola! 👋 Soy el asistente virtual de Soporte Técnico. Estoy aquí para ayudarte con dudas rápidas o guiarte para crear un ticket."
  },
  {
    claves: ["contraseña", "clave", "password", "acceso", "login", "entrar", "bloqueado"],
    respuesta: "🔐 **Problemas de Acceso:**\nPor seguridad, el restablecimiento de contraseñas requiere validación.\n1. Intenta la opción 'Olvidé mi contraseña' si está disponible.\n2. Si no, por favor crea un ticket en la categoría 'Accesos' para que un administrador te ayude."
  },
  {
    claves: ["impresora", "imprime", "papel", "atasco", "toner", "scan"],
    respuesta: "🖨️ **Soporte de Impresión:**\n1. Verifica que la impresora esté encendida y conectada a la red.\n2. Revisa si tiene papel y no hay atascos.\n3. Si persiste, crea un ticket indicando el modelo de la impresora y el mensaje de error."
  },
  {
    claves: ["internet", "wifi", "red", "lento", "navega", "desconectado"],
    respuesta: "🌐 **Fallas de Red:**\n1. Si usas Wi-Fi, intenta desconectarte y conectarte de nuevo.\n2. Si es por cable, verifica que esté bien conectado a tu PC.\n3. Si es una falla general de la oficina, repórtalo como 'Prioridad Alta' en un nuevo ticket."
  },
  {
    claves: ["correo", "email", "outlook", "gmail", "adjunto", "buzon"],
    respuesta: "📧 **Problemas de Correo:**\nVerifica tu conexión a internet primero. Si no puedes recibir correos, revisa tu bandeja de SPAM. Para configuraciones nuevas, solicita ayuda mediante un ticket."
  },
  {
    claves: ["pc", "computador", "lento", "apaga", "pantalla", "azul"],
    respuesta: "💻 **Soporte de Equipos:**\nSi tu equipo está muy lento, prueba reiniciándolo primero (a veces eso soluciona el 80% de los problemas). Si sale una pantalla de error, por favor tómale una foto y adjúntala en un nuevo ticket."
  },
  {
    claves: ["ticket", "caso", "solicitud", "crear", "nuevo", "reportar"],
    respuesta: "🎫 **Gestión de Tickets:**\nPuedes reportar cualquier incidente pulsando el botón azul **'Nuevo Ticket'** en el panel principal. Recuerda llenar todos los campos para atenderte más rápido."
  },
  {
    claves: ["horario", "atencion", "hora"],
    respuesta: "🕒 Nuestro sistema recibe tickets 24/7. Nuestros agentes humanos los procesan en horario de oficina según el acuerdo de nivel de servicio (SLA) de tu empresa."
  },
  {
    claves: ["gracias", "ok", "listo", "vale", "chao"],
    respuesta: "¡A ti! 👍 Estamos para asegurar la continuidad operativa de tu empresa."
  }
];

// Función de búsqueda local (No consume cuota)
const obtenerRespuestaLocal = (mensaje) => {
  const m = mensaje.toLowerCase();
  for (const item of baseDeConocimiento) {
    if (item.claves.some(clave => m.includes(clave))) {
      return item.respuesta;
    }
  }
  return "Entendido. Para ese requerimiento específico, lo mejor es que un ingeniero revise tu caso. 👨‍💻 Por favor crea un ticket detallando el problema.";
};

// --- 1. Sugerir Respuesta (IA) ---
export const sugerirRespuesta = async (ticketDescription) => {
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(`Actúa como agente de Mesa de Ayuda TI. Problema: "${ticketDescription}". Redacta una respuesta técnica, empática y breve.`);
    return (await result.response).text();
  } catch (error) {
    return "El servicio de sugerencias no está disponible en este momento.";
  }
};

// --- 2. Analizar Sentimiento (IA - Solo bajo demanda) ---
export const analizarSentimiento = async (texto) => {
  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(`Analiza el sentimiento de este reporte de soporte: "${texto}". Responde ÚNICAMENTE una palabra: POSITIVO, NEUTRAL o NEGATIVO.`);
    const text = (await result.response).text().trim().toUpperCase();
    return text.includes("NEGATIVO") ? "NEGATIVO" : text.includes("POSITIVO") ? "POSITIVO" : "NEUTRAL";
  } catch (error) {
    return "NEUTRAL"; 
  }
};

// --- 3. CHATBOT HÍBRIDO (El que usa el usuario) ---
export const chatWithBot = async (historial, mensajeUsuario) => {
  try {
    // Intentamos usar la IA real primero
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const chat = model.startChat({
      history: historial.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }))
    });

    const result = await chat.sendMessage(`
      [Eres el Asistente Virtual de una Mesa de Ayuda TI Corporativa. 
      Tu tono es profesional. Responde brevemente sobre soporte técnico.]
      Usuario: ${mensajeUsuario}
    `);
    return (await result.response).text();
    
  } catch (error) {
    // Si la IA falla (cuota/red), usamos el respaldo local SIN MOSTRAR ERROR
    console.warn("⚠️ IA no disponible, switch a respuesta local.");
    return obtenerRespuestaLocal(mensajeUsuario);
  }
};