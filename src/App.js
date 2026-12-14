import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './paginas/Login';
import Principal from './paginas/Principal';
import Tareas from './paginas/Tareas';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Usuarios from './paginas/Usuarios';
import UsuariosEliminados from './paginas/UsuariosEliminados';
import Auditoria from './paginas/Auditoria';
import PaginaNoEncontrada from './paginas/PaginaNoEncontrada';

const RutaProtegida = ({ children, soloAdmin = false }) => {
  const usuarioId = localStorage.getItem('usuario_id');
  const rol = (localStorage.getItem('rol') || localStorage.getItem('usuario_rol') || '').toUpperCase();
  const usuarioNombre = (
    localStorage.getItem('usuario_nombre') ||
    localStorage.getItem('usuario') ||
    ''
  ).toLowerCase().trim();

  // 1. Sin sesión iniciada -> Redirigir al Login
  if (!usuarioId) {
    return <Navigate to="/" replace />;
  }

  // 2. Ruta exclusiva de Admin -> Validar rol o username 'admin'
  if (soloAdmin) {
    const esAdmin = rol.includes('ADMIN') || usuarioNombre === 'admin';
    if (!esAdmin) {
      return <Navigate to="/principal" replace />;
    }
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/principal"
          element={
            <RutaProtegida>
              <Principal />
            </RutaProtegida>
          }
        />

        <Route
          path="/tasks"
          element={
            <RutaProtegida>
              <Tareas />
            </RutaProtegida>
          }
        />

        <Route
          path="/usuarios"
          element={
            <RutaProtegida soloAdmin={true}>
              <Usuarios />
            </RutaProtegida>
          }
        />

        <Route
          path="/eliminados"
          element={
            <RutaProtegida soloAdmin={true}>
              <UsuariosEliminados />
            </RutaProtegida>
          }
        />

        <Route
          path="/auditoria"
          element={
            <RutaProtegida soloAdmin={true}>
              <Auditoria />
            </RutaProtegida>
          }
        />

        <Route path="*" element={<PaginaNoEncontrada />} />
      </Routes>
    </Router>
  );
}

export default App;