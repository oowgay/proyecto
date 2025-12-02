// src/pages/EquiposPage.jsx - GESTIÓN COMPLETA (CRUD Local)

import React, { useState, useEffect } from 'react';
import '../styles/EquiposPage.css'; 
import { fetchWithAuth } from '../utils/api';
import { FaPlus, FaTrashAlt, FaTools, FaCheck } from 'react-icons/fa'; 

function EquiposPage() {
  
  const [equipos, setEquipos] = useState([]);
  const [categorias, setCategorias] = useState([]); // Nuevo estado para categorías
  const [loading, setLoading] = useState(false);

  // --- ESTADOS DEL MODAL Y FORMULARIO ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState(null); // 'toggle', 'delete', o 'add'
  const [equipoToProcess, setEquipoToProcess] = useState(null);  
  
  // Estado para el formulario de agregar
  const [newEquipoName, setNewEquipoName] = useState('');
  const [newEquipoModelo, setNewEquipoModelo] = useState('');
  // Usamos el ID de la categoría, por eso debe ser 'null' o un valor válido
  const [newEquipoCategoriaId, setNewEquipoCategoriaId] = useState(''); 
  // --------------------------------------

  // FUNCIÓN CENTRAL: Recarga todos los datos de equipos
  const fetchEquipos = async () => {
    setLoading(true);
    try {
      // Endpoint: GET /api/inventario - trae equipos con JOIN a categorías
      const data = await fetchWithAuth('http://localhost:3001/api/inventario');
      setEquipos(data);
    } catch (error) {
      console.error("Error al obtener el inventario:", error);
    } finally {
      setLoading(false);
    }
  };

  // Carga inicial de equipos y categorías
  useEffect(() => {
    fetchEquipos();
    
    // Cargar categorías para el dropdown
    const fetchCategorias = async () => {
      try {
        const data = await fetchWithAuth('http://localhost:3001/api/categorias');
        setCategorias(data);
        if (data.length > 0) {
             setNewEquipoCategoriaId(data[0].id); // Selecciona la primera categoría por defecto
        }
      } catch (error) {
        console.error("Error al cargar categorías:", error);
      }
    };
    fetchCategorias();
  }, []); 

  // --- Manejo de Modales ---
  const openToggleModal = (equipo) => {
    setModalMode('toggle');
    setEquipoToProcess(equipo);
    setIsModalOpen(true);
  };
  
  const openDeleteModal = (equipo) => {
    setModalMode('delete');
    setEquipoToProcess(equipo);
    setIsModalOpen(true);
  };

  const openAddFormModal = () => {
    setModalMode('add');
    setNewEquipoName('');
    setNewEquipoModelo('');
    setIsModalOpen(true);
  };
  
  const closeModal = () => {
    setIsModalOpen(false);
    setEquipoToProcess(null);
    setModalMode(null);
  };

  // --- Lógica de Conexión a API ---

  // 1. ELIMINAR EQUIPO
  const handleDeleteEquipo = async () => {
    if (!equipoToProcess) return;

    try {
      await fetchWithAuth(`http://localhost:3001/api/inventario/${equipoToProcess.id}`, {
        method: 'DELETE',
      });
      
      await fetchEquipos(); // Recarga confiable
      alert(`Equipo ${equipoToProcess.nombre_equipo} eliminado.`);
    } catch (error) {
      console.error("Error eliminando equipo:", error);
      alert('Error al eliminar el equipo. Verifique permisos.'); 
    } finally {
      closeModal();
    }
  };

  // 2. CAMBIAR ESTADO (TOGGLE)
  const handleToggleStatus = async () => {
    if (!equipoToProcess) return;

    try {
      await fetchWithAuth(`http://localhost:3001/api/inventario/${equipoToProcess.id}/toggle`, {
        method: 'PUT',
      });
      
      await fetchEquipos(); // Recarga confiable

    } catch (error) {
      console.error("Error actualizando estado:", error);
      alert('Error al cambiar el estado. Verifique permisos.');
    } finally {
      closeModal();
    }
  };
  
  // 3. CREAR EQUIPO
  const handleCreateEquipo = async (e) => {
    e.preventDefault();
    if (!newEquipoName || !newEquipoModelo || !newEquipoCategoriaId) return;
    
    try {
      await fetchWithAuth('http://localhost:3001/api/inventario', {
        method: 'POST',
        body: JSON.stringify({ 
            nombre_equipo: newEquipoName, 
            modelo: newEquipoModelo, 
            categoria_id: newEquipoCategoriaId 
        }),
      });
      
      await fetchEquipos(); // Recarga confiable
      alert(`Equipo ${newEquipoName} creado exitosamente!`);

    } catch (error) {
      console.error("Error creando equipo:", error);
      alert('Error al crear el equipo. Revise la consola.');
    } finally {
      closeModal();
    }
  };


  // --- Funciones de Estilo ---
  const getStatusClass = (isDisponible) => {
    // Definimos los colores para 1=Disponible y 0=Mantenimiento/Ocupado
    return isDisponible ? 'status-disponible' : 'status-en-mantenimiento';
  };

  const getStatusText = (isDisponible) => {
    return isDisponible ? 'Disponible' : 'En Mantenimiento'; 
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleString();
  };

  // --- Renderizado del Modal ---
  const renderModal = () => {
    if (!isModalOpen) return null;

    // Modal de Añadir Equipo
    if (modalMode === 'add') {
      return (
        <div className="modal-backdrop">
          <div className="modal-content">
            <h3>Añadir Nuevo Equipo</h3>
            <form onSubmit={handleCreateEquipo}>
              <div className="input-group">
                <label>Nombre:</label>
                <input type="text" value={newEquipoName} onChange={(e) => setNewEquipoName(e.target.value)} required/>
              </div>
              <div className="input-group">
                <label>Modelo:</label>
                <input type="text" value={newEquipoModelo} onChange={(e) => setNewEquipoModelo(e.target.value)} required/>
              </div>
              <div className="input-group">
                <label>Categoría:</label>
                <select value={newEquipoCategoriaId} onChange={(e) => setNewEquipoCategoriaId(e.target.value)} required>
                  {categorias.map(cat => (
                    // Asegúrate de que el valor sea el ID (INT)
                    <option key={cat.id} value={cat.id}>{cat.nombre_categoria}</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button className="btn-accion btn-ocupar" onClick={closeModal} type="button">Cancelar</button>
                <button className="btn-accion btn-liberar" type="submit"><FaPlus /> Crear Equipo</button>
              </div>
            </form>
          </div>
        </div>
      );
    } 
    
    // Modal de Toggle Estado
    if (modalMode === 'toggle' && equipoToProcess) {
        const estadoAccion = equipoToProcess.disponible ? 'Mantenimiento' : 'Disponible';
        return (
            <div className="modal-backdrop">
                <div className="modal-content">
                    <h3>Confirmar Cambio de Estado</h3>
                    <p>¿Está seguro de marcar el equipo **{equipoToProcess.nombre_equipo}** como **{estadoAccion}**?</p>
                    <div className="modal-actions">
                        <button className="btn-accion btn-ocupar" onClick={closeModal}>Cancelar</button>
                        <button className={`btn-accion ${equipoToProcess.disponible ? 'btn-mantenimiento' : 'btn-liberar'}`} 
                            onClick={handleToggleStatus}>
                            {equipoToProcess.disponible ? <FaTools /> : <FaCheck />} Confirmar
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    
    // Modal de Eliminar
    if (modalMode === 'delete' && equipoToProcess) {
        return (
            <div className="modal-backdrop">
                <div className="modal-content modal-delete">
                    <h3>⚠️ Confirmar Eliminación</h3>
                    <p>Esta acción es **permanente**. ¿Desea eliminar el equipo **{equipoToProcess.nombre_equipo}**?</p>
                    <div className="modal-actions">
                        <button className="btn-accion btn-liberar" onClick={closeModal}>Cancelar</button>
                        <button className="btn-accion btn-delete" onClick={handleDeleteEquipo}>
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
    <div className="equipos-page">
      <h1>Inventario de Equipos Médicos</h1>

      {renderModal()} 

      <div className="local-management-header">
        <h2>Equipos Locales ({equipos.length})</h2>
        <button className="btn-accion btn-add-new" onClick={openAddFormModal}>
            <FaPlus /> Añadir Nuevo Equipo
        </button>
      </div>
      
      {loading && <p>Cargando inventario...</p>}

      <table className="equipos-table">
        <thead>
          <tr>
            <th>Nombre Equipo</th>
            <th>Modelo</th> 
            <th>Categoría</th> 
            <th>Hospital</th>
            <th>Estado</th>
            <th>Actualización</th>
            <th>Acciones</th>
          </tr>
        </thead>
        
        <tbody>
          {equipos.map((equipo) => (
            <tr key={equipo.id}>
              <td><strong>{equipo.nombre_equipo}</strong></td>
              <td>{equipo.modelo}</td>
              <td>{equipo.nombre_categoria}</td> {/* Nombre de la categoría vía JOIN */}
              <td>{equipo.nombre_hospital}</td>
              <td>
                <span className={`status ${getStatusClass(equipo.disponible)}`}>
                  {getStatusText(equipo.disponible)}
                </span>
              </td>
              <td>{formatDate(equipo.ultima_actualizacion)}</td> 
              <td className="action-cell">
                <button 
                  className={`btn-accion btn-toggle ${equipo.disponible ? 'btn-mantenimiento' : 'btn-liberar'}`}
                  onClick={() => openToggleModal(equipo)}
                >
                  {equipo.disponible ? 'Marcar Mantenimiento' : 'Marcar Disponible'}
                </button>
                <button 
                    className="btn-accion btn-delete-icon" 
                    onClick={() => openDeleteModal(equipo)}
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

export default EquiposPage;