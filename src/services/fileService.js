// src/services/fileService.js
import { storage } from '../firebaseConfig';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';

/**
 * Tipos de archivo permitidos
 */
const ALLOWED_TYPES = {
    // Imágenes
    'image/jpeg': true,
    'image/jpg': true,
    'image/png': true,
    'image/gif': true,
    'image/webp': true,
    // Documentos
    'application/pdf': true,
    'application/msword': true,
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': true,
    'application/vnd.ms-excel': true,
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': true,
    // Archivos comprimidos
    'application/zip': true,
    'application/x-zip-compressed': true,
    // Texto
    'text/plain': true,
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Valida un archivo antes de subirlo
 * @param {File} file - Archivo a validar
 * @returns {Object} - { valid: boolean, error: string }
 */
export const validateFile = (file) => {
    if (!file) {
        return { valid: false, error: 'No se proporcionó ningún archivo' };
    }

    if (!ALLOWED_TYPES[file.type]) {
        return {
            valid: false,
            error: `Tipo de archivo no permitido: ${file.type}. Tipos permitidos: imágenes, PDFs, documentos de Office, archivos ZIP y texto.`
        };
    }

    if (file.size > MAX_FILE_SIZE) {
        return {
            valid: false,
            error: `El archivo es demasiado grande (${(file.size / 1024 / 1024).toFixed(2)}MB). Tamaño máximo: 10MB`
        };
    }

    return { valid: true, error: null };
};

/**
 * Sube un archivo a Firebase Storage
 * @param {File} file - Archivo a subir
 * @param {string} ticketId - ID del ticket
 * @param {string} orgId - ID de la organización
 * @param {Function} onProgress - Callback para progreso (opcional)
 * @returns {Promise<Object>} - Objeto con información del archivo subido
 */
export const uploadFile = async (file, ticketId, orgId, onProgress = null) => {
    // Validar archivo
    const validation = validateFile(file);
    if (!validation.valid) {
        throw new Error(validation.error);
    }

    // Generar nombre único para el archivo
    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${timestamp}_${sanitizedFileName}`;

    // Crear referencia en Storage
    const storagePath = `organizations/${orgId}/tickets/${ticketId}/attachments/${fileName}`;
    const storageRef = ref(storage, storagePath);

    // Subir archivo con progreso
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
        uploadTask.on(
            'state_changed',
            (snapshot) => {
                // Calcular progreso
                const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                if (onProgress) {
                    onProgress(progress);
                }
            },
            (error) => {
                console.error('Error al subir archivo:', error);
                reject(new Error('Error al subir el archivo'));
            },
            async () => {
                // Upload completado, obtener URL
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

                    resolve({
                        name: file.name,
                        url: downloadURL,
                        size: file.size,
                        type: file.type,
                        storagePath: storagePath,
                        uploadedAt: new Date()
                    });
                } catch (error) {
                    console.error('Error al obtener URL de descarga:', error);
                    reject(new Error('Error al obtener URL del archivo'));
                }
            }
        );
    });
};

/**
 * Sube múltiples archivos
 * @param {FileList|Array} files - Archivos a subir
 * @param {string} ticketId - ID del ticket
 * @param {string} orgId - ID de la organización
 * @param {Function} onProgress - Callback para progreso total (opcional)
 * @returns {Promise<Array>} - Array de objetos con información de archivos subidos
 */
export const uploadMultipleFiles = async (files, ticketId, orgId, onProgress = null) => {
    const fileArray = Array.from(files);
    const uploadPromises = [];
    let completedUploads = 0;

    for (const file of fileArray) {
        const uploadPromise = uploadFile(file, ticketId, orgId, (fileProgress) => {
            // Calcular progreso total
            if (onProgress) {
                const totalProgress = ((completedUploads + (fileProgress / 100)) / fileArray.length) * 100;
                onProgress(totalProgress);
            }
        }).then((result) => {
            completedUploads++;
            return result;
        });

        uploadPromises.push(uploadPromise);
    }

    return Promise.all(uploadPromises);
};

/**
 * Elimina un archivo de Firebase Storage
 * @param {string} storagePath - Ruta del archivo en Storage
 * @returns {Promise<void>}
 */
export const deleteFile = async (storagePath) => {
    if (!storagePath) {
        throw new Error('No se proporcionó la ruta del archivo');
    }

    try {
        const fileRef = ref(storage, storagePath);
        await deleteObject(fileRef);
        console.log('Archivo eliminado:', storagePath);
    } catch (error) {
        console.error('Error al eliminar archivo:', error);
        throw new Error('Error al eliminar el archivo');
    }
};

/**
 * Obtiene el icono apropiado según el tipo de archivo
 * @param {string} fileType - Tipo MIME del archivo
 * @returns {string} - Nombre del icono de MUI
 */
export const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) return 'Image';
    if (fileType === 'application/pdf') return 'PictureAsPdf';
    if (fileType.includes('word')) return 'Description';
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return 'TableChart';
    if (fileType.includes('zip')) return 'FolderZip';
    if (fileType.startsWith('text/')) return 'TextSnippet';
    return 'InsertDriveFile';
};

/**
 * Formatea el tamaño del archivo para mostrar
 * @param {number} bytes - Tamaño en bytes
 * @returns {string} - Tamaño formateado
 */
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Sube una imagen de perfil a Firebase Storage
 * @param {File} file - Archivo de imagen
 * @param {string} userId - ID del usuario
 * @returns {Promise<string>} - URL de descarga de la imagen
 */
export const uploadProfileImage = async (file, userId) => {
    // Validar que sea imagen
    if (!file.type.startsWith('image/')) {
        throw new Error('El archivo debe ser una imagen');
    }

    const validation = validateFile(file);
    if (!validation.valid) {
        throw new Error(validation.error);
    }

    // Ruta: users/{userId}/profile/profile_pic
    // Usamos un nombre fijo o timestamp para reemplazar la anterior fácilmente, 
    // o podríamos borrar la anterior primero.
    // Para evitar problemas de caché, usaremos timestamp en el nombre.
    const timestamp = Date.now();
    const extension = file.name.split('.').pop();
    const fileName = `profile_${timestamp}.${extension}`;
    const storagePath = `users/${userId}/profile/${fileName}`;

    const storageRef = ref(storage, storagePath);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
        uploadTask.on(
            'state_changed',
            null, // No necesitamos progreso detallado para esto por ahora
            (error) => {
                console.error('Error al subir imagen de perfil:', error);
                reject(new Error('Error al subir la imagen'));
            },
            async () => {
                try {
                    const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                    resolve(downloadURL);
                } catch (error) {
                    reject(new Error('Error al obtener URL de la imagen'));
                }
            }
        );
    });
};
