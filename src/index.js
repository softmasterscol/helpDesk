// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { OrgProvider } from './context/OrgContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  // Dejamos StrictMode desactivado permanentemente
  // para evitar este error en el desarrollo.
  // <React.StrictMode> 
    <AuthProvider>
      <OrgProvider>
        <App />
      </OrgProvider>
    </AuthProvider>
  // </React.StrictMode>
);