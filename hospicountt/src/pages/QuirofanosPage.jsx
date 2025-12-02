// src/pages/QuirofanosPage.jsx - GESTIÓN COMPLETA (CRUD Local)

import React, { useState, useEffect } from 'react';
import '../styles/QuirofanosPage.css'; 
import { fetchWithAuth } from '../utils/api';
import { FaSearch, FaPlus, FaTrashAlt } from 'react-icons/fa'; 

// Opciones de búsqueda y creación (Asegúrate de que coincidan con la DB)
const TIPOS_AREA = ['Quirófano', 'UCI', 'Sala de Choque', 'Cama']; 

function QuirofanosPage() { 
  
  const [areas, setAreas] = useState([]); 
  const [consultaResultados, setConsultaResultados] = useState(null); 
  const [searchTipoArea, setSearchTipoArea] = useState(TIPOS_AREA[0]);
  const [loading, setLoading] = useState(false);

  // --- ESTADOS DEL MODAL Y FORMULARIO ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null); // 'toggle', 'delete', o 'add'
  const [areaToProcess, setAreaToProcess] = useState(null); 
  const [areaNewStatus, setAreaNewStatus] = useState(null); 
  
  // Estado para el formulario de agregar
  const [newAreaName, setNewAreaName] = useState('');
  const [newAreaType, setNewAreaType] = useState(TIPOS_AREA[0]);
  // --------------------------------------

  // FUNCIÓN DE RECARGA DE DATOS DESDE LA DB (El corazón de la solución de visibilidad)
  const fetchAreasLocales = async () => {
    try {
      // Pide los datos al Backend
      const response = await fetchWithAuth('http://localhost:3001/api/areas-criticas');
      setAreas(response);
    } catch (error) {
      console.error("Error cargando áreas locales:", error);
    }
  };

  useEffect(() => {
    fetchAreasLocales();
  }, []);

  // --- Lógica de Manejo de Modales (General) ---

  const openToggleModal = (area) => {
    setModalMode('toggle');
    setAreaToProcess(area);
    setAreaNewStatus(area.disponible ? 'Ocupado' : 'Disponible');
    setIsModalOpen(true);
  };
  
  const openDeleteModal = (area) => {
    setModalMode('delete');
    setAreaToProcess(area);
    setIsModalOpen(true);
  };

  const openAddFormModal = () => {
    setModalMode('add');
    setNewAreaName('');
    setNewAreaType(TIPOS_AREA[0]);
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setAreaToProcess(null);
    setModalMode(null);
  };


  // --- Lógica de Conexión a API ---
  
  // 1. ELIMINAR ÁREA (Llama a recarga)
  const handleDeleteArea = async () => {
    if (!areaToProcess) return;

    try {
      // Endpoint: DELETE /api/areas-criticas/:id
      await fetchWithAuth(`http://localhost:3001/api/areas-criticas/${areaToProcess.id}`, {
        method: 'DELETE',
      });
      
      // 🔄 RECARGA CONFIABLE: Llama a la DB para obtener la lista actualizada
      await fetchAreasLocales(); 
      alert(`Área ${areaToProcess.nombre_area} eliminada exitosamente.`);
    } catch (error) {
      console.error("Error eliminando área:", error);
      alert('Error al eliminar el área. Verifique permisos.'); 
    } finally {
      closeModal();
    }
  };

  // 2. CAMBIAR ESTADO (TOGGLE) (Llama a recarga)
  const handleToggleStatus = async () => {
    if (!areaToProcess) return;

    try {
      // Endpoint: PUT /api/areas-criticas/:id/toggle
      await fetchWithAuth(`http://localhost:3001/api/areas-criticas/${areaToProcess.id}/toggle`, {
        method: 'PUT',
      });
      
      // 🔄 RECARGA CONFIABLE
      await fetchAreasLocales();

    } catch (error) {
      console.error("Error actualizando estado:", error);
      alert('Error al cambiar el estado. Verifique permisos.');
    } finally {
      closeModal();
    }
  };
  
  // 3. CREAR ÁREA (Llama a recarga)
  const handleCreateArea = async (e) => {
    e.preventDefault();
    if (!newAreaName || !newAreaType) return;
    
    try {
      // Endpoint: POST /api/areas-criticas
      await fetchWithAuth('http://localhost:3001/api/areas-criticas', {
        method: 'POST',
        body: JSON.stringify({ nombre_area: newAreaName, tipo_area: newAreaType }),
      });
      
      // 🔄 RECARGA CONFIABLE: El área debe aparecer ahora.
      await fetchAreasLocales();
      alert(`Área ${newAreaName} creada exitosamente!`);

    } catch (error) {
      console.error("Error creando área:", error);
      alert('Error al crear el área. Verifique permisos o revise la consola.');
    } finally {
      closeModal();
    }
  };

  const handleSearchRed = async (e) => {
    e.preventDefault();
    setLoading(true);
    setConsultaResultados(null);

    try {
      const data = await fetchWithAuth(`http://localhost:3001/api/red/consulta?tipo_area=${searchTipoArea}`);
      setConsultaResultados(data);
    } catch (error) {
      console.error("Error en la consulta de red:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleString();
  };


  // --- Renderizado del Modal según el Modo (Incluye formulario y confirmaciones) ---
  const renderModal = () => {
    if (!isModalOpen) return null;

    if (modalMode === 'add') {
      return (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Añadir Nueva Área Crítica</h3>
            <form onSubmit={handleCreateArea}>
              <div className="input-group">
                <label>Nombre del Área:</label>
                <input
                  type="text"
                  value={newAreaName}
                  onChange={(e) => setNewAreaName(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <label>Tipo de Área:</label>
                <select 
                  value={newAreaType} 
                  onChange={(e) => setNewAreaType(e.target.value)}
                >
                  {TIPOS_AREA.map(tipo => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button className="btn-accion btn-ocupar" onClick={closeModal} type="button">
                  Cancelar
                </button>
                <button className="btn-accion btn-liberar" type="submit">
                  <FaPlus /> Crear Área
                </button>
              </div>
            </form>
          </div>
        </div>
      );
    } 
    
    if (modalMode === 'toggle' && areaToProcess) {
      // Modal de Confirmación para Toggle
      return (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Confirmar Cambio de Estado</h3>
            <p>¿Está seguro de cambiar el estado del área **{areaToProcess.nombre_area}** a **{areaNewStatus}**?</p>
            <div className="modal-actions">
              <button className="btn-accion btn-ocupar" onClick={closeModal}>
                Cancelar
              </button>
              <button className="btn-accion btn-liberar" onClick={handleToggleStatus}>
                Confirmar {areaNewStatus}
              </button>
            </div>
          </div>
        </div>
      );
    }
    
    if (modalMode === 'delete' && areaToProcess) {
      // Modal de Confirmación para Eliminar
      return (
        <div className="modal-backdrop">
          <div className="modal-content modal-delete">
            <h3>⚠️ Confirmar Eliminación</h3>
            <p>Esta acción es **permanente**. ¿Desea eliminar el área **{areaToProcess.nombre_area}**?</p>
            <div className="modal-actions">
              <button className="btn-accion btn-liberar" onClick={closeModal}>
                Cancelar
              </button>
              <button className="btn-accion btn-delete" onClick={handleDeleteArea}>
                <FaTrashAlt /> Confirmar Eliminación
              </button>
            </div>
          </div>
        </div>
      );
    }
    
    return null;
  };


  return (
    <div className="quirofanos-page">
      <h1>Gestión de Áreas Críticas</h1>

      {renderModal()} 

      {/* --- BLOQUE DE CONSULTA MULTI-HOSPITAL --- */}
      <section className="search-section">
        <h2>Consulta en Red 🌐</h2>
        <form onSubmit={handleSearchRed} className="search-form">
          <label htmlFor="searchArea">Buscar Área Disponible en la Red:</label>
          <select 
            id="searchArea" 
            value={searchTipoArea} 
            onChange={(e) => setSearchTipoArea(e.target.value)}
          >
            {TIPOS_AREA.map(tipo => (
              <option key={tipo} value={tipo}>{tipo}</option>
            ))}
          </select>
          <button type="submit" className="btn-accion btn-liberar" disabled={loading}>
            {loading ? 'Buscando...' : <><FaSearch /> Buscar Alternativas</>}
          </button>
        </form>

        {consultaResultados && (
          <div className="resultados-red">
            <h3>{`Resultados para ${searchTipoArea}: ${consultaResultados.length} encontrados`}</h3>
            
            {consultaResultados.length === 0 ? (
              <p className="status status-ocupado">No se encontraron áreas disponibles en la red de hospitales.</p>
            ) : (
              <table className="equipos-table"> 
                <thead>
                  <tr>
                    <th>Hospital</th>
                    <th>Área Encontrada</th>
                    <th>Ciudad</th>
                    <th>Actualización</th>
                  </tr>
                </thead>
                <tbody>
                  {consultaResultados.map((res, index) => (
                    <tr key={index}>
                      <td><strong>{res.nombre_hospital}</strong></td>
                      <td>{res.nombre_area} ({res.tipo_area})</td>
                      <td>{res.ciudad}</td>
                      <td>{formatDate(res.ultima_actualizacion)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>

      <hr style={{ margin: '40px 0' }}/> 

      {/* --- BLOQUE DE GESTIÓN LOCAL (Tabla con botones de Añadir/Eliminar) --- */}
      <div className="local-management-header">
        <h2>Gestión Local de Áreas</h2>
        <button className="btn-accion btn-add-new" onClick={openAddFormModal}>
            <FaPlus /> Añadir Nueva Área
        </button>
      </div>

      <table className="quirofanos-table">
        <thead>
          <tr>
            <th>Nombre Área</th>
            <th>Tipo</th> 
            <th>Estado</th>
            <th>Última Actualización</th> 
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {areas.map((area) => (
            <tr key={area.id}> 
              <td><strong>{area.nombre_area}</strong></td>
              <td>{area.tipo_area}</td>
              <td>
                <span className={`status ${area.disponible ? 'status-disponible' : 'status-ocupado'}`}>
                  {area.disponible ? 'Disponible' : 'Ocupado'}
                </span>
              </td>
              <td>{formatDate(area.ultima_actualizacion)}</td> 
              <td className="action-cell">
                <button 
                  className={`btn-accion btn-toggle ${area.disponible ? 'btn-ocupar' : 'btn-liberar'}`}
                  onClick={() => openToggleModal(area)} 
                >
                  {area.disponible ? 'Marcar Ocupado' : 'Marcar Disponible'}
                </button>
                <button 
                    className="btn-accion btn-delete-icon" 
                    onClick={() => openDeleteModal(area)}
                >
                    <FaTrashAlt /> 
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default QuirofanosPage;