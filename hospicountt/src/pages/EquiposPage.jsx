import React, { useState, useEffect } from 'react';
import '../styles/EquiposPage.css'; 
import { fetchWithAuth } from '../utils/api';
import { FaPlus, FaTrashAlt, FaTools, FaStethoscope, FaFilter, FaHospital } from 'react-icons/fa';

function EquiposPage() {
  const [equipos, setEquipos] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [filterHospitalId, setFilterHospitalId] = useState('');
  
  const [newEquipo, setNewEquipo] = useState({ 
    nombre: '', 
    modelo: '', 
    hospital_id: '' 
  });

  useEffect(() => {
    const init = async () => {
      try {
        const list = await fetchWithAuth('http://localhost:3001/api/hospitales');
        setHospitals(list);
        if (list.length > 0) {
          setNewEquipo(prev => ({ ...prev, hospital_id: list[0].id }));
        }
      } catch (e) { console.error(e); }
    };
    init();
  }, []);

  const loadEquipos = async () => {
    const query = filterHospitalId ? `?hospital_id=${filterHospitalId}` : '';
    try {
      const data = await fetchWithAuth(`http://localhost:3001/api/inventario${query}`);
      setEquipos(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { loadEquipos(); }, [filterHospitalId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await fetchWithAuth('http://localhost:3001/api/inventario', { 
        method: 'POST', 
        body: JSON.stringify(newEquipo) 
      });
      alert("¡Equipo registrado!");
      setNewEquipo(prev => ({ ...prev, nombre: '', modelo: '' }));
      loadEquipos();
    } catch (error) { alert("Error: " + error.message); }
  };

  const handleEstado = async (equipo) => {
    const nuevoEstado = equipo.estado === 'Funcional' ? 'En Mantenimiento' : 'Funcional';
    await fetchWithAuth(`http://localhost:3001/api/inventario/${equipo.id}`, { method: 'PUT', body: JSON.stringify({ estado: nuevoEstado }) });
    loadEquipos();
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Eliminar?")) {
      await fetchWithAuth(`http://localhost:3001/api/inventario/${id}`, { method: 'DELETE' });
      loadEquipos();
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Inventario Médico</h1>
        <div className="filter-box">
          <label><FaFilter/> Ver:</label>
          <select value={filterHospitalId} onChange={e => setFilterHospitalId(e.target.value)}>
            <option value="">-- Todos los Hospitales --</option>
            {hospitals.map(h => <option key={h.id} value={h.id}>{h.nombre}</option>)}
          </select>
        </div>
      </div>

      <div className="glass-panel form-section">
        <h3><FaPlus/> Registrar Equipo</h3>
        <form onSubmit={handleCreate} className="compact-form">
          <div className="form-group">
            <select 
              value={newEquipo.hospital_id} 
              onChange={e => setNewEquipo({...newEquipo, hospital_id: e.target.value})}
              required
              title="¿En qué hospital?"
            >
              {hospitals.map(h => <option key={h.id} value={h.id}>{h.nombre}</option>)}
            </select>
          </div>
          <div className="form-group grow">
            <input type="text" placeholder="Nombre (ej. Ventilador)" value={newEquipo.nombre} onChange={e => setNewEquipo({...newEquipo, nombre: e.target.value})} required />
          </div>
          <div className="form-group">
            <input type="text" placeholder="Modelo" value={newEquipo.modelo} onChange={e => setNewEquipo({...newEquipo, modelo: e.target.value})} required />
          </div>
          <button type="submit" className="btn-primary">Registrar</button>
        </form>
      </div>

      <div className="table-container">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Equipo</th>
              <th>Modelo</th>
              <th>Hospital</th> {/* Nueva Columna */}
              <th>Estado</th>
              <th className="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {equipos.map((eq) => (
              <tr key={eq.id}>
                <td className="fw-bold text-light"><FaStethoscope className="icon-subtle"/> {eq.nombre}</td>
                <td>{eq.modelo}</td>
                <td className="highlight-text"><FaHospital className="icon-tiny"/> {eq.hospital_nombre}</td>
                <td><span className={`badge ${eq.estado === 'Funcional' ? 'badge-success' : 'badge-warning'}`}>{eq.estado}</span></td>
                <td className="text-right">
                  <button className="btn-icon btn-refresh" onClick={() => handleEstado(eq)}><FaTools /></button>
                  <button className="btn-icon btn-danger" onClick={() => handleDelete(eq.id)}><FaTrashAlt /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EquiposPage;