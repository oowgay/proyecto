// src/pages/DashboardPage.jsx - DASHBOARD INTERACTIVO MULTI-HOSPITAL

import React, { useState, useEffect } from 'react';
import DashboardCard from '../components/DashboardCard';
import '../styles/DashboardPage.css';
import { fetchWithAuth } from '../utils/api';

// Íconos
import { FaHospital, FaHeartbeat, FaProcedures, FaTools, FaStethoscope, FaBuilding } from 'react-icons/fa';

function DashboardPage() {
  // Estado para la lista de hospitales (Dropdown)
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState(null);
  const [selectedHospitalName, setSelectedHospitalName] = useState('');

  // Estado para las estadísticas
  const [stats, setStats] = useState({
    areasDisp: 0,
    areasOcup: 0,
    equiposDisp: 0,
    equiposMaint: 0
  });
  
  const [loading, setLoading] = useState(true);

  // 1. Cargar la lista de hospitales al iniciar
  useEffect(() => {
    const loadNetwork = async () => {
      try {
        const list = await fetchWithAuth('http://localhost:3001/api/network/hospitals');
        setHospitals(list);
        
        // Por defecto, seleccionamos el primer hospital de la lista (o el nuestro si lo identificamos)
        if (list.length > 0) {
            setSelectedHospitalId(list[0].id);
            setSelectedHospitalName(list[0].nombre_hospital);
        }
      } catch (error) {
        console.error("Error cargando red:", error);
      }
    };
    loadNetwork();
  }, []);

  // 2. Cargar estadísticas cada vez que cambiamos de hospital
  useEffect(() => {
    if (!selectedHospitalId) return;

    const loadStats = async () => {
      setLoading(true);
      try {
        const data = await fetchWithAuth(`http://localhost:3001/api/dashboard/hospital/${selectedHospitalId}/stats`);
        setStats(data);
      } catch (error) {
        console.error("Error cargando stats:", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
    
    // Actualizar el nombre para el título
    const hosp = hospitals.find(h => h.id == selectedHospitalId);
    if (hosp) setSelectedHospitalName(hosp.nombre_hospital);

  }, [selectedHospitalId, hospitals]);

  // Manejador del selector
  const handleHospitalChange = (e) => {
      setSelectedHospitalId(e.target.value);
  };

  // Cálculos visuales
  const totalAreas = stats.areasDisp + stats.areasOcup;
  const totalEquipos = stats.equiposDisp + stats.equiposMaint;

  return (
    <div className="dashboard-page">
      
      {/* HEADER CON SELECTOR */}
      <div className="dashboard-header-control">
        <div>
            <h1>Monitor de Red Hospitalaria</h1>
            <p>Visualización de recursos en tiempo real</p>
        </div>
        
        <div className="hospital-selector">
            <label>🏥 Visualizar Hospital:</label>
            <select value={selectedHospitalId || ''} onChange={handleHospitalChange}>
                {hospitals.map(h => (
                    <option key={h.id} value={h.id}>
                        {h.nombre_hospital} ({h.ciudad})
                    </option>
                ))}
            </select>
        </div>
      </div>

      {/* CONTENIDO DINÁMICO */}
      <h2 className="hospital-title">
        <FaBuilding style={{marginRight: '10px'}}/> 
        Estado de: <span className="highlight">{selectedHospitalName}</span>
      </h2>

      {loading ? <p>Actualizando datos...</p> : (
        <>
            {/* SECCIÓN 1: ÁREAS CRÍTICAS */}
            <div className="section-group">
                <h3 className="section-title">🚑 Áreas Críticas y Camas</h3>
                <div className="dashboard-grid">
                    <DashboardCard 
                        title="Áreas Disponibles" 
                        value={stats.areasDisp}
                        icon={<FaHeartbeat style={{ color: '#2ECC71' }} />} 
                    />
                    <DashboardCard 
                        title="Áreas Ocupadas" 
                        value={stats.areasOcup}
                        icon={<FaProcedures style={{ color: '#E74C3C' }} />} 
                    />
                    <DashboardCard 
                        title="Capacidad Total" 
                        value={totalAreas}
                        icon={<FaHospital style={{ color: '#3498DB' }} />} 
                    />
                </div>
            </div>

            {/* SECCIÓN 2: EQUIPOS MÉDICOS */}
            <div className="section-group">
                <h3 className="section-title">🩺 Inventario de Equipos</h3>
                <div className="dashboard-grid">
                    <DashboardCard 
                        title="Equipos Listos" 
                        value={stats.equiposDisp}
                        icon={<FaStethoscope style={{ color: '#2ECC71' }} />} 
                    />
                    <DashboardCard 
                        title="En Mantenimiento" 
                        value={stats.equiposMaint}
                        icon={<FaTools style={{ color: '#F39C12' }} />} 
                    />
                    <DashboardCard 
                        title="Total Inventario" 
                        value={totalEquipos}
                        icon={<FaHospital style={{ color: '#9B59B6' }} />} 
                    />
                </div>
            </div>
        </>
      )}
    </div>
  );
}

export default DashboardPage;