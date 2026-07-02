import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <div className="sidebar">
      <h3 className="sidebar-brand">NEXUS</h3>
      <ul>
        <li className={location.pathname === '/inicio' ? 'active' : ''} onClick={() => navigate('/inicio')}>Inicio</li>
        <li className={location.pathname === '/pacientes' ? 'active' : ''} onClick={() => navigate('/pacientes')}>Pacientes</li>
        <li className={location.pathname === '/turnos' ? 'active' : ''} onClick={() => navigate('/turnos')}>Turnos</li>
        {/* TODO: Destruir sesión al hacer logout */}
        <li className="logout-btn" onClick={() => navigate('/')}>Cerrar Sesión</li>
      </ul>
    </div>
  );
}

function Login() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:3001/api/login', { usuario, password });
      if (res.data.success) navigate('/inicio');
    } catch (err) { alert('Error de credenciales. Verificar la DB.'); }
  };
  
  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="brand-title">NEXUS MEDICAL</h2>
        <p className="login-subtitle">Acceso al Sistema de Gestión</p>
        <form onSubmit={handleLogin}>
          <input type="text" placeholder="Usuario o DNI" value={usuario} onChange={(e) => setUsuario(e.target.value)} required />
          <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="btn-primary">Iniciar Sesión</button>
        </form>
      </div>
    </div>
  );
}

