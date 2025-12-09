const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 3001;
const SECRET_KEY = "secreto_hospicount"; 

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "", // Tu contraseña
  database: "hospicount_db"
});

db.connect(err => {
  if (err) console.error("❌ Error DB:", err);
  else console.log("✅ Conectado a hospicount_db");
});

const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(403).json({ message: "Token requerido" });

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.status(401).json({ message: "Token inválido" });
    req.user = user;
    next();
  });
};

// --- AUTENTICACIÓN ---
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const sql = "SELECT * FROM usuarios WHERE email = ? AND password = ?";
  db.query(sql, [email, password], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.length > 0) {
      const user = result[0];
      const token = jwt.sign({ id: user.id, rol: user.rol, hospital_id: user.hospital_id }, SECRET_KEY, { expiresIn: "24h" });
      res.json({ token, user });
    } else {
      res.status(401).json({ message: "Credenciales incorrectas" });
    }
  });
});

app.post("/api/register", verifyToken, (req, res) => {
  if (req.user.rol !== 'admin') return res.status(403).json({ message: "Solo admin" });
  const { nombre, email, password, rol } = req.body;
  const sql = "INSERT INTO usuarios (nombre, email, password, rol, hospital_id) VALUES (?, ?, ?, ?, ?)";
  db.query(sql, [nombre, email, password, rol, req.user.hospital_id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Usuario creado" });
  });
});

app.get("/api/usuarios", verifyToken, (req, res) => {
  db.query("SELECT id, nombre, email, rol FROM usuarios WHERE hospital_id = ?", [req.user.hospital_id], (err, result) => {
    if (err) res.status(500).send(err); else res.json(result);
  });
});

// --- HOSPITALES ---
app.get("/api/hospitales", verifyToken, (req, res) => {
  db.query("SELECT * FROM hospitales", (err, result) => {
    if (err) res.status(500).send(err); else res.json(result);
  });
});

app.post("/api/hospitales", verifyToken, (req, res) => {
  if (req.user.rol !== 'admin') return res.status(403).json({ message: "Requiere rol de Administrador" });
  
  // Recibimos todos los datos nuevos
  const { nombre, direccion, ciudad, telefono, tipo } = req.body;
  
  const sql = "INSERT INTO hospitales (nombre, direccion, ciudad, telefono, tipo) VALUES (?, ?, ?, ?, ?)";
  
  db.query(sql, [nombre, direccion, ciudad, telefono, tipo], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Error al crear hospital");
    }
    res.json({ message: "Hospital creado exitosamente", id: result.insertId });
  });
});



app.delete("/api/hospitales/:id", verifyToken, (req, res) => {
  if (req.user.rol !== 'admin') return res.status(403).json({ message: "Solo admin" });
  db.query("DELETE FROM hospitales WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Hospital eliminado" });
  });
});

// Helper para filtros
const getTargetHospital = (req) => req.query.hospital_id || req.user.hospital_id;

// ==========================================
// 2. ÁREAS CRÍTICAS (Modificado para visualizar y asignar)
// ==========================================
app.get("/api/areas", verifyToken, (req, res) => {
  const hospital_id = req.query.hospital_id;
  
  // ¡AQUÍ ESTÁ LA MAGIA! Hacemos JOIN para traer el nombre del hospital
  let sql = `
    SELECT a.*, h.nombre AS hospital_nombre 
    FROM areas_criticas a
    JOIN hospitales h ON a.hospital_id = h.id
  `;
  
  const params = [];
  if (hospital_id) {
    sql += " WHERE a.hospital_id = ?";
    params.push(hospital_id);
  }
  sql += " ORDER BY a.id DESC";

  db.query(sql, params, (err, result) => {
    if (err) res.status(500).send(err); else res.json(result);
  });
});

app.post("/api/areas", verifyToken, (req, res) => {
  const { nombre, tipo, hospital_id } = req.body;
  // Usamos el hospital elegido O el del usuario si no elige nada
  const target = hospital_id || req.user.hospital_id;
  
  db.query("INSERT INTO areas_criticas (nombre, tipo, hospital_id) VALUES (?, ?, ?)", 
    [nombre, tipo, target], (err, result) => {
    if (err) res.status(500).send(err); else res.json({ message: "Creado", id: result.insertId });
  });
});

app.put("/api/areas/:id", verifyToken, (req, res) => {
  const { estado, disponible } = req.body;
  db.query("UPDATE areas_criticas SET estado = ?, disponible = ? WHERE id = ?", [estado, disponible, req.params.id], (err) => {
    if (err) res.status(500).send(err); else res.json({ message: "Actualizado" });
  });
});

app.delete("/api/areas/:id", verifyToken, (req, res) => {
  db.query("DELETE FROM areas_criticas WHERE id = ?", [req.params.id], (err) => {
    if (err) res.status(500).send(err); else res.json({ message: "Eliminado" });
  });
});

// ==========================================
// 3. INVENTARIO (Modificado para visualizar y asignar)
// ==========================================
app.get("/api/inventario", verifyToken, (req, res) => {
  const hospital_id = req.query.hospital_id;
  
  // ¡AQUÍ ESTÁ LA MAGIA! Hacemos JOIN para traer el nombre del hospital
  let sql = `
    SELECT i.*, h.nombre AS hospital_nombre 
    FROM inventario i
    JOIN hospitales h ON i.hospital_id = h.id
  `;
  const params = [];
  if (hospital_id) {
    sql += " WHERE i.hospital_id = ?";
    params.push(hospital_id);
  }
  sql += " ORDER BY i.id DESC";

  db.query(sql, params, (err, result) => {
    if (err) res.status(500).send(err); else res.json(result);
  });
});

app.post("/api/inventario", verifyToken, (req, res) => {
  const { nombre, modelo, hospital_id } = req.body;
  const target = hospital_id || req.user.hospital_id;

  db.query("INSERT INTO inventario (nombre, modelo, hospital_id) VALUES (?, ?, ?)", 
    [nombre, modelo, target], (err, result) => {
    if (err) res.status(500).send(err); else res.json({ message: "Agregado", id: result.insertId });
  });
});

app.put("/api/inventario/:id", verifyToken, (req, res) => {
  const { estado } = req.body;
  db.query("UPDATE inventario SET estado = ? WHERE id = ?", [estado, req.params.id], (err) => {
    if (err) res.status(500).send(err); else res.json({ message: "Actualizado" });
  });
});

app.delete("/api/inventario/:id", verifyToken, (req, res) => {
  db.query("DELETE FROM inventario WHERE id = ?", [req.params.id], (err) => {
    if (err) res.status(500).send(err); else res.json({ message: "Eliminado" });
  });
});

// --- DASHBOARD ---
app.get("/api/dashboard", verifyToken, (req, res) => {
  const hospital_id = getTargetHospital(req);
  const qAreas = "SELECT estado, COUNT(*) as count FROM areas_criticas WHERE hospital_id = ? GROUP BY estado";
  const qEquipos = "SELECT estado, COUNT(*) as count FROM inventario WHERE hospital_id = ? GROUP BY estado";
  const qHospital = "SELECT nombre FROM hospitales WHERE id = ?";

  db.query(qAreas, [hospital_id], (err, resAreas) => {
    if (err) return res.status(500).send(err);
    db.query(qEquipos, [hospital_id], (err, resEquipos) => {
      if (err) return res.status(500).send(err);
      db.query(qHospital, [hospital_id], (err, resHosp) => {
        if (err) return res.status(500).send(err);
        const stats = {
          hospital: resHosp[0]?.nombre || 'Seleccione un Hospital',
          areasDisponibles: resAreas.find(r => r.estado === 'Disponible')?.count || 0,
          areasOcupadas: resAreas.find(r => r.estado === 'Ocupado')?.count || 0,
          equiposFuncionales: resEquipos.find(r => r.estado === 'Funcional')?.count || 0,
          equiposMantenimiento: resEquipos.find(r => r.estado === 'En Mantenimiento')?.count || 0,
        };
        res.json(stats);
      });
    });
  });
});

app.listen(PORT, () => console.log(`🚀 Servidor en http://localhost:${PORT}`));