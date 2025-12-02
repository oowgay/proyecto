// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/LoginPage.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(''); // Limpiamos cualquier error anterior

    // --- Inicio de la comunicación con el Backend ---
    try {
      // 1. Enviamos los datos al backend usando fetch
      const response = await fetch('http://localhost:3001/api/login', {
        method: 'POST', // Usamos el método POST
        headers: {
          'Content-Type': 'application/json', // Le decimos que enviaremos datos en formato JSON
        },
        body: JSON.stringify({ email, password }), // Convertimos nuestros datos a JSON
      });

      // 2. Leemos la respuesta del backend
      const data = await response.json();

      // 3. Verificamos si la respuesta fue exitosa (código 200)
      if (response.ok) {
        console.log('Inicio de sesión exitoso. Guardando token...');
        
        // --- ¡AQUÍ ESTÁ LA LÍNEA AÑADIDA! ---
        // Guardamos el token que nos envió el servidor en el localStorage
        localStorage.setItem('token', data.token);
        // ------------------------------------

        navigate('/app/dashboard'); // Si es exitoso, navegamos al dashboard
      } else {
        // Si el backend respondió con un error (ej. 401), mostramos el mensaje
        setError(data.message || 'Ocurrió un error.');
      }
    } catch (err) {
      // Si hay un error de red (ej. el backend no está corriendo), lo mostramos
      console.error('Error al conectar con el servidor:', err);
      setError('No se pudo conectar con el servidor. Intente más tarde.');
    }
    // --- Fin de la comunicación con el Backend ---
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>HospiCount</h2>
        <p>Gestión de Recursos Hospitalarios</p>
        <form onSubmit={handleSubmit}>
          {/* El resto del formulario JSX se queda igual */}
          <div className="input-group">
            <label htmlFor="email">Usuario o Correo Electrónico</label>
            <input
              type="email" id="email" name="email"
              value={email} onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password" id="password" name="password"
              value={password} onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p style={{ color: '#E74C3C', textAlign: 'center', marginTop: '10px' }}>{error}</p>}
          <button type="submit" className="login-button">Ingresar</button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;