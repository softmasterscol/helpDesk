import { db, storage } from '../firebaseConfig';
import { doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

/**
 * Actualizar la configuración de branding de una organización
 */
export const updateOrgBranding = async (orgId, brandingData) => {
    if (!orgId) {
        throw new Error('orgId es requerido');
    }

    try {
        const orgRef = doc(db, 'organizations', orgId);
        await updateDoc(orgRef, {
            branding: brandingData,
            updatedAt: Timestamp.now()
        });

        console.log('Branding actualizado exitosamente');
        return true;
    } catch (error) {
        console.error('Error al actualizar branding:', error);
        throw error;
    }
};

/**
 * Subir logo de la organización a Firebase Storage
 */
export const uploadLogo = async (file, orgId) => {
    if (!file || !orgId) {
        throw new Error('Archivo y orgId son requeridos');
    }

    // Validar tipo de archivo
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
        throw new Error('Formato de archivo no válido. Use PNG o JPG.');
    }

    // Validar tamaño (max 2MB)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
        throw new Error('El archivo es muy grande. Máximo 2MB.');
    }

    try {
        const storageRef = ref(storage, `organizations/${orgId}/branding/logo.png`);
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);

        console.log('Logo subido exitosamente:', downloadURL);
        return downloadURL;
    } catch (error) {
        console.error('Error al subir logo:', error);
        throw error;
    }
};

/**
 * Subir favicon de la organización a Firebase Storage
 */
export const uploadFavicon = async (file, orgId) => {
    if (!file || !orgId) {
        throw new Error('Archivo y orgId son requeridos');
    }

    // Validar tipo de archivo
    const validTypes = ['image/x-icon', 'image/png', 'image/vnd.microsoft.icon'];
    if (!validTypes.includes(file.type)) {
        throw new Error('Formato de archivo no válido. Use ICO o PNG.');
    }

    // Validar tamaño (max 2MB - aumentado para mayor flexibilidad)
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
        throw new Error('El archivo es muy grande. Máximo 2MB.');
    }

    try {
        const extension = file.type === 'image/png' ? 'png' : 'ico';
        const storageRef = ref(storage, `organizations/${orgId}/branding/favicon.${extension}`);
        await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(storageRef);

        console.log('Favicon subido exitosamente:', downloadURL);
        return downloadURL;
    } catch (error) {
        console.error('Error al subir favicon:', error);
        throw error;
    }
};

/**
 * Obtener la configuración de branding de una organización
 */
export const getOrgBranding = async (orgId) => {
    if (!orgId) {
        throw new Error('orgId es requerido');
    }

    try {
        const orgRef = doc(db, 'organizations', orgId);
        const orgSnap = await getDoc(orgRef);

        if (orgSnap.exists()) {
            const data = orgSnap.data();
            return data.branding || null;
        } else {
            throw new Error('Organización no encontrada');
        }
    } catch (error) {
        console.error('Error al obtener branding:', error);
        throw error;
    }
};

/**
 * Eliminar logo de la organización
 */
export const deleteLogo = async (orgId) => {
    if (!orgId) {
        throw new Error('orgId es requerido');
    }

    try {
        const storageRef = ref(storage, `organizations/${orgId}/branding/logo.png`);
        await deleteObject(storageRef);
        console.log('Logo eliminado exitosamente');
        return true;
    } catch (error) {
        // Si el archivo no existe, no es un error
        if (error.code === 'storage/object-not-found') {
            console.log('No hay logo para eliminar');
            return true;
        }
        console.error('Error al eliminar logo:', error);
        throw error;
    }
};

/**
 * Eliminar favicon de la organización
 */
export const deleteFavicon = async (orgId) => {
    if (!orgId) {
        throw new Error('orgId es requerido');
    }

    try {
        // Intentar eliminar ambos formatos
        const extensions = ['ico', 'png'];
        for (const ext of extensions) {
            try {
                const storageRef = ref(storage, `organizations/${orgId}/branding/favicon.${ext}`);
                await deleteObject(storageRef);
                console.log(`Favicon .${ext} eliminado exitosamente`);
            } catch (error) {
                if (error.code !== 'storage/object-not-found') {
                    throw error;
                }
            }
        }
        return true;
    } catch (error) {
        console.error('Error al eliminar favicon:', error);
        throw error;
    }
};
