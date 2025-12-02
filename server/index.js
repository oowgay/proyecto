const express = require("express");

const mysql = require("mysql2");

const cors = require("cors");

const jwt = require("jsonwebtoken");

const bcrypt = require("bcryptjs");

const app = express();

const PORT = 3001;

const SECRET_KEY = "esta_es_mi_clave_secreta_12345"; // Tu clave secreta

// --- MIDDLEWARES ---

app.use(cors());

app.use(express.json());

// 1. CONEXIÓN A LA BASE DE DATOS

const db = mysql.createConnection({
  host: "localhost",

  user: "root",

  password: "", // Contraseña de XAMPP (vacía por defecto)

  database: "hospicount_db",
});

db.connect((err) => {
  if (err) {
    console.error("❌ Error conectando a la Base de Datos:", err);

    return;
  }

  console.log("✅ Conexión exitosa a la base de datos hospicount_db");
});

// --- SEGURIDAD: Verificar Token (Middleware) ---

const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  const token = authHeader && authHeader.split(" ")[1];

  if (!token)
    return res.status(401).json({ message: "Token no proporcionado" });

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err)
      return res.status(403).json({ message: "Token inválido o expirado" });

    req.user = user;

    next();
  });
};

// ==========================================

//              RUTAS DEL SISTEMA

// ==========================================

// Ruta de Prueba

app.get("/", (req, res) => {
  res.send("Servidor HospiCount v3.0 funcionando 🚀");
});

// 2. LOGIN (Genera token con datos del hospital)

// server/index.js - Ruta /api/login (VERSION FINAL SEGURA)

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  // 1. Buscamos el usuario

  const sql = "SELECT * FROM usuarios_sistema WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length === 0)
      return res
        .status(401)
        .json({ message: "Usuario o contraseña incorrectos." });

    const user = results[0];

    // 2. Comparamos la contraseña (¡AQUÍ NECESITA EL HASH CORRECTO!)

    // Reemplazamos el bypass por la comparación segura.

    const validPassword = await bcrypt
      .compare(password, user.password)
      .catch(() => false);

    if (!validPassword) {
      return res
        .status(401)
        .json({ message: "Usuario o contraseña incorrectos." });
    }

    // 3. Generamos el token (con datos del hospital para la consulta en red)

    const token = jwt.sign(
      {
        id: user.id,

        role: user.role,

        hospital_id: user.hospital_id,
      },

      SECRET_KEY,

      { expiresIn: "24h" }
    );

    res.json({
      token,
      user: { nombre: user.nombre_completo, role: user.role },
    });
  });
});

// server/index.js - Rutas para AGREGAR y ELIMINAR Áreas Críticas

// POST 7. AGREGAR ÁREA (Solo permite agregar al hospital del usuario)

app.post("/api/areas-criticas", verifyToken, (req, res) => {
  const { nombre_area, tipo_area } = req.body;

  const hospital_id = req.user.hospital_id; // Obtenemos el hospital_id del token

  console.log("DEBUG: hospital_id del usuario =", hospital_id);

  if (!nombre_area || !tipo_area || !hospital_id) {
    return res.status(400).json({ message: "Faltan campos obligatorios." });
  }

  // El área se crea como 'disponible' (1) por defecto.

  const sql =
    "INSERT INTO areas_criticas (nombre_area, tipo_area, hospital_id, disponible) VALUES (?, ?, ?, 1)";

  db.query(sql, [nombre_area, tipo_area, hospital_id], (err, result) => {
    if (err) {
      console.error(err);

      return res
        .status(500)
        .json({ error: "Error al insertar la nueva área." });
    }

    // Devolvemos el ID y el objeto creado para actualizar el frontend

    res.status(201).json({
      id: result.insertId,
      nombre_area,
      tipo_area,
      hospital_id,
      disponible: 1,
    });
  });
});

// DELETE 8. ELIMINAR ÁREA (Solo permite eliminar del hospital del usuario)

