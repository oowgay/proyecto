// src/utils/api.js
export const fetchWithAuth = async (url, options = {}) => {
  // 1. Recuperamos el token guardado en el Login
  const token = localStorage.getItem('token');

  // 2. Preparamos las cabeceras (headers)
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers, // Mantenemos otras cabeceras si existen
  };

  // 3. Si hay token, lo agregamos como "Bearer <token>"
  // (Esto es lo que espera el código del servidor que te di)
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // 4. Hacemos la petición real
  const response = await fetch(url, {
    ...options,
    headers,
  });

  // 5. Si la respuesta no es OK (ej. 401, 403, 500), lanzamos un error
  // Esto es lo que hace saltar el "catch" en tus páginas
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
  }

  // 6. Si todo bien, devolvemos los datos
  return response.json();
};