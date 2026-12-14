import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ShieldCheck,
    Sun,
    Moon,
    Home,
    UserPlus,
    Pencil,
    Trash2,
    RotateCcw,
    ClipboardList,
    UserCircle,
    Layers,
    Wind,
    Leaf,
    Database,
    ChevronsLeft,
    ChevronLeft,
    ChevronRight,
    ChevronsRight,
    Loader2
} from 'lucide-react';
import api from '../servicios/api';
import Swal from 'sweetalert2';

const Usuarios = () => {
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);

    // Paginación: 5 elementos por página
    const [paginaActual, setPaginaActual] = useState(0);
    const elementosPorPagina = 5;

    // Modo Oscuro Glassmorphic por defecto en true
    const [darkMode, setDarkMode] = useState(true);

    // Formulario
    const [editando, setEditando] = useState(false);
    const [formData, setFormData] = useState({ idUsuario: '', usuario: '', contraseña: '' });

    const usuarioLogueado = localStorage.getItem('usuario_nombre');
    const esAdmin = usuarioLogueado === 'admin';

    useEffect(() => {
        if (usuarioLogueado && usuarioLogueado !== 'admin') {
            navigate('/principal');
            return;
        }
        cargarUsuarios();
    }, [usuarioLogueado, navigate]);

    const cargarUsuarios = async () => {
        setCargando(true);
        try {
            const res = await api.get('/usuarios?size=100');
            let lista = [];

            if (Array.isArray(res.data)) {
                lista = res.data;
            } else if (res.data.content && Array.isArray(res.data.content)) {
                lista = res.data.content;
            } else if (res.data._embedded) {
                const nombreColeccion = Object.keys(res.data._embedded)[0];
                lista = res.data._embedded[nombreColeccion];
            } else {
                lista = Object.values(res.data).find(val => Array.isArray(val)) || [];
            }

            setUsuarios(lista.map(u => ({
                idUsuario: u.id_usuarios || u.idUsuario || u.id,
                usuario: u.usuario,
                contraseña: u.contraseña,
                fechaCreacion: u.fechaCreacion,
                estado: u.estado !== undefined && u.estado !== null ? u.estado : 1
            })));
        } catch (error) {
            console.error("Error cargando usuarios:", error);
        } finally {
            setCargando(false);
        }
    };

    const handleToggleEstado = async (u) => {
        const nuevoEstado = u.estado === 1 ? 0 : 1;
        const textoAccion = nuevoEstado === 0 ? 'Desactivar' : 'Activar';

        const result = await Swal.fire({
            title: `¿${textoAccion} a ${u.usuario}?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: `Sí, ${textoAccion}`,
            cancelButtonText: 'Cancelar',
            confirmButtonColor: nuevoEstado === 0 ? '#EF4444' : '#10B981',
            background: darkMode ? '#0F172A' : '#FFFFFF',
            color: darkMode ? '#F8FAFC' : '#1E293B'
        });

        if (result.isConfirmed) {
            try {
                if (nuevoEstado === 0) {
                    await api.delete(`/usuarios/${u.idUsuario}`);
                } else {
                    await api.put(`/usuarios/reactivar/${u.idUsuario}`);
                }

                cargarUsuarios();
                Swal.fire({
                    icon: 'success',
                    title: '¡Listo!',
                    text: `El usuario ${u.usuario} ha sido actualizado.`,
                    timer: 1500,
                    showConfirmButton: false,
                    background: darkMode ? '#0F172A' : '#FFFFFF',
                    color: darkMode ? '#F8FAFC' : '#1E293B'
                });
            } catch (error) {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'No se pudo actualizar el estado del usuario',
                    background: darkMode ? '#0F172A' : '#FFFFFF',
                    color: darkMode ? '#F8FAFC' : '#1E293B'
                });
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editando) {
                await api.put(`/usuarios/${formData.idUsuario}`, {
                    usuario: formData.usuario,
                    contraseña: formData.contraseña
                });
            } else {
                await api.post('/usuarios', {
                    usuario: formData.usuario,
                    contraseña: formData.contraseña,
                    fechaCreacion: new Date().toISOString(),
                    estado: 1
                });
            }
            setEditando(false);
            setFormData({ idUsuario: '', usuario: '', contraseña: '' });
            cargarUsuarios();
            Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: 'Operación completada con éxito',
                timer: 1500,
                showConfirmButton: false,
                background: darkMode ? '#0F172A' : '#FFFFFF',
                color: darkMode ? '#F8FAFC' : '#1E293B'
            });
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo guardar el registro',
                background: darkMode ? '#0F172A' : '#FFFFFF',
                color: darkMode ? '#F8FAFC' : '#1E293B'
            });
        }
    };

    // Cálculos de Paginación y Estadísticas
    const totalElementos = usuarios.length;
    const activos = usuarios.filter(u => u.estado === 1).length;
    const inactivos = usuarios.filter(u => u.estado === 0).length;

    const totalPaginas = Math.ceil(totalElementos / elementosPorPagina) || 1;
    const indiceInicio = paginaActual * elementosPorPagina;
    const usuariosPaginados = usuarios.slice(indiceInicio, indiceInicio + elementosPorPagina);

    // Clases dinámicas para tema oscuro glassmorphism y tema claro
    const wrapperClasses = darkMode
        ? 'relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#070b14] text-slate-100'
        : 'relative min-h-screen flex flex-col justify-between overflow-hidden bg-slate-100 text-slate-900';

    const glassCardClasses = darkMode
        ? 'rounded-2xl bg-slate-900/70 backdrop-blur-xl border border-white/10 shadow-lg'
        : 'rounded-2xl bg-white/90 backdrop-blur-xl border border-slate-200 shadow-sm';

    const inputClasses = darkMode
        ? 'w-full px-3.5 py-2.5 rounded-xl bg-slate-950/65 text-white placeholder-slate-500 border border-white/10 focus:outline-none focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20 transition'
        : 'w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 border border-slate-300 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition';

    return (
        <div className={wrapperClasses}>
            {/* Resplandores ambientales coherentes con Login y Principal */}
            {darkMode && (
                <>
                    <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
                </>
            )}

            <div className="relative z-10">
                {/* Navbar Superior Glassmorphic */}
                <nav
                    className={`mb-8 py-3.5 backdrop-blur-xl border-b ${
                        darkMode
                            ? 'bg-slate-900/65 border-white/10'
                            : 'bg-white/85 border-slate-200'
                    }`}
                >
                    <div className="max-w-6xl mx-auto px-4 flex flex-wrap justify-between items-center gap-3">
                        <div className="flex items-center gap-2.5">
                            <ShieldCheck className="w-6 h-6 text-cyan-400" />
                            <span className="text-lg sm:text-xl font-bold tracking-tight">
                                Gestión de Usuarios
                            </span>
                            <span className="text-xs sm:text-sm font-medium text-cyan-400 border-l border-white/15 pl-2.5">
                                Panel Admin
                            </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setDarkMode(!darkMode)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition cursor-pointer ${
                                    darkMode
                                        ? 'text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border-amber-400/25'
                                        : 'text-slate-700 bg-slate-200/80 hover:bg-slate-300/80 border-slate-300'
                                }`}
                            >
                                {darkMode ? (
                                    <>
                                        <Sun className="w-4 h-4" />
                                        Modo Claro
                                    </>
                                ) : (
                                    <>
                                        <Moon className="w-4 h-4" />
                                        Modo Oscuro
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate('/principal')}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition cursor-pointer ${
                                    darkMode
                                        ? 'text-slate-200 bg-white/5 hover:bg-white/10 border-white/15'
                                        : 'text-white bg-slate-800 hover:bg-slate-900 border-slate-800'
                                }`}
                            >
                                <Home className="w-4 h-4" />
                                Panel Tareas
                            </button>
                        </div>
                    </div>
                </nav>

                <main className="max-w-6xl mx-auto px-4">
                    {/* Tarjetas de Estadísticas */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className={`${glassCardClasses} p-4 hover:border-cyan-400/35 transition`}>
                            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                                TOTAL REGISTROS
                            </div>
                            <div className="text-3xl font-bold text-cyan-300 mt-1">
                                {totalElementos}
                            </div>
                        </div>

                        <div className={`${glassCardClasses} p-4 hover:border-emerald-400/35 transition`}>
                            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                                ACTIVOS
                            </div>
                            <div className="text-3xl font-bold text-emerald-400 mt-1">
                                {activos}
                            </div>
                        </div>

                        <div className={`${glassCardClasses} p-4 hover:border-rose-400/35 transition`}>
                            <div className="text-xs font-bold uppercase tracking-wider text-rose-400">
                                INACTIVOS
                            </div>
                            <div className="text-3xl font-bold text-rose-400 mt-1">
                                {inactivos}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Formulario Lateral (Admin) */}
                        {esAdmin && (
                            <div className={`lg:col-span-4 ${glassCardClasses} p-6`}>
                                <h5 className="text-base font-bold flex items-center gap-2 mb-5">
                                    {editando ? (
                                        <>
                                            <Pencil className="w-4 h-4 text-cyan-400" />
                                            Editar Acceso
                                        </>
                                    ) : (
                                        <>
                                            <UserPlus className="w-4 h-4 text-cyan-400" />
                                            Nuevo Usuario
                                        </>
                                    )}
                                </h5>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1.5">
                                            Nombre de Usuario
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.usuario}
                                            onChange={(e) => setFormData({ ...formData, usuario: e.target.value })}
                                            placeholder="Ej. jperez"
                                            required
                                            className={inputClasses}
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1.5">
                                            Contraseña
                                        </label>
                                        <input
                                            type="password"
                                            value={formData.contraseña}
                                            onChange={(e) => setFormData({ ...formData, contraseña: e.target.value })}
                                            placeholder="••••••••"
                                            required
                                            className={inputClasses}
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full mt-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-cyan-500/85 to-indigo-600/85 hover:from-cyan-400/95 hover:to-indigo-500/95 border border-white/15 shadow-lg shadow-cyan-950/30 transition cursor-pointer"
                                    >
                                        {editando ? 'Actualizar Credenciales' : 'Guardar Usuario'}
                                    </button>

                                    {editando && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditando(false);
                                                setFormData({ idUsuario: '', usuario: '', contraseña: '' });
                                            }}
                                            className={`w-full py-1.5 text-xs font-medium transition cursor-pointer ${
                                                darkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'
                                            }`}
                                        >
                                            Cancelar Edición
                                        </button>
                                    )}
                                </form>
                            </div>
                        )}

                        {/* Tabla de Listado con Paginación Completa */}
                        <div
                            className={`${
                                esAdmin ? 'lg:col-span-8' : 'lg:col-span-12'
                            } ${glassCardClasses} p-6 flex flex-col justify-between min-h-[480px]`}
                        >
                            <div>
                                <div className="flex justify-between items-center gap-3 mb-5">
                                    <h5 className="text-base font-bold flex items-center gap-2 m-0">
                                        <ClipboardList className="w-4 h-4 text-cyan-400" />
                                        Listado General de Cuentas
                                    </h5>
                                    <span
                                        className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                                            darkMode
                                                ? 'bg-white/5 text-slate-200 border-white/10'
                                                : 'bg-slate-100 text-slate-700 border-slate-200'
                                        }`}
                                    >
                                        {totalElementos} cuentas
                                    </span>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr
                                                className={`text-xs uppercase tracking-wider text-cyan-400 border-b ${
                                                    darkMode ? 'border-white/10' : 'border-slate-200'
                                                }`}
                                            >
                                                <th className="py-3 px-3"># ID</th>
                                                <th className="py-3 px-3">Usuario</th>
                                                <th className="py-3 px-3">Estado</th>
                                                <th className="py-3 px-3 text-right">Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5 text-sm">
                                            {cargando ? (
                                                <tr>
                                                    <td colSpan="4" className="text-center py-12 text-slate-400">
                                                        <span className="inline-flex items-center gap-2">
                                                            <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                                                            Cargando registros...
                                                        </span>
                                                    </td>
                                                </tr>
                                            ) : (
                                                usuariosPaginados.map((u) => (
                                                    <tr
                                                        key={u.idUsuario}
                                                        className={`transition ${
                                                            u.estado === 0 ? 'opacity-55' : ''
                                                        } ${darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-slate-50'}`}
                                                    >
                                                        <td className="py-3 px-3 font-semibold text-slate-400">
                                                            #{u.idUsuario}
                                                        </td>
                                                        <td className="py-3 px-3 font-bold">
                                                            {u.usuario}
                                                        </td>
                                                        <td className="py-3 px-3">
                                                            <span
                                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                                                                    u.estado === 1
                                                                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                                                                        : 'bg-rose-500/15 text-rose-300 border-rose-400/30'
                                                                }`}
                                                            >
                                                                <span
                                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                                        u.estado === 1 ? 'bg-emerald-400' : 'bg-rose-400'
                                                                    }`}
                                                                />
                                                                {u.estado === 1 ? 'Activo' : 'Inactivo'}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-3 text-right">
                                                            <div className="inline-flex justify-end gap-2">
                                                                <button
                                                                    type="button"
                                                                    title="Editar"
                                                                    onClick={() => {
                                                                        setFormData(u);
                                                                        setEditando(true);
                                                                    }}
                                                                    className="p-2 rounded-lg text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/25 transition cursor-pointer"
                                                                >
                                                                    <Pencil className="w-4 h-4" />
                                                                </button>

                                                                {u.usuario !== 'admin' && (
                                                                    <button
                                                                        type="button"
                                                                        title={u.estado === 1 ? 'Desactivar' : 'Activar'}
                                                                        onClick={() => handleToggleEstado(u)}
                                                                        className={`p-2 rounded-lg border transition cursor-pointer ${
                                                                            u.estado === 1
                                                                                ? 'text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border-rose-400/25'
                                                                                : 'text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-400/25'
                                                                        }`}
                                                                    >
                                                                        {u.estado === 1 ? (
                                                                            <Trash2 className="w-4 h-4" />
                                                                        ) : (
                                                                            <RotateCcw className="w-4 h-4" />
                                                                        )}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}

                                            {!cargando && usuarios.length === 0 && (
                                                <tr>
                                                    <td colSpan="4" className="text-center py-12 text-slate-400">
                                                        No se encontraron usuarios registrados en la base de datos.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Barra de Paginación Inferior */}
                            {!cargando && totalPaginas > 1 && (
                                <div
                                    className={`flex flex-wrap justify-between items-center gap-3 mt-6 pt-4 border-t ${
                                        darkMode ? 'border-white/10' : 'border-slate-200'
                                    }`}
                                >
                                    <span className="text-xs text-slate-400">
                                        Mostrando {indiceInicio + 1} - {Math.min(indiceInicio + elementosPorPagina, totalElementos)} de {totalElementos} registros
                                    </span>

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
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            {/* Footer */}
            <footer
                className={`relative z-10 mt-14 py-6 backdrop-blur-xl border-t text-center ${
                    darkMode
                        ? 'bg-slate-950/75 border-white/10'
                        : 'bg-white/90 border-slate-200'
                }`}
            >
                <div className="max-w-6xl mx-auto px-4">
                    <h6 className="text-xs font-bold uppercase tracking-widest text-slate-300 mb-2">
                        Sistema de Gestión de Tareas | Panel de Usuarios
                    </h6>

                    <p className="text-xs text-slate-400 mb-3 inline-flex items-center justify-center gap-1.5">
                        <UserCircle className="w-4 h-4 text-cyan-400" />
                        <span>Sesión Activa:</span>
                        <span className="font-semibold text-cyan-300">
                            {localStorage.getItem('usuario_nombre') || 'admin'}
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
                        © 2026 Sistema de Gestión de Tareas — Proyecto Full Stack
                    </p>
                </div>
            </footer>
        </div>
    );
};

export default Usuarios;