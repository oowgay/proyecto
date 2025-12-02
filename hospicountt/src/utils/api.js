// src/utils/api.js - ACTUALIZACIÓN FINAL CON MANEJO DE ERROR 403

// Esta es nuestra nueva función "fetch" con superpoderes
export const fetchWithAuth = async (url, options = {}) => { 
  // 1. Obtenemos el token que guardamos en el bolsillo (localStorage)
  const token = localStorage.getItem('token');

  // 2. Preparamos los "encabezados" (headers)
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers, 
  };

  // 3. Si tenemos un token, lo añadimos al encabezado 'Authorization'
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // 4. Hacemos la petición 'fetch'
  const response = await fetch(url, { ...options, headers });

  // 5. 🛑 MANEJO CRÍTICO DE ERRORES 🛑
  // Si el guardia nos rechaza (401: Inválido, 403: Sin Permisos/Token Incompleto)
  if (response.status === 401 || response.status === 403) { // <-- ¡AÑADIDO 403!
    // Borramos TODA la sesión y recargamos, forzando un nuevo login
    localStorage.clear(); 
    window.location.href = '/';
    throw new Error(`Sesión expirada o sin permisos. Código: ${response.status}`);
  }

  // 6. Si todo sale bien, devolvemos los datos
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error en la petición a la API: ${response.status} - ${errorText || 'Error desconocido'}`);
  }

  return response.json();
};