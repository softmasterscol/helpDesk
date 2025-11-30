// src/services/mapService.js
import { db } from '../firebaseConfig';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Guardar el mapa (Nodos y Conexiones)
export const saveMap = async (orgId, nodes, edges) => {
  if (!orgId) throw new Error("No se identificó la organización.");

  try {
    // Guardamos en la colección 'maps', usando el ID de la empresa como ID del documento
    const mapRef = doc(db, 'maps', orgId);
    
    // Convertimos a objeto plano para guardar
    await setDoc(mapRef, {
      nodes: nodes,
      edges: edges,
      lastUpdated: new Date()
    });
    
    console.log("Mapa guardado correctamente en Firebase.");
    return true;
  } catch (error) {
    console.error("Error guardando el mapa:", error);
    throw error;
  }
};

// Obtener el mapa guardado
export const getMap = async (orgId) => {
  if (!orgId) throw new Error("No se identificó la organización.");

  try {
    const mapRef = doc(db, 'maps', orgId);
    const docSnap = await getDoc(mapRef);

    if (docSnap.exists()) {
      return docSnap.data(); // Retorna { nodes: [...], edges: [...] }
    } else {
      return null; // No hay mapa guardado aún
    }
  } catch (error) {
    console.error("Error obteniendo el mapa:", error);
    throw error;
  }
};