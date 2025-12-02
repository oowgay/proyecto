import React, { useState, useEffect } from 'react';
import '../styles/QuirofanosPage.css'; 
import { fetchWithAuth } from '../utils/api';
import { FaPlus, FaTrashAlt, FaExchangeAlt, FaBed, FaFilter, FaHospital } from 'react-icons/fa';

function QuirofanosPage() {
  const [areas, setAreas] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [filterHospitalId, setFilterHospitalId] = useState('');
  
  const [newArea, setNewArea] = useState({ 
    nombre: '', 
    tipo: 'Quirófano',
    hospital_id: '' 
  });

  useEffect(() => {
    const init = async () => {
      try {
        const list = await fetchWithAuth('http://localhost:3001/api/hospitales');
        setHospitals(list);
        if (list.length > 0) {
          // Pre-seleccionar el primer hospital para crear, pero filtro vacío para ver todo
          setNewArea(prev => ({ ...prev, hospital_id: list[0].id }));
        }
      } catch (e) { console.error(e); }
    };
    init();
  }, []);

  const loadAreas = async () => {
    const query = filterHospitalId ? `?hospital_id=${filterHospitalId}` : '';
    try {
      const data = await fetchWithAuth(`http://localhost:3001/api/areas${query}`);
      setAreas(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { loadAreas(); }, [filterHospitalId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await fetchWithAuth('http://localhost:3001/api/areas', { 
        method: 'POST', 
        body: JSON.stringify(newArea) 
      });
      alert("¡Área creada exitosamente!");
      setNewArea(prev => ({ ...prev, nombre: '' }));
      loadAreas();
    } catch (error) { alert("Error: " + error.message); }
  };

  const handleToggle = async (area) => {
    await fetchWithAuth(`http://localhost:3001/api/areas/${area.id}`, {
      method: 'PUT',
      body: JSON.stringify({ estado: area.disponible ? 'Ocupado' : 'Disponible', disponible: area.disponible ? 0 : 1 })
    });
    loadAreas();
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Eliminar área?")) {
      await fetchWithAuth(`http://localhost:3001/api/areas/${id}`, { method: 'DELETE' });
      loadAreas();
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Gestión de Áreas</h1>
        <div className="filter-box">
          <label><FaFilter/> Ver:</label>
          <select value={filterHospitalId} onChange={e => setFilterHospitalId(e.target.value)}>
            <option value="">-- Todos los Hospitales --</option>
            {hospitals.map(h => <option key={h.id} value={h.id}>{h.nombre}</option>)}
          </select>
        </div>
      </div>

      <div className="glass-panel form-section">
        <h3><FaPlus/> Registrar Nueva Área</h3>
        <form onSubmit={handleCreate} className="compact-form">
          {/* SELECTOR DE HOSPITAL PARA ASIGNAR */}
          <div className="form-group">
            <select 
              value={newArea.hospital_id} 
              onChange={e => setNewArea({...newArea, hospital_id: e.target.value})}
              required
              title="Asignar a Hospital"
            >
              {hospitals.map(h => <option key={h.id} value={h.id}>{h.nombre}</option>)}
            </select>
          </div>
          
          <div className="form-group grow">
            <input type="text" placeholder="Nombre (ej. Quirófano 1)" value={newArea.nombre} onChange={e => setNewArea({...newArea, nombre: e.target.value})} required />
          </div>
          <div className="form-group">
            <select value={newArea.tipo} onChange={e => setNewArea({...newArea, tipo: e.target.value})}>
              <option>Quirófano</option><option>UCI</option><option>Recuperación</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">Agregar</button>
        </form>
      </div>

      <div className="table-container">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Área</th>
              <th>Tipo</th>
              <th>Hospital</th> {/* COLUMNA VISIBLE */}
              <th>Estado</th>
              <th className="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {areas.map((area) => (
              <tr key={area.id}>
                <td className="fw-bold text-light"><FaBed className="icon-subtle"/> {area.nombre}</td>
                <td>{area.tipo}</td>
                <td className="highlight-text"><FaHospital className="icon-tiny"/> {area.hospital_nombre}</td>
                <td><span className={`badge ${area.disponible ? 'badge-success' : 'badge-danger'}`}>{area.estado}</span></td>
                <td className="text-right">
                  <button className="btn-icon btn-refresh" onClick={() => handleToggle(area)}><FaExchangeAlt /></button>
                  <button className="btn-icon btn-danger" onClick={() => handleDelete(area.id)}><FaTrashAlt /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default QuirofanosPage;