function Inicio() {
  const [metricas, setMetricas] = useState({ totalPacientes: 0, turnosHoy: 0, medicosActivos: 0 });

  useEffect(() => {
    const cargarMetricas = async () => {
      try {
        const resPacientes = await axios.get('http://localhost:3001/api/pacientes');
        const resTurnos = await axios.get('http://localhost:3001/api/turnos');
        
        const pacientesCount = resPacientes.data.length;
        
        const fechaActual = new Date().toISOString().split('T')[0];
        const turnosHoyCount = resTurnos.data.filter(t => t.fecha === fechaActual).length;
        
        const medicosUnicos = new Set(resTurnos.data.map(t => t.medico));
        
        setMetricas({
          totalPacientes: pacientesCount,
          turnosHoy: turnosHoyCount,
          medicosActivos: medicosUnicos.size
        });
      } catch (error) {
        console.error("Error al sincronizar métricas:", error);
      }
    };
    cargarMetricas();
  }, []);

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="content">
        <div className="welcome-banner">
          <h2>Panel de Control Operativo</h2>
          <p>Bienvenido al entorno de trabajo de Nexus Medical. Métricas actualizadas en tiempo real.</p>
        </div>
        
        <div className="stats-grid">
          <div className="stat-card">
            <h4>Total Pacientes Registrados</h4>
            <p className="stat-number">{metricas.totalPacientes}</p>
            <span className="stat-trend neutral">En base de datos</span>
          </div>
          <div className="stat-card">
            <h4>Turnos para Hoy</h4>
            <p className="stat-number">{metricas.turnosHoy}</p>
            <span className="stat-trend positive">Agenda del día</span>
          </div>
          <div className="stat-card">
            <h4>Médicos Operativos</h4>
            <p className="stat-number text-success">{metricas.medicosActivos}</p>
            <span className="stat-trend neutral">Con turnos asignados</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Pacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [formData, setFormData] = useState({ nombre: '', dni: '', telefono: '', historial: '' });
  const [editId, setEditId] = useState(null);

  const fetchPacientes = () => axios.get('http://localhost:3001/api/pacientes').then(res => setPacientes(res.data));
  useEffect(() => { fetchPacientes(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) { 
      await axios.put(`http://localhost:3001/api/pacientes/${editId}`, formData); 
      setEditId(null); 
    } else { 
      await axios.post('http://localhost:3001/api/pacientes', formData); 
    }
    setFormData({ nombre: '', dni: '', telefono: '', historial: '' }); 
    fetchPacientes();
  };
  
  const handleEdit = (p) => { setFormData(p); setEditId(p.id); };
  const handleDelete = async (id) => { 
    if(window.confirm('Aviso: Esta acción es irreversible. ¿Eliminar registro?')) { 
      await axios.delete(`http://localhost:3001/api/pacientes/${id}`); 
      fetchPacientes(); 
    } 
  };

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="content">
        <div className="header">
          <h2 className="section-title">Directorio de Pacientes</h2>
        </div>
        <div className="form-card shadow-sm">
          <h3 className="form-title">{editId ? 'Modificar Registro' : 'Alta de Nuevo Paciente'}</h3>
          <form onSubmit={handleSubmit} className="data-form">
            <input type="text" name="nombre" placeholder="Nombre completo" value={formData.nombre} onChange={handleChange} required />
            <input type="text" name="dni" placeholder="DNI" value={formData.dni} onChange={handleChange} required />
            <input type="text" name="telefono" placeholder="Teléfono" value={formData.telefono} onChange={handleChange} required />
            <input type="text" name="historial" placeholder="Historial Médico / Notas" value={formData.historial} onChange={handleChange} required />
            <div className="form-actions">
              <button type="submit" className="btn-success">{editId ? 'Actualizar Datos' : 'Registrar Paciente'}</button>
              {editId && <button type="button" className="btn-danger outline" onClick={() => {setEditId(null); setFormData({nombre:'', dni:'', telefono:'', historial:''})}}>Cancelar</button>}
            </div>
          </form>
        </div>
        <div className="table-card shadow-sm">
          <table>
            <thead><tr><th>Paciente</th><th>DNI</th><th>Contacto</th><th>Historial Clínico</th><th className="text-center">Acciones</th></tr></thead>
            <tbody>
              {pacientes.map((p) => (
                <tr key={p.id}>
                  <td className="fw-bold">{p.nombre}</td><td>{p.dni}</td><td>{p.telefono}</td><td>{p.historial}</td>
                  <td className="text-center">
                    <button className="btn-warning btn-sm" onClick={() => handleEdit(p)}>Editar</button>
                    <button className="btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Borrar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Turnos() {
  const [turnos, setTurnos] = useState([]);
  const [listaPacientes, setListaPacientes] = useState([]);
  const [formData, setFormData] = useState({ fecha: '', hora: '', medico: '', paciente: '' });
  const [editId, setEditId] = useState(null);

  const fetchDatos = async () => {
    const resTurnos = await axios.get('http://localhost:3001/api/turnos');
    const resPacientes = await axios.get('http://localhost:3001/api/pacientes');
    setTurnos(resTurnos.data);
    setListaPacientes(resPacientes.data);
  };

  useEffect(() => { fetchDatos(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId) { 
      await axios.put(`http://localhost:3001/api/turnos/${editId}`, formData); 
      setEditId(null); 
    } else { 
      await axios.post('http://localhost:3001/api/turnos', formData); 
    }
    setFormData({ fecha: '', hora: '', medico: '', paciente: '' }); 
    fetchDatos();
  };
  
  const handleEdit = (t) => { setFormData(t); setEditId(t.id); };
  const handleDelete = async (id) => { 
    if(window.confirm('¿Liberar este turno de la agenda?')) { 
      await axios.delete(`http://localhost:3001/api/turnos/${id}`); 
      fetchDatos(); 
    } 
  };

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="content">
        <div className="header">
          <h2 className="section-title">Agenda de Turnos</h2>
        </div>
        <div className="form-card shadow-sm">
          <h3 className="form-title">{editId ? 'Reasignar Turno' : 'Agendar Nuevo Turno'}</h3>
          <form onSubmit={handleSubmit} className="data-form">
            <input type="date" name="fecha" value={formData.fecha} onChange={handleChange} required />
            <input type="time" name="hora" value={formData.hora} onChange={handleChange} required />
            <input type="text" name="medico" placeholder="Profesional asignado" value={formData.medico} onChange={handleChange} required />
            
            <select name="paciente" value={formData.paciente} onChange={handleChange} required>
              <option value="" disabled>Seleccione un paciente...</option>
              {listaPacientes.map((p) => (
                <option key={p.id} value={p.nombre}>{p.nombre} (DNI: {p.dni})</option>
              ))}
            </select>

            <div className="form-actions">
              <button type="submit" className="btn-success">{editId ? 'Confirmar Cambio' : 'Agendar'}</button>
              {editId && <button type="button" className="btn-danger outline" onClick={() => {setEditId(null); setFormData({fecha:'', hora:'', medico:'', paciente:''})}}>Cancelar</button>}
            </div>
          </form>
        </div>
        <div className="table-card shadow-sm">
          <table>
            <thead><tr><th>Fecha</th><th>Hora</th><th>Profesional</th><th>Paciente</th><th className="text-center">Operaciones</th></tr></thead>
            <tbody>
              {turnos.map((t) => (
                <tr key={t.id}>
                  <td className="fw-bold">{t.fecha}</td><td>{t.hora}</td><td>{t.medico}</td><td>{t.paciente}</td>
                  <td className="text-center">
                    <button className="btn-warning btn-sm" onClick={() => handleEdit(t)}>Editar</button>
                    <button className="btn-danger btn-sm" onClick={() => handleDelete(t.id)}>Borrar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/pacientes" element={<Pacientes />} />
        <Route path="/turnos" element={<Turnos />} />
      </Routes>
    </Router>
  );
}

export default App;