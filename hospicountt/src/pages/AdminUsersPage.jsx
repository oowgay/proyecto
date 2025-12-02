import React, { useState, useEffect } from 'react';
import { fetchWithAuth } from '../utils/api';
import '../styles/App.css'; // Usamos estilos generales por ahora

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'medico'
  });

  // Cargar usuarios del hospital
  const loadUsers = async () => {
    try {
      const data = await fetchWithAuth('http://localhost:3001/api/usuarios');
      setUsers(data);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Crear nuevo usuario
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetchWithAuth('http://localhost:3001/api/register', {
        method: 'POST',
        body: JSON.stringify(newUser)
      });
      alert("Usuario creado exitosamente");
      setNewUser({ nombre: '', email: '', password: '', rol: 'medico' }); // Limpiar form
      loadUsers(); // Recargar lista
    } catch (error) {
      alert("Error al crear usuario: " + error.message);
    }
  };

  return (
    <div className="page-container" style={{ padding: '20px' }}>
      <h1>Panel de Administración</h1>
      <p>Gestión de personal del Hospital</p>

      {/* Formulario de Creación */}
      <div className="card" style={{ background: '#f8f9fa', padding: '20px', marginBottom: '30px', borderRadius: '8px' }}>
        <h3>Registrar Nuevo Personal</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '10px', maxWidth: '500px' }}>
          <input 
            type="text" placeholder="Nombre Completo" required 
            value={newUser.nombre}
            onChange={e => setNewUser({...newUser, nombre: e.target.value})}
          />
          <input 
            type="email" placeholder="Correo Electrónico" required 
            value={newUser.email}
            onChange={e => setNewUser({...newUser, email: e.target.value})}
          />
          <input 
            type="password" placeholder="Contraseña Temporal" required 
            value={newUser.password}
            onChange={e => setNewUser({...newUser, password: e.target.value})}
          />
          <select 
            value={newUser.rol}
            onChange={e => setNewUser({...newUser, rol: e.target.value})}
          >
            <option value="medico">Médico</option>
            <option value="enfermero">Enfermero</option>
            <option value="admin">Administrador</option>
          </select>
          <button type="submit" className="login-button">Crear Usuario</button>
        </form>
      </div>

      {/* Lista de Usuarios */}
      <h3>Personal Activo</h3>
      <table className="users-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#2C3E50', color: 'white' }}>
            <th style={{ padding: '10px' }}>Nombre</th>
            <th style={{ padding: '10px' }}>Email</th>
            <th style={{ padding: '10px' }}>Rol</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={{ padding: '10px' }}>{u.nombre}</td>
              <td style={{ padding: '10px' }}>{u.email}</td>
              <td style={{ padding: '10px' }}>
                <span style={{ 
                  padding: '4px 8px', 
                  borderRadius: '4px',
                  background: u.rol === 'admin' ? '#e74c3c' : '#3498db',
                  color: 'white',
                  fontSize: '0.8em'
                }}>
                  {u.rol.toUpperCase()}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminUsersPage;