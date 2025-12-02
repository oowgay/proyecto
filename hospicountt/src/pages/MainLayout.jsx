// src/pages/MainLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom'; // Importación clave
import Sidebar from '../components/Sidebar';
import '../styles/MainLayout.css';

function MainLayout() {
  return (

    console.log('Estoy en el main layout'),
    <div className="main-layout">
      <Sidebar />
      <main className="content">
        {/* Este componente es el que renderiza las rutas hijas */}
        <Outlet /> 
      </main>
    </div>
  );
}

export default MainLayout;