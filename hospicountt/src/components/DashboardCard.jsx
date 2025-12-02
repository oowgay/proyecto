// src/components/DashboardCard.jsx
import React from 'react';
import '../styles/DashboardCard.css';

// 1. Aceptamos 'title', 'value', y 'icon' como parámetros
function DashboardCard({ title, value, icon }) {
  return (
    <div className="dashboard-card">
      
      {/* 2. Mostramos el ícono que nos pasen */}
      <div className="card-icon">
        {icon}
      </div>

      <div className="card-info">
        {/* 3. Mostramos el título */}
        <h3 className="card-title">{title}</h3>
        
        {/* 4. Mostramos el número (el valor) */}
        <p className="card-value">{value}</p>
      </div>
    </div>
  );
}

export default DashboardCard;