app.delete("/api/areas-criticas/:id", verifyToken, (req, res) => {
  const { id } = req.params;

  const hospital_id = req.user.hospital_id; // Obtenemos el hospital_id del token

  if (!hospital_id) {
    return res
      .status(403)
      .json({ message: "No se pudo verificar la autorización del hospital." });
  }

  // Eliminamos el área SOLO si pertenece al hospital del usuario autenticado

  const sql = "DELETE FROM areas_criticas WHERE id = ? AND hospital_id = ?";

  db.query(sql, [id, hospital_id], (err, result) => {
    if (err)
      return res.status(500).json({ error: "Error al eliminar el área." });

    if (result.affectedRows === 0) {
      // Esto significa que el área no existe o no pertenece a este hospital

      return res.status(404).json({
        message: "Área no encontrada o no pertenece a este hospital.",
      });
    }

    res.json({ message: "Área eliminada exitosamente.", id });
  });
});

// 3. DASHBOARD (Estadísticas Generales)

app.get("/api/dashboard/stats", verifyToken, (req, res) => {
  const queries = {
    areasDisponibles:
      "SELECT COUNT(*) as count FROM areas_criticas WHERE disponible = 1",

    areasOcupadas:
      "SELECT COUNT(*) as count FROM areas_criticas WHERE disponible = 0",

    equiposMantenimiento:
      "SELECT COUNT(*) as count FROM inventario_equipo WHERE disponible = 0",

    totalHospitales: "SELECT COUNT(*) as count FROM red_hospitalaria",
  };

  db.query(queries.areasDisponibles, (err, r1) => {
    if (err) return res.status(500).json(err);

    db.query(queries.areasOcupadas, (err, r2) => {
      db.query(queries.equiposMantenimiento, (err, r3) => {
        db.query(queries.totalHospitales, (err, r4) => {
          res.json({
            areasDisponibles: r1[0].count,

            areasOcupadas: r2[0].count,

            equiposMantenimiento: r3[0].count,

            totalHospitales: r4[0].count,
          });
        });
      });
    });
  });
});

// 4. ÁREAS CRÍTICAS (Consulta Local)

// --- BLOQUE CORREGIDO PARA ÁREAS CRÍTICAS (Pegar en server/index.js) ---

// 4. ÁREAS CRÍTICAS (Consulta Local - Muestra todas las de tu hospital)
app.get("/api/areas-criticas", verifyToken, (req, res) => {
  // Filtramos por el hospital del usuario para "Gestión Local"
  const sql = `
    SELECT a.*, h.nombre_hospital 
    FROM areas_criticas a
    JOIN red_hospitalaria h ON a.hospital_id = h.id
    WHERE a.hospital_id = ?
  `;
  db.query(sql, [req.user.hospital_id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST: AGREGAR ÁREA (Con selector de hospital opcional)
app.post("/api/areas-criticas", verifyToken, (req, res) => {
  const { nombre_area, tipo_area, hospital_id } = req.body;

  // Usamos el hospital elegido O el del usuario logueado
  const target_hospital = hospital_id || req.user.hospital_id;

  if (!nombre_area || !tipo_area) {
    return res.status(400).json({ message: "Faltan campos obligatorios." });
  }

  const sql =
    "INSERT INTO areas_criticas (nombre_area, tipo_area, hospital_id, disponible) VALUES (?, ?, ?, 1)";

  db.query(sql, [nombre_area, tipo_area, target_hospital], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      id: result.insertId,
      nombre_area,
      tipo_area,
      hospital_id: target_hospital,
      disponible: 1,
      message: "Área creada exitosamente.",
    });
  });
});

// DELETE: ELIMINAR ÁREA
app.delete("/api/areas-criticas/:id", verifyToken, (req, res) => {
  const { id } = req.params;
  // Solo permite borrar si el área pertenece a tu hospital
  const sql = "DELETE FROM areas_criticas WHERE id = ? AND hospital_id = ?";

  db.query(sql, [id, req.user.hospital_id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.affectedRows === 0) {
      return res
        .status(403)
        .json({
          message:
            "No se puede borrar: El área no existe o no pertenece a tu hospital.",
        });
    }

    res.json({ message: "Área eliminada exitosamente.", id });
  });
});

// PUT: TOGGLE ESTADO (Ocupar/Liberar)
app.put("/api/areas-criticas/:id/toggle", verifyToken, (req, res) => {
  const { id } = req.params;

  // 1. Verificamos pertenencia antes de modificar
  const selectSql =
    "SELECT disponible FROM areas_criticas WHERE id = ? AND hospital_id = ?";

  db.query(selectSql, [id, req.user.hospital_id], (err, results) => {
    if (err || results.length === 0) {
      return res
        .status(403)
        .json({ message: "No tienes permiso para modificar esta área." });
    }

    const nuevoEstado = results[0].disponible ? 0 : 1;

    // 2. Actualizamos
    const updateSql =
      "UPDATE areas_criticas SET disponible = ?, ultima_actualizacion = CURRENT_TIMESTAMP() WHERE id = ?";

    db.query(updateSql, [nuevoEstado, id], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Estado actualizado", nuevoEstado });
    });
  });
});

