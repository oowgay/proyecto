import React, { useState, useEffect } from 'react';
import '../styles/DashboardPage.css';
import { fetchWithAuth } from '../utils/api';
import { FaHospital, FaProcedures, FaHeartbeat, FaTools, FaCheckCircle, FaBuilding, FaPlus, FaTrashAlt } from 'react-icons/fa';

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState('');
  
  // Obtenemos el usuario para saber si es admin
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.rol === 'admin';

  // Función para cargar la lista de hospitales
  const loadHospitals = async () => {
    try {
      const list = await fetchWithAuth('http://localhost:3001/api/hospitales');
      setHospitals(list);
      
      // Si no hay seleccionado o el actual ya no existe, seleccionar el primero
      if (!selectedHospitalId && list.length > 0) {
        setSelectedHospitalId(list[0].id);
      } else if (list.length > 0 && !list.find(h => h.id == selectedHospitalId)) {
        setSelectedHospitalId(list[0].id);
      }
    } catch (error) {
      console.error("Error hospitales:", error);
    }
  };

  useEffect(() => {
    loadHospitals();
  }, []);

  // Cargar estadísticas
  useEffect(() => {
    if (!selectedHospitalId) return;
    const loadStats = async () => {
      try {
        const data = await fetchWithAuth(`http://localhost:3001/api/dashboard?hospital_id=${selectedHospitalId}`);
        setStats(data);
      } catch (error) { console.error(error); }
    };
    loadStats();
  }, [selectedHospitalId]);

  // --- NUEVAS FUNCIONES ---

  const handleCreateHospital = async () => {
    const nombre = prompt("Ingrese el nombre del nuevo hospital:");
    if (!nombre) return;
    const direccion = prompt("Ingrese la dirección (opcional):");

    try {
      await fetchWithAuth('http://localhost:3001/api/hospitales', {
        method: 'POST',
        body: JSON.stringify({ nombre, direccion })
      });
      alert("¡Hospital creado exitosamente!");
      loadHospitals(); // Recargar la lista
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  const handleDeleteHospital = async () => {
    if (!selectedHospitalId) return;
    const hospital = hospitals.find(h => h.id == selectedHospitalId);
    
    if (window.confirm(`⚠️ ¿ESTÁS SEGURO?\n\nVas a eliminar "${hospital.nombre}".\nEsto borrará también sus áreas y equipos.\nLos usuarios quedarán 'huerfanos' (sin hospital).`)) {
      try {
        await fetchWithAuth(`http://localhost:3001/api/hospitales/${selectedHospitalId}`, {
          method: 'DELETE'
        });
        alert("Hospital eliminado.");
        setSelectedHospitalId(''); // Limpiar selección
        loadHospitals(); // Recargar lista
      } catch (error) {
        alert("Error al eliminar: " + error.message);
      }
    }
  };

  if (!stats) return <p style={{padding: 30, color: 'white'}}>Cargando datos del sistema...</p>;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
        <div>
          <h1><FaHospital /> {stats.hospital}</h1>
          <p>Monitor en Tiempo Real</p>
        </div>
        
        {/* Controles de Hospital */}
        <div className="hospital-controls" style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '8px' }}>
          <label style={{ fontWeight: 'bold', color: '#94a3b8' }}><FaBuilding/> Ver:</label>
          
          <select 
            value={selectedHospitalId}
            onChange={(e) => setSelectedHospitalId(e.target.value)}
            style={{ padding: '8px', minWidth: '150px' }}
          >
            {hospitals.map(h => (
              <option key={h.id} value={h.id}>{h.nombre}</option>
            ))}
          </select>

          {/* Botones de Admin (Solo visibles si eres admin) */}
          {isAdmin && (
            <>
              <button 
                onClick={handleCreateHospital} 
                title="Crear Nuevo Hospital"
                style={{ background: '#10b981', border: 'none', color: 'white', padding: '8px', borderRadius: '4px', display: 'flex' }}
              >
                <FaPlus />
              </button>
              
              <button 
                onClick={handleDeleteHospital} 
                title="Eliminar Hospital Actual"
                style={{ background: '#ef4444', border: 'none', color: 'white', padding: '8px', borderRadius: '4px', display: 'flex' }}
              >
                <FaTrashAlt />
              </button>
            </>
          )}
        </div>
      </div>

      <h2 className="section-title">🚑 Estado de Áreas</h2>
      <div className="dashboard-grid">
        <div className="card-stat card-green">
          <div className="icon"><FaHeartbeat /></div>
          <div className="info"><h3>Disponibles</h3><p className="number">{stats.areasDisponibles}</p></div>
        </div>
        <div className="card-stat card-red">
          <div className="icon"><FaProcedures /></div>
          <div className="info"><h3>Ocupadas</h3><p className="number">{stats.areasOcupadas}</p></div>
        </div>
      </div>

      <h2 className="section-title">🩺 Estado de Equipos</h2>
      <div className="dashboard-grid">
        <div className="card-stat card-blue">
          <div className="icon"><FaCheckCircle /></div>
          <div className="info"><h3>Funcionales</h3><p className="number">{stats.equiposFuncionales}</p></div>
        </div>
        <div className="card-stat card-orange">
          <div className="icon"><FaTools /></div>
          <div className="info"><h3>En Mantenimiento</h3><p className="number">{stats.equiposMantenimiento}</p></div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;