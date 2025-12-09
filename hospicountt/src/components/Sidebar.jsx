// src/components/Sidebar.jsx - CON FUNCIÓN DE COLAPSAR

import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../styles/Sidebar.css';

// Importamos íconos para el menú y el botón de toggle
import { FaHome, FaHeartbeat, FaStethoscope, FaSignOutAlt, FaBars } from 'react-icons/fa';

function Sidebar() {
  const navigate = useNavigate();
  
  // Estado para controlar si está colapsado o no
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    // Añadimos la clase 'collapsed' dinámicamente
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      
      {/* Header con Botón de Toggle */}
      <div className="sidebar-header">
        <div className="header-content">
           {!isCollapsed && <h3>HospiCount</h3>}
           <button className="toggle-btn" onClick={toggleSidebar}>
             <FaBars />
           </button>
        </div>
        {!isCollapsed && <small className="subtitle">Proyecto</small>}
      </div>

      <ul className="sidebar-menu">
        <li>
          <NavLink to="/app/dashboard" title="Inicio">
            <FaHome className="menu-icon" />
            <span className="menu-text">Inicio</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/app/areas-criticas" title="Áreas Críticas">
            <FaHeartbeat className="menu-icon" />
            <span className="menu-text">Áreas Críticas</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/app/inventario" title="Inventario">
            <FaStethoscope className="menu-icon" />
            <span className="menu-text">Inventario Equipos</span>
          </NavLink>
        </li>
      </ul>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-button" title="Cerrar Sesión">
          <FaSignOutAlt className="menu-icon" />
          {!isCollapsed && <span className="menu-text">Cerrar Sesión</span>}
        </button>
      </div>
    </div>
  );
}

export default Sidebar;