// 5. INVENTARIO (Equipos Médicos)

app.get("/api/inventario", verifyToken, (req, res) => {
  const sql = `

    SELECT i.*, c.nombre_categoria, h.nombre_hospital

    FROM inventario_equipo i

    JOIN categorias_equipo c ON i.categoria_id = c.id

    JOIN red_hospitalaria h ON i.hospital_id = h.id

  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json(results);
  });
});

// 6. CONSULTA MULTI-HOSPITAL (Busca en TODA la red)

app.get("/api/red/consulta", verifyToken, (req, res) => {
  const { tipo_area } = req.query; // Ej: ?tipo_area=Quirófano

  // Recuperamos el ID del hospital del usuario que está haciendo la consulta

  const user_hospital_id = req.user.hospital_id;

  if (!user_hospital_id) {
    return res.status(400).json({
      message: "Error de autenticación: No se identificó su hospital.",
    });
  }

  // A. Encontramos la red a la que pertenece este usuario

  const redSql = "SELECT red_salud FROM red_hospitalaria WHERE id = ?";

  db.query(redSql, [user_hospital_id], (err, redResults) => {
    if (err || redResults.length === 0) {
      return res
        .status(500)
        .json({ message: "Error al identificar su red hospitalaria." });
    }

    const mi_red = redResults[0].red_salud;

    // B. Buscamos áreas disponibles SOLO en hospitales de ESA MISMA RED (excluyendo el propio)

    const consultaSql = `

      SELECT

        a.nombre_area,

        a.tipo_area,

        h.nombre_hospital,

        h.ciudad,

        a.ultima_actualizacion

      FROM

        areas_criticas a

      JOIN

        red_hospitalaria h ON a.hospital_id = h.id

      WHERE

        a.disponible = 1             -- Solo lo que esté libre

        AND a.tipo_area = ?          -- Del tipo que pidió el usuario

        AND h.red_salud = ?          -- En mi misma red

        AND h.id <> ?                -- Que no sea mi propio hospital

      ORDER BY

        h.nombre_hospital, a.ultima_actualizacion DESC;

    `;

    db.query(
      consultaSql,
      [tipo_area, mi_red, user_hospital_id],
      (err, results) => {
        if (err) return res.status(500).json({ error: err.message });

        res.json(results);
      }
    );
  });
});

// --- INICIAR SERVIDOR ---

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});

// server/index.js - Rutas ADICIONALES para INVENTARIO DE EQUIPOS

// server/index.js - RUTAS NUEVAS PARA EL DASHBOARD INTERACTIVO

// A. Obtener lista de hospitales en la misma red (Para el selector)
app.get("/api/network/hospitals", verifyToken, (req, res) => {
  const user_hospital_id = req.user.hospital_id;

  // 1. Averiguamos la red del usuario
  const redSql = "SELECT red_salud FROM red_hospitalaria WHERE id = ?";

  db.query(redSql, [user_hospital_id], (err, redResults) => {
    if (err || redResults.length === 0)
      return res.status(500).json({ error: "Error buscando red." });

    const mi_red = redResults[0].red_salud;

    // 2. Buscamos todos los hospitales de esa red
    const listSql =
      "SELECT id, nombre_hospital, ciudad FROM red_hospitalaria WHERE red_salud = ? ORDER BY nombre_hospital";

    db.query(listSql, [mi_red], (err, hospitals) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(hospitals);
    });
  });
});

// B. Obtener estadísticas DETALLADAS de un hospital específico (ID)
app.get("/api/dashboard/hospital/:id/stats", verifyToken, (req, res) => {
  const target_hospital_id = req.params.id;

  const sql = `
        SELECT 
            -- Áreas Críticas
            SUM(CASE WHEN a.hospital_id = ? AND a.disponible = 1 THEN 1 ELSE 0 END) AS areasDisp,
            SUM(CASE WHEN a.hospital_id = ? AND a.disponible = 0 THEN 1 ELSE 0 END) AS areasOcup,
            
            -- Inventario de Equipos (Nueva métrica)
            (SELECT COUNT(*) FROM inventario_equipo WHERE hospital_id = ? AND disponible = 1) AS equiposDisp,
            (SELECT COUNT(*) FROM inventario_equipo WHERE hospital_id = ? AND disponible = 0) AS equiposMaint
        FROM areas_criticas a;
    `;

  // Pasamos el ID 4 veces (2 para áreas, 2 para subconsultas de equipos si fuera necesario,
  // pero aquí simplifiqué la query principal, así que pasamos el ID para cada placeholder ?)
  db.query(
    sql,
    [
      target_hospital_id,
      target_hospital_id,
      target_hospital_id,
      target_hospital_id,
    ],
    (err, results) => {
      if (err) {
        console.error(err);
        return res
          .status(500)
          .json({ error: "Error calculando estadísticas." });
      }
      const data = results[0];
      res.json({
        areasDisp: data.areasDisp || 0,
        areasOcup: data.areasOcup || 0,
        equiposDisp: data.equiposDisp || 0,
        equiposMaint: data.equiposMaint || 0,
      });
    }
  );
});

// RUTA 9: Obtener Categorías para el Formulario de Creación

app.get("/api/categorias", verifyToken, (req, res) => {
  const sql =
    "SELECT id, nombre_categoria FROM categorias_equipo ORDER BY nombre_categoria";

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json(results);
  });
});

// RUTA 10: CREAR Equipo (POST)

app.post("/api/inventario", verifyToken, (req, res) => {
  const { nombre_equipo, modelo, categoria_id } = req.body;

  const hospital_id = req.user.hospital_id; // Obtenido del token

  if (!nombre_equipo || !modelo || !categoria_id || !hospital_id) {
    return res
      .status(400)
      .json({ message: "Faltan campos obligatorios para crear el equipo." });
  }

  // Por defecto, se crea como 'disponible' (1)

  const sql =
    "INSERT INTO inventario_equipo (nombre_equipo, modelo, categoria_id, disponible, hospital_id) VALUES (?, ?, ?, 1, ?)";

  db.query(
    sql,
    [nombre_equipo, modelo, categoria_id, hospital_id],
    (err, result) => {
      if (err) {
        console.error(err);

        return res
          .status(500)
          .json({ error: "Error al insertar el nuevo equipo." });
      }

      res.status(201).json({
        id: result.insertId,
        nombre_equipo,
        modelo,
        categoria_id,
        disponible: 1,
        hospital_id,
      });
    }
  );
});

// RUTA 11: ELIMINAR Equipo (DELETE)

app.delete("/api/inventario/:id", verifyToken, (req, res) => {
  const { id } = req.params;

  const hospital_id = req.user.hospital_id; // Obtenido del token

  // Eliminamos SOLO si pertenece al hospital del usuario

  const sql = "DELETE FROM inventario_equipo WHERE id = ? AND hospital_id = ?";

  db.query(sql, [id, hospital_id], (err, result) => {
    if (err)
      return res.status(500).json({ error: "Error al eliminar el equipo." });

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Equipo no encontrado o no pertenece a este hospital.",
      });
    }

    res.json({ message: "Equipo eliminado exitosamente.", id });
  });
});

// RUTA 12: TOGGLE Estado (PUT - Disponible/En Mantenimiento)

app.put("/api/inventario/:id/toggle", verifyToken, (req, res) => {
  const { id } = req.params;

  // Obtenemos el estado actual del equipo (y verificamos su pertenencia al hospital del usuario)

  const selectSql =
    "SELECT disponible FROM inventario_equipo WHERE id = ? AND hospital_id = ?";

  db.query(selectSql, [id, req.user.hospital_id], (err, results) => {
    if (err || results.length === 0) {
      return res
        .status(404)
        .json({ message: "Equipo no encontrado o sin permisos." });
    }

    const nuevoEstado = results[0].disponible ? 0 : 1; // 1 -> Disponible, 0 -> No Disponible

    // Actualizamos el estado y la hora de actualización

    const updateSql =
      "UPDATE inventario_equipo SET disponible = ? WHERE id = ?";

    db.query(updateSql, [nuevoEstado, id], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ message: "Estado actualizado", nuevoEstado });
    });
  });
});
