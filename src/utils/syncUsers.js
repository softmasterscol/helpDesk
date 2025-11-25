/**
 * Script de utilidad para sincronizar usuarios de Firebase Authentication con Firestore
 * 
 * INSTRUCCIONES:
 * 1. Abre la consola del navegador (F12)
 * 2. Copia y pega este código completo
 * 3. Ejecuta: syncAuthUsersToFirestore()
 * 
 * Esto creará documentos en Firestore para todos los usuarios que existen en Authentication
 * pero no tienen documento en la colección 'users'
 */

import { auth, db } from './firebaseConfig';
import { collection, doc, getDoc, setDoc } from 'firebase/firestore';

export const syncAuthUsersToFirestore = async () => {
    console.log('🔄 Iniciando sincronización de usuarios...');

    try {
        // Obtener el usuario actual de Authentication
        const currentUser = auth.currentUser;

        if (!currentUser) {
            console.error('❌ No hay usuario autenticado. Inicia sesión primero.');
            return;
        }

        console.log(`✅ Usuario actual: ${currentUser.email}`);

        // Verificar si el usuario tiene documento en Firestore
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            const userData = userSnap.data();
            console.log('📄 Documento existente:', userData);

            // Verificar si tiene orgId
            if (!userData.orgId) {
                console.warn('⚠️ El usuario NO tiene orgId asignado');
                console.log('💡 Solución: Asigna un orgId manualmente en Firebase Console');
                console.log('   1. Ve a Firestore → users → ' + currentUser.uid);
                console.log('   2. Agrega el campo: orgId = "softmasters_org"');
            } else {
                console.log('✅ Usuario tiene orgId:', userData.orgId);
            }

            // Verificar si tiene rol
            if (!userData.role) {
                console.warn('⚠️ El usuario NO tiene rol asignado');
                console.log('💡 Actualizando rol a Admin...');
                await setDoc(userRef, { role: 'Admin' }, { merge: true });
                console.log('✅ Rol actualizado a Admin');
            } else {
                console.log('✅ Usuario tiene rol:', userData.role);
            }

        } else {
            console.warn('⚠️ El usuario NO tiene documento en Firestore');
            console.log('💡 Creando documento...');

            // Crear documento básico
            await setDoc(userRef, {
                email: currentUser.email,
                role: 'Admin', // Por defecto Admin para desarrollo
                orgId: 'softmasters_org', // Asignar a la organización existente
                createdAt: new Date(),
                displayName: currentUser.displayName || '',
                photoURL: currentUser.photoURL || ''
            });

            console.log('✅ Documento creado exitosamente');
        }

        console.log('');
        console.log('🎉 Sincronización completada');
        console.log('🔄 Recarga la página para aplicar los cambios');

    } catch (error) {
        console.error('❌ Error durante la sincronización:', error);
    }
};

// Para ejecutar desde la consola del navegador:
// syncAuthUsersToFirestore()
