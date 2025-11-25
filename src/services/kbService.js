import { db } from '../firebaseConfig';
import {
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    query,
    where,
    Timestamp
} from 'firebase/firestore';

// --- createArticle ---
export const createArticle = async (articleData, user) => {
    if (!user || !user.orgId) {
        throw new Error("Usuario no autenticado o sin organización.");
    }

    const newArticle = {
        ...articleData,
        orgId: user.orgId,
        createdBy: user.uid,
        authorEmail: user.email,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        searchKeywords: generateKeywords(articleData.title)
    };

    try {
        const docRef = await addDoc(collection(db, "kb_articles"), newArticle);
        console.log("Artículo creado con ID: ", docRef.id);
        return { id: docRef.id, ...newArticle };
    } catch (error) {
        console.error("Error al crear artículo: ", error);
        throw new Error("No se pudo crear el artículo.");
    }
};

// --- updateArticle ---
export const updateArticle = async (articleId, articleData) => {
    const articleRef = doc(db, "kb_articles", articleId);
    try {
        const updateData = {
            ...articleData,
            updatedAt: Timestamp.now()
        };
        if (articleData.title) {
            updateData.searchKeywords = generateKeywords(articleData.title);
        }

        await updateDoc(articleRef, updateData);
        console.log("Artículo actualizado.");
    } catch (error) {
        console.error("Error al actualizar artículo:", error);
        throw new Error("No se pudo actualizar el artículo.");
    }
};

// --- deleteArticle ---
export const deleteArticle = async (articleId) => {
    const articleRef = doc(db, "kb_articles", articleId);
    try {
        await deleteDoc(articleRef);
        console.log("Artículo eliminado.");
    } catch (error) {
        console.error("Error al eliminar artículo:", error);
        throw new Error("No se pudo eliminar el artículo.");
    }
};

// --- getArticles (con ordenamiento en cliente) ---
export const getArticles = async (orgId) => {
    if (!orgId) throw new Error("OrgId requerido");

    try {
        const q = query(
            collection(db, "kb_articles"),
            where("orgId", "==", orgId)
            // Removido orderBy para evitar índice compuesto
        );

        const snapshot = await getDocs(q);
        const articles = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            createdAt: doc.data().createdAt?.toDate(),
            updatedAt: doc.data().updatedAt?.toDate()
        }));

        // Ordenar en el cliente por fecha de creación (más reciente primero)
        return articles.sort((a, b) => {
            const dateA = a.createdAt || new Date(0);
            const dateB = b.createdAt || new Date(0);
            return dateB - dateA;
        });
    } catch (error) {
        console.error("Error al obtener artículos:", error);
        throw error;
    }
};

// --- getArticleById ---
export const getArticleById = async (articleId) => {
    const articleRef = doc(db, "kb_articles", articleId);
    try {
        const docSnap = await getDoc(articleRef);
        if (docSnap.exists()) {
            return {
                id: docSnap.id,
                ...docSnap.data(),
                createdAt: docSnap.data().createdAt?.toDate(),
                updatedAt: docSnap.data().updatedAt?.toDate()
            };
        } else {
            throw new Error("Artículo no encontrado.");
        }
    } catch (error) {
        console.error("Error al obtener artículo:", error);
        throw error;
    }
};

// --- Helper: generateKeywords (Muy básico) ---
const generateKeywords = (title) => {
    if (!title) return [];
    return title.toLowerCase().split(' ').filter(word => word.length > 2);
};
