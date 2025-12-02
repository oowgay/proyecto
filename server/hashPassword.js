// server/hashPassword.js
const bcrypt = require('bcryptjs');

const hashPassword = async () => {
  // ---- ¡IMPORTANTE! ----
  // Escribe la contraseña que QUIERES USAR para tu login
  const tuContrasena = '1234'; 
  // --------------------

  const salt = await bcrypt.genSalt(10); // Genera "sal" (complejidad)
  const hashedPassword = await bcrypt.hash(tuContrasena, salt);

  console.log('¡Tu contraseña hasheada es:');
  console.log(hashedPassword);
};

hashPassword();