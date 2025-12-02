// server/middleware/auth.js
const jwt = require('jsonwebtoken');

// Esta es la misma clave secreta que pusimos en index.js
const TU_PALABRA_SECRETA = 'esta_es_mi_clave_secreta_12345'; 

const auth = (req, res, next) => {
  // 1. Buscamos el token en los "encabezados" (headers) de la petición
  // El frontend lo enviará en un header llamado 'Authorization'
  const tokenHeader = req.header('Authorization');

  // 2. Si no viene el header, lo rechazamos
  if (!tokenHeader) {
    return res.status(401).json({ message: 'No hay token, permiso denegado.' });
  }

  // 3. Si hay un header, intentamos verificar el token
  try {
    // El token viene con "Bearer " al inicio (Ej: "Bearer eyJhbG...").
    // Tenemos que quitarle "Bearer " para quedarnos solo con el token.
    const token = tokenHeader.split(' ')[1]; // [0] es "Bearer", [1] es el token

    // Verificamos si el token es válido usando nuestra palabra secreta
    const payload = jwt.verify(token, TU_PALABRA_SECRETA);

    // 4. Si es válido, guardamos los datos del usuario (payload) en el objeto 'req'
    // para que las siguientes rutas lo puedan usar.
    req.user = payload;

    // ¡Le damos permiso de pasar! 'next()' le dice "continúa a la ruta"
    next(); 

  } catch (error) {
    // Si jwt.verify falla (token expirado, firma incorrecta), entra aquí
    res.status(401).json({ message: 'Token no es válido.' });
  }
};

module.exports = auth;