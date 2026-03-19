import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './paginas/Login'; // Importas tu archivo de la carpeta paginas
import Principal from './paginas/Principal';
import Tareas from './paginas/Tareas'; // Ruta del archivo Tareas.js
import 'bootstrap-icons/font/bootstrap-icons.css';
import Usuarios from './paginas/Usuarios';
import UsuariosEliminados from './paginas/UsuariosEliminados';
import Auditoria from './paginas/Auditoria';



function App() {
  return (
    <Router>
      <Routes>
        {/* Aquí definimos la ruta general para que se vea el Login */}
        <Route path="/" element={<Login />} />
        
        {/* Ruta para después del login (El panel principal o archivo Principal.js*/}
        <Route path="/principal" element={<Principal />} />

{/* Ruta para después del login (El panel principal o archivo Tareas.js*/}
        <Route path="/tasks" element={<Tareas />} />

        <Route path="/usuarios" element={<Usuarios />} />

        <Route path="/eliminados" element={<UsuariosEliminados />} />

        <Route path="/auditoria" element={<Auditoria />} />

      </Routes>
    </Router>
  );
}

export default App;
