/*import React, { useState, useEffect } from 'react';
import { Container, Table, Badge, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../servicios/api';

const UsuariosEliminados = () => {
    const navigate = useNavigate();
    const [eliminados, setEliminados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const usuarioLogueado = localStorage.getItem('usuario_nombre') || 'admin';

    useEffect(() => {
        cargarEliminados();
    }, []);

    const cargarEliminados = async () => {
        setCargando(true);
        try {
            // Traemos los registros (Spring Data REST)
            const res = await api.get('/usuarios-rest?size=100');
            if (res.data._embedded) {
                const nombreColeccion = Object.keys(res.data._embedded)[0];
                const lista = res.data._embedded[nombreColeccion];
                
                // Filtramos solo los que tienen estado 0
                const soloEliminados = lista
                    .filter(u => u.estado === 0)
                    .map(u => ({
                        idUsuario: u.id_usuarios || u.idUsuario || u._links.self.href.split('/').pop(),
                        usuario: u.usuario,
                        fechaEliminacion: u.fechaEliminacion,
                        estado: u.estado
                    }));
                
                setEliminados(soloEliminados);
            }
        } catch (error) {
            console.error("Error al cargar eliminados:", error);
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="bg-light min-vh-100">
            <Container className="mt-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h4 className="text-secondary">
                        <i className="bi bi-person-x-fill me-2"></i> Usuarios Eliminados
                    </h4>
                    <Button 
                        variant="secondary" 
                        size="sm" 
                        onClick={() => navigate('/principal')}
                    >
                        Volver
                    </Button>
                </div>

                <div className="card shadow-sm border-0">
                    <div className="card-body p-0">
                        <Table hover responsive className="mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Usuario</th>
                                    <th>Fecha de Eliminación</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cargando ? (
                                    <tr>
                                        <td colSpan="3" className="text-center py-4">
                                            <Spinner animation="border" size="sm" variant="secondary" />
                                        </td>
                                    </tr>
                                ) : eliminados.length > 0 ? (
                                    eliminados.map((u) => (
                                        <tr key={u.idUsuario}>
                                            <td className="fw-bold">{u.usuario}</td>
                                            <td>
                                                {u.fechaEliminacion 
                                                    ? new Date(u.fechaEliminacion).toLocaleString('es-PE', {
                                                        day: '2-digit', month: '2-digit', year: 'numeric',
                                                        hour: '2-digit', minute: '2-digit', second: '2-digit'
                                                    }) 
                                                    : 'N/A'}
                                            </td>
                                            <td>
                                                <Badge bg="danger">Eliminado</Badge>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="text-center py-4 text-muted">
                                            No hay usuarios en la papelera.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </div>
                </div>

                {/* Footer replicado del HTML 
                <footer className="pt-4 pb-4 mt-5 border-top">
                    <div className="text-center">
                        <h6 className="text-uppercase fw-bold mb-2 text-secondary" style={{ fontSize: '0.85rem' }}>
                            Sistema de Gestión de Tareas | Usuarios Eliminados
                        </h6>
                        <p className="small mb-2 text-muted">
                            <i className="bi bi-person-circle me-1"></i> Sesión: 
                            <span className="text-primary fw-semibold ms-1">{usuarioLogueado}</span>
                        </p>
                        <div className="d-flex justify-content-center gap-3 mt-2">
                            <small className="text-muted"><i className="bi bi-bootstrap text-primary"></i> Spring</small>
                            <small className="text-muted"><i className="bi bi-code-slash text-success"></i> React</small>
                            <small className="text-muted"><i className="bi bi-database-add text-info"></i> MySQL</small>
                        </div>
                        <p className="mt-3 mb-0" style={{ fontSize: '0.75rem', color: '#adb5bd' }}>
                            © 2026 Cibertec - Examen Capítulo 5
                        </p>
                    </div>
                </footer>
            </Container>
        </div>}
    );
};*/

/*export default UsuariosEliminados;* hace 8 meses*/
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    UserX,
    ArrowLeft,
    Search,
    X,
    UserCircle,
    Layers,
    Wind,
    Leaf,
    Database,
    Loader2,
    ChevronsLeft,
    ChevronLeft,
    ChevronRight,
    ChevronsRight
} from 'lucide-react';
import api from '../servicios/api';

const UsuariosEliminados = () => {
    const navigate = useNavigate();
    const [eliminados, setEliminados] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [busqueda, setBusqueda] = useState('');
    const [paginaActual, setPaginaActual] = useState(0);
    const elementosPorPagina = 8;

    const usuarioLogueado = localStorage.getItem('usuario_nombre') || 'admin';

    useEffect(() => {
        cargarEliminados();
    }, []);

    const cargarEliminados = async () => {
        setCargando(true);
        try {
            // Traemos los registros (Spring Data REST)
            const res = await api.get('/usuarios-rest?size=100');
            if (res.data._embedded) {
                const nombreColeccion = Object.keys(res.data._embedded)[0];
                const lista = res.data._embedded[nombreColeccion];

                // Filtramos solo los que tienen estado 0 (borrado lógico)
                const soloEliminados = lista
                    .filter(u => u.estado === 0)
                    .map(u => ({
                        idUsuario: u.id_usuarios || u.idUsuario || u._links.self.href.split('/').pop(),
                        usuario: u.usuario,
                        fechaEliminacion: u.fechaEliminacion,
                        estado: u.estado
                    }));

                setEliminados(soloEliminados);
                setPaginaActual(0);
            }
        } catch (error) {
            console.error("Error al cargar eliminados:", error);
        } finally {
            setCargando(false);
        }
    };

    // Filtrado por nombre de usuario y paginación
    const filtrados = eliminados.filter(u =>
        (u.usuario || '').toLowerCase().includes(busqueda.trim().toLowerCase())
    );

    const totalElementos = filtrados.length;
    const totalPaginas = Math.ceil(totalElementos / elementosPorPagina) || 1;
    const indiceInicio = paginaActual * elementosPorPagina;
    const eliminadosPaginados = filtrados.slice(indiceInicio, indiceInicio + elementosPorPagina);

    const handleBuscar = (e) => {
        setBusqueda(e.target.value);
        setPaginaActual(0);
    };

    return (
        <div className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#070b14] text-slate-100">
            {/* Resplandores ambientales coherentes con el sistema */}
            <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

            <div className="relative z-10">
                {/* Encabezado */}
                <header className="mb-8 py-4 bg-slate-900/65 backdrop-blur-xl border-b border-white/10">
                    <div className="max-w-5xl mx-auto px-4 flex flex-wrap justify-between items-center gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <div className="h-9 w-9 rounded-xl bg-rose-500/15 border border-rose-400/25 flex items-center justify-center text-rose-400">
                                <UserX className="w-5 h-5" />
                            </div>
                            <h4 className="text-lg sm:text-xl font-bold tracking-tight text-white m-0">
                                Usuarios Eliminados
                            </h4>
                            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/25">
                                {eliminados.length} en papelera
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => navigate('/principal')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-sm font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/15 transition cursor-pointer"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Volver
                        </button>
                    </div>
                </header>

                {/* Contenedor principal */}
                <main className="max-w-5xl mx-auto px-4">
                    <div className="rounded-2xl bg-slate-900/70 backdrop-blur-xl border border-white/10 shadow-lg p-5 sm:p-6">
                        {/* Barra superior con contexto de historial y buscador */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                            <div>
                                <p className="text-xs uppercase tracking-wider text-cyan-400 font-bold mb-0.5">
                                    Historial de Borrado Lógico (Estado = 0)
                                </p>
                                <p className="text-xs text-slate-400 m-0">
                                    Consulta de cuentas desactivadas. La reactivación se gestiona desde Gestión de Usuarios.
                                </p>
                            </div>

                            <div className="relative w-full sm:w-72">
                                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    value={busqueda}
                                    onChange={handleBuscar}
                                    placeholder="Buscar usuario..."
                                    className="w-full pl-9 pr-8 py-2 rounded-xl text-sm bg-slate-950/65 text-white placeholder-slate-500 border border-white/10 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20 transition"
                                />
                                {busqueda && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setBusqueda('');
                                            setPaginaActual(0);
                                        }}
                                        title="Limpiar búsqueda"
                                        className="text-slate-400 hover:text-white absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Tabla */}
                        <div className="overflow-x-auto rounded-xl border border-white/10">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-xs uppercase tracking-wider text-cyan-400 border-b border-white/10 bg-white/[0.03]">
                                        <th className="py-3.5 px-4">Usuario</th>
                                        <th className="py-3.5 px-4">Fecha de Eliminación</th>
                                        <th className="py-3.5 px-4">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-sm">
                                    {cargando ? (
                                        <tr>
                                            <td colSpan="3" className="text-center py-10 text-slate-400">
                                                <span className="inline-flex items-center gap-2">
                                                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                                                    Cargando usuarios eliminados...
                                                </span>
                                            </td>
                                        </tr>
                                    ) : eliminadosPaginados.length > 0 ? (
                                        eliminadosPaginados.map((u) => (
                                            <tr
                                                key={u.idUsuario}
                                                className="hover:bg-white/[0.03] transition"
                                            >
                                                <td className="py-3.5 px-4 font-bold text-white">
                                                    {u.usuario}
                                                </td>
                                                <td className="py-3.5 px-4 text-slate-300">
                                                    {u.fechaEliminacion
                                                        ? new Date(u.fechaEliminacion).toLocaleString('es-PE', {
                                                            day: '2-digit',
                                                            month: '2-digit',
                                                            year: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                            second: '2-digit'
                                                        })
                                                        : 'Sin registro de fecha'}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-500/15 text-rose-300 border border-rose-400/30">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                                                        Eliminado
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" className="text-center py-10 text-slate-400">
                                                {busqueda
                                                    ? `No se encontraron usuarios eliminados que coincidan con "${busqueda}".`
                                                    : 'No hay usuarios en la papelera.'}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Paginación inferior */}
                        {!cargando && totalElementos > 0 && (
                            <div className="flex flex-wrap justify-between items-center gap-3 mt-5 pt-4 border-t border-white/10">
                                <span className="text-xs text-slate-400">
                                    Mostrando {indiceInicio + 1} - {Math.min(indiceInicio + elementosPorPagina, totalElementos)} de {totalElementos} registros
                                    {busqueda ? ` (filtrados de ${eliminados.length})` : ''}
                                </span>

                                {totalPaginas > 1 && (
                                    <div className="inline-flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => setPaginaActual(0)}
                                            disabled={paginaActual === 0}
                                            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer"
                                            title="Primera página"
                                        >
                                            <ChevronsLeft className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaginaActual((prev) => Math.max(prev - 1, 0))}
                                            disabled={paginaActual === 0}
                                            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer"
                                            title="Anterior"
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                        </button>

                                        {[...Array(totalPaginas)].map((_, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => setPaginaActual(i)}
                                                className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                                                    i === paginaActual
                                                        ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white border-white/20'
                                                        : 'bg-white/5 text-slate-300 hover:bg-white/10 border-white/10'
                                                }`}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() => setPaginaActual((prev) => Math.min(prev + 1, totalPaginas - 1))}
                                            disabled={paginaActual === totalPaginas - 1}
                                            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer"
                                            title="Siguiente"
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaginaActual(totalPaginas - 1)}
                                            disabled={paginaActual === totalPaginas - 1}
                                            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer"
                                            title="Última página"
                                        >
                                            <ChevronsRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Footer actualizado */}
            <footer className="relative z-10 mt-14 py-6 bg-slate-950/75 backdrop-blur-xl border-t border-white/10 text-center">
                <div className="max-w-5xl mx-auto px-4">
                    <h6 className="text-xs font-bold uppercase tracking-widest text-slate-300 mb-2">
                        Sistema de Gestión de Tareas v2.0 | Usuarios Eliminados
                    </h6>

                    <p className="text-xs text-slate-400 mb-3 inline-flex items-center justify-center gap-1.5">
                        <UserCircle className="w-4 h-4 text-cyan-400" />
                        <span>Sesión:</span>
                        <span className="font-semibold text-cyan-300">
                            {usuarioLogueado}
                        </span>
                    </p>

                    <div className="flex flex-wrap justify-center items-center gap-3 my-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                            <Layers className="w-3.5 h-3.5 text-cyan-400" /> React
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                            <Wind className="w-3.5 h-3.5 text-sky-400" /> Tailwind CSS
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                            <Leaf className="w-3.5 h-3.5 text-emerald-400" /> Spring Boot
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                            <Database className="w-3.5 h-3.5 text-indigo-400" /> MySQL
                        </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-3 mb-0">
                        © 2026 Sistema de Gestión de Tareas v2.0 — Proyecto Full Stack
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default UsuariosEliminados;