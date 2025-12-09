// src/pages/MainLayout.jsx
import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom'; // <--- Importamos Navigate
import Sidebar from '../components/Sidebar';
import '../styles/MainLayout.css';
import { FaBars } from 'react-icons/fa';

function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // --- 🔒 SEGURIDAD: VERIFICACIÓN DE TOKEN ---
  // Leemos el token de la memoria local
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');

  // Si NO hay token o NO hay usuario, lo mandamos al Login de inmediato
  if (!token || !user) {
    // 'replace' borra el historial para que no pueda volver con "Atrás"
    return <Navigate to="/" replace />;
  }
  // -------------------------------------------

  return (
    <div className="main-layout">
      {/* Botón Móvil */}
      <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
        <FaBars />
      </button>

      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />
      
      {/* Overlay Móvil */}
      {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>}

      {/* Contenido */}
      <div className="main-content" onClick={() => isSidebarOpen && setIsSidebarOpen(false)}>
        <Outlet />
      </div>
    </div>
  );
}

export default MainLayout;