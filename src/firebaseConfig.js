// src/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyC7dgGMM21wDEnrMuDwZTgTbWjNCD0AjoU",
  authDomain: "helpdesk-pro-19dca.firebaseapp.com",
  projectId: "helpdesk-pro-19dca",
  storageBucket: "helpdesk-pro-19dca.firebasestorage.app",
  messagingSenderId: "302331497901",
  appId: "1:302331497901:web:086745cdb84817d5fe2524",
  measurementId: "G-C97J60H7WG"
};

const app = initializeApp(firebaseConfig);

// Exportar servicios
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);