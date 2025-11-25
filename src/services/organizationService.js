// src/services/organizationService.js
import { db } from '../firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore'; // <-- AÑADIMOS updateDoc

/**
 * Obtiene los datos de una organización por su ID.
 */
export const getOrganizationById = async (orgId) => {
  if (!orgId) {
    throw new Error("No se proporcionó ID de organización.");
  }

  const orgRef = doc(db, "organizations", orgId);
  try {
    const docSnap = await getDoc(orgRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("No se encontró la organización.");
    }
  } catch (error) {
    console.error("Error al obtener la organización:", error);
    throw error;
  }
};

/**
 * --- NUEVA FUNCIÓN ---
 * Actualiza el array de categorías de una organización.
 * @param {string} orgId - El ID del documento de la organización.
 * @param {string[]} newCategories - El array completo de las nuevas categorías.
 */
export const updateOrganizationCategories = async (orgId, newCategories) => {
  if (!orgId) {
    throw new Error("No se proporcionó ID de organización.");
  }
  if (!Array.isArray(newCategories)) {
    throw new Error("Las categorías deben ser un array.");
  }

  const orgRef = doc(db, "organizations", orgId);
  try {
    // updateDoc actualiza solo los campos especificados
    await updateDoc(orgRef, {
      categories: newCategories // Sobrescribimos el array 'categories' con el nuevo
    });
    console.log("Categorías de la organización actualizadas.");
  } catch (error) {
    console.error("Error al actualizar las categorías:", error);
    throw new Error("No se pudieron actualizar las categorías.");
  }
};