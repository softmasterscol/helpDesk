// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  updatePassword
} from 'firebase/auth';
import { auth, db } from '../firebaseConfig';
import { doc, getDoc, updateDoc, setDoc } from "firebase/firestore";

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const signup = async (email, password) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Por defecto, nuevos usuarios son "Cliente"
    const userRole = 'Cliente';

    // Crear el perfil del usuario
    await setDoc(doc(db, "users", user.uid), {
      email: user.email,
      role: userRole,
      orgId: null,
      createdAt: new Date()
    });

    return userCredential;
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    return signOut(auth);
  };

  // Actualizar perfil de usuario (nombre y foto)
  const updateUserProfile = async (displayName, photoURL) => {
    if (!auth.currentUser) throw new Error("No hay usuario autenticado");

    // 1. Actualizar en Firebase Auth
    await updateProfile(auth.currentUser, {
      displayName: displayName,
      photoURL: photoURL
    });

    // 2. Actualizar en Firestore
    const userRef = doc(db, "users", auth.currentUser.uid);
    await updateDoc(userRef, {
      displayName: displayName,
      photoURL: photoURL
    });

    // 3. Actualizar estado local
    setCurrentUser(prev => ({
      ...prev,
      displayName: displayName,
      photoURL: photoURL
    }));
  };

  // Actualizar contraseña
  const updateUserPassword = async (newPassword) => {
    if (!auth.currentUser) throw new Error("No hay usuario autenticado");
    await updatePassword(auth.currentUser, newPassword);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Usuario ha iniciado sesión
        const userProfileRef = doc(db, "users", user.uid);
        const userProfileSnap = await getDoc(userProfileRef);

        if (userProfileSnap.exists()) {
          const userData = userProfileSnap.data();
          const userWithRole = {
            ...user,
            ...userData
          };
          setCurrentUser(userWithRole);
          setUserRole(userData.role || 'Cliente');

          console.log(`Usuario ${user.email} inició sesión con rol: ${userData.role}`);
        } else {
          console.warn("Usuario autenticado pero sin perfil en Firestore.");
          setCurrentUser(user);
          setUserRole('Cliente');
        }
      } else {
        setCurrentUser(null);
        setUserRole(null);
        setNotifications([]);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now(),
      ...notification,
      timestamp: new Date(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAsRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const value = {
    currentUser,
    userRole,
    notifications,
    loading,
    signup,
    login,
    logout,
    addNotification,
    markAsRead,
    clearNotifications,
    updateUserProfile,
    updateUserPassword
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};