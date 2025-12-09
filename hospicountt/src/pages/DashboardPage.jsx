import React, { useState, useEffect } from 'react';
import '../styles/DashboardPage.css';
// Reutilizamos estilos de formularios que ya creamos en QuirofanosPage.css para consistencia
import '../styles/QuirofanosPage.css'; 
import { fetchWithAuth } from '../utils/api';
import { FaHospital, FaProcedures, FaHeartbeat, FaTools, FaCheckCircle, FaBuilding, FaPlus, FaTrashAlt, FaPhone, FaMapMarkerAlt, FaTimes } from 'react-icons/fa';

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState('');
  
  // Estado para el Modal de Crear Hospital
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newHospital, setNewHospital] = useState({
    nombre: '',
    direccion: '',
    ciudad: '',
    telefono: '',
    tipo: 'General'
  });

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.rol === 'admin';

  // 1. Cargar lista de hospitales
  const loadHospitals = async () => {
    try {
      const list = await fetchWithAuth('http://localhost:3001/api/hospitales');
      setHospitals(list);
      
      // Lógica de selección inicial
      if (!selectedHospitalId && list.length > 0) {
        setSelectedHospitalId(list[0].id);
      } else if (list.length > 0 && !list.find(h => h.id == selectedHospitalId)) {
        setSelectedHospitalId(list[0].id);
      }
    } catch (error) {
      console.error("Error hospitales:", error);
    }
  };

  useEffect(() => { loadHospitals(); }, []);

  // 2. Cargar estadísticas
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

  // --- FUNCIONES ---

  const handleCreateHospital = async (e) => {
    e.preventDefault();
    try {
      await fetchWithAuth('http://localhost:3001/api/hospitales', {
        method: 'POST',
        body: JSON.stringify(newHospital)
      });
      alert("¡Hospital registrado en la red!");
      setIsModalOpen(false); // Cerrar modal
      setNewHospital({ nombre: '', direccion: '', ciudad: '', telefono: '', tipo: 'General' }); // Limpiar
      loadHospitals(); // Recargar lista
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  const handleDeleteHospital = async () => {
    if (!selectedHospitalId) return;
    const hospital = hospitals.find(h => h.id == selectedHospitalId);
    
    if (window.confirm(`⚠️ ELIMINAR HOSPITAL\n\n¿Borrar "${hospital.nombre}" permanentemente?\nSe perderán todos sus datos.`)) {
      try {
        await fetchWithAuth(`http://localhost:3001/api/hospitales/${selectedHospitalId}`, {
          method: 'DELETE'
        });
        alert("Hospital eliminado.");
        setSelectedHospitalId('');
        loadHospitals();
      } catch (error) {
        alert("Error: " + error.message);
      }
    }
  };

  // --- RENDER ---

  if (!stats) return <p style={{padding: 30, color: 'white'}}>Cargando sistema...</p>;

  // Buscamos datos extra del hospital seleccionado para mostrarlos en el header
  const currentHospitalInfo = hospitals.find(h => h.id == selectedHospitalId) || {};

  return (
    <div className="dashboard-page">
      
      {/* HEADER PRINCIPAL */}
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
        <div>
          <h1><FaHospital /> {stats.hospital}</h1>
          <div style={{display:'flex', gap:'15px', color:'#94a3b8', fontSize:'0.9rem', marginTop:'5px'}}>
             {currentHospitalInfo.ciudad && <span><FaMapMarkerAlt/> {currentHospitalInfo.ciudad}</span>}
             {currentHospitalInfo.telefono && <span><FaPhone/> {currentHospitalInfo.telefono}</span>}
             {currentHospitalInfo.tipo && <span className="badge badge-warning">{currentHospitalInfo.tipo}</span>}
          </div>
        </div>
        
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

          {isAdmin && (
            <>
              <button 
                onClick={() => setIsModalOpen(true)} 
                className="btn-icon btn-refresh"
                style={{background:'#10b981', color:'white'}}
                title="Registrar Nuevo Hospital"
              >
                <FaPlus />
              </button>
              
              <button 
                onClick={handleDeleteHospital} 
                className="btn-icon btn-danger"
                style={{background:'#ef4444', color:'white'}}
                title="Eliminar Hospital Actual"
              >
                <FaTrashAlt />
              </button>
            </>
          )}
        </div>
      </div>

      {/* --- MODAL DE CREACIÓN (Overlay) --- */}
      {isModalOpen && (
        <div className="modal-overlay" style={{
          position:'fixed', top:0, left:0, right:0, bottom:0, 
          background:'rgba(0,0,0,0.8)', zIndex:2000, 
          display:'flex', justifyContent:'center', alignItems:'center', backdropFilter: 'blur(5px)'
        }}>
          <div className="glass-panel" style={{width: '90%', maxWidth: '500px', position:'relative'}}>
            <button 
              onClick={() => setIsModalOpen(false)} 
              style={{position:'absolute', top:15, right:15, background:'transparent', border:'none', color:'white', fontSize:'1.2rem', cursor:'pointer'}}
            >
              <FaTimes/>
            </button>
            
            <h2 style={{marginTop:0, marginBottom:'20px', color:'white', borderBottom:'1px solid #334155', paddingBottom:'10px'}}>
              <FaPlus/> Registrar Nuevo Hospital
            </h2>
            
            <form onSubmit={handleCreateHospital} className="compact-form" style={{flexDirection:'column'}}>
              <div className="form-group">
                <label style={{color:'#94a3b8', fontSize:'0.9rem'}}>Nombre del Hospital</label>
                <input 
                  type="text" required placeholder="Ej. Hospital Central Sur"
                  value={newHospital.nombre}
                  onChange={e => setNewHospital({...newHospital, nombre: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label style={{color:'#94a3b8', fontSize:'0.9rem'}}>Tipo de Unidad</label>
                <select 
                  value={newHospital.tipo}
                  onChange={e => setNewHospital({...newHospital, tipo: e.target.value})}
                >
                  <option>General</option>
                  <option>Especialidad</option>
                  <option>Materno-Infantil</option>
                  <option>Traumatología</option>
                  <option>Clínica Rural</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{color:'#94a3b8', fontSize:'0.9rem'}}>Dirección</label>
                <input 
                  type="text" placeholder="Calle, Número, Colonia"
                  value={newHospital.direccion}
                  onChange={e => setNewHospital({...newHospital, direccion: e.target.value})}
                />
              </div>

              <div style={{display:'flex', gap:'10px'}}>
                <div className="form-group">
                  <label style={{color:'#94a3b8', fontSize:'0.9rem'}}>Ciudad</label>
                  <input 
                    type="text" placeholder="Ej. Monterrey"
                    value={newHospital.ciudad}
                    onChange={e => setNewHospital({...newHospital, ciudad: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label style={{color:'#94a3b8', fontSize:'0.9rem'}}>Teléfono</label>
                  <input 
                    type="text" placeholder="55-0000-0000"
                    value={newHospital.telefono}
                    onChange={e => setNewHospital({...newHospital, telefono: e.target.value})}
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{marginTop:'15px', width:'100%', padding:'12px'}}>
                Guardar Hospital
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- TARJETAS DE ESTADÍSTICAS --- */}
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