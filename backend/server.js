const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database(':memory:');

db.serialize(() => {
  // Tabla Turnos
  db.run("CREATE TABLE turnos (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT, hora TEXT, medico TEXT, paciente TEXT)");
  db.run("INSERT INTO turnos (fecha, hora, medico, paciente) VALUES ('2026-07-09', '14:13', 'Raul Perez', 'Mabel Lucia')");
  
  // Nueva Tabla Pacientes
  db.run("CREATE TABLE pacientes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT, dni TEXT, telefono TEXT, historial TEXT)");
  db.run("INSERT INTO pacientes (nombre, dni, telefono, historial) VALUES ('Mabel Lucia', '11223344', '3512345678', 'Sin antecedentes graves.')");
});

// Login
app.post('/api/login', (req, res) => {
  const { usuario, password } = req.body;
  if (usuario === 'admin' && password === '1234') { res.json({ success: true, token: 'fake-jwt-token' }); } 
  else { res.status(401).json({ success: false, message: 'Credenciales inválidas' }); }
});

// --- CRUD TURNOS ---
app.get('/api/turnos', (req, res) => { db.all("SELECT * FROM turnos", [], (err, rows) => { res.json(rows); }); });
app.post('/api/turnos', (req, res) => {
  db.run("INSERT INTO turnos (fecha, hora, medico, paciente) VALUES (?, ?, ?, ?)", [req.body.fecha, req.body.hora, req.body.medico, req.body.paciente], function() { res.json({ id: this.lastID, ...req.body }); });
});
app.put('/api/turnos/:id', (req, res) => {
  db.run("UPDATE turnos SET fecha=?, hora=?, medico=?, paciente=? WHERE id=?", [req.body.fecha, req.body.hora, req.body.medico, req.body.paciente, req.params.id], () => { res.json({ success: true }); });
});
app.delete('/api/turnos/:id', (req, res) => { db.run("DELETE FROM turnos WHERE id=?", req.params.id, () => { res.json({ success: true }); }); });

// --- CRUD PACIENTES ---
app.get('/api/pacientes', (req, res) => { db.all("SELECT * FROM pacientes", [], (err, rows) => { res.json(rows); }); });
app.post('/api/pacientes', (req, res) => {
  db.run("INSERT INTO pacientes (nombre, dni, telefono, historial) VALUES (?, ?, ?, ?)", [req.body.nombre, req.body.dni, req.body.telefono, req.body.historial], function() { res.json({ id: this.lastID, ...req.body }); });
});
app.put('/api/pacientes/:id', (req, res) => {
  db.run("UPDATE pacientes SET nombre=?, dni=?, telefono=?, historial=? WHERE id=?", [req.body.nombre, req.body.dni, req.body.telefono, req.body.historial, req.params.id], () => { res.json({ success: true }); });
});
app.delete('/api/pacientes/:id', (req, res) => { db.run("DELETE FROM pacientes WHERE id=?", req.params.id, () => { res.json({ success: true }); }); });

const PORT = 3001;
app.listen(PORT, () => console.log(`Backend corriendo en http://localhost:${PORT